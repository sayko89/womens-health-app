"""Bölüm önerisi modelini eğitir ve telefonda çalışacak JSON dosyasını yazar.

    python ml/train_departments.py yol/test_cleaned.csv

Veri depoda yoktur (gerçek hasta soruları). Nereden indirileceği ml/README.md içinde.
"""
import base64
import json
import re
import sys
import unicodedata
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.feature_selection import SelectKBest, chi2
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, f1_score
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.neighbors import NearestNeighbors
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import Normalizer

ROOT = Path(__file__).resolve().parent.parent
SEED = 42
THRESHOLD = 0.35   # bunun altında tahmin gösterilmez; eğitim kısmındaki çapraz doğrulamayla seçildi
SECONDARY = 0.10   # ikinci ve üçüncü öneri için alt sınır

# Veri setindeki alan adının başlangıcı -> uygulamadaki bölüm. Sıra önemli: dar olan önce.
PREFIXES = [
    ('cocuk-psikiyatrisi', 'cocuk_ruh'), ('cocuk-gelisim', 'cocuk_ruh'), ('cocuk', 'cocuk'),
    ('kadin-hast', 'kadin'), ('genel-cerrahi', 'genel_cerrahi'), ('beyin-ve', 'beyin_cerrahi'),
    ('plastik', 'plastik'), ('medikal-estetik', 'plastik'), ('ortopedi', 'ortopedi'), ('uroloji', 'uroloji'),
    ('dermatoloji', 'cilt'), ('goz-', 'goz'), ('kulak', 'kbb'), ('dis-hekimi', 'dis'),
    ('kalp-damar', 'kalp'), ('kardiyoloji', 'kalp'), ('gogus', 'gogus'), ('enfeksiyon', 'enfeksiyon'),
    ('noroloji', 'noroloji'), ('endokrinoloji', 'endokrin'), ('gastroenteroloji', 'dahiliye'),
    ('romatoloji', 'dahiliye'), ('fiziksel-tip', 'ftr'), ('fizyoterapi', 'ftr'), ('spor-hek', 'ftr'),
    ('diyetisyen', 'diyet'), ('psikiyatri', 'ruh'), ('psikolo', 'ruh'), ('psikoterapi', 'ruh'),
    ('klinik-psikolog', 'ruh'), ('aile-danismani', 'ruh'), ('radyasyon-onk', 'onkoloji'),
    ('tibbi-onkoloji', 'onkoloji'),
]

# Hitap ve nezaket kelimeleri belirti değildir; doktorun kim olduğunu ele verir.
STOP = sorted({'dokto', 'hocam', 'hoca', 'bey', 'beyim', 'hanim', 'merha', 'selam', 'sayin', 'sorum', 'soru',
               'cevap', 'tesek', 'saygi', 'gunle', 'iyi', 'kolay', 'gelsi', 'simdi', 'lutfe', 'yardi', 'dr',
               'sunne'})
FOLD = str.maketrans('çğıöşüâîûÇĞİÖŞÜIÂÎÛ', 'cgiosuaiucgiosuiaiu')


def department(speciality):
    # Gastroenteroloji ve romatoloji için örnek az; ilk başvuru yeri olan iç hastalıklarında kalıyorlar.
    if speciality.startswith('dahiliye'):
        return 'endokrin' if 'endokrinoloji' in speciality else 'dahiliye'
    return next((v for k, v in PREFIXES if speciality.startswith(k)), None)


def words(text):
    text = unicodedata.normalize('NFC', str(text)).translate(FOLD).lower()
    return re.findall(r'[a-z]+', text)


def features(text):
    """Kelimelerin ilk 5 harfi ve yan yana ikilileri. src/triage/model.js ile aynı olmalı."""
    stems = [w[:5] for w in words(text) if len(w) > 1]
    stems = [s for s in stems if s not in STOP]
    return stems + [f'{a}_{b}' for a, b in zip(stems, stems[1:])]


def load(path):
    df = pd.read_csv(path)
    df['y'] = df.doctor_speciality.map(department)
    total = len(df)
    df = df[df.y.notna()].copy()
    df['key'] = df.question_content.map(lambda t: ' '.join(words(t)))
    df = df[df.key.str.len() >= 10].drop_duplicates('key')
    print(f'{total} soru okundu, {len(df)} kullanıldı, {df.y.nunique()} bölüm')
    return train_test_split(df, test_size=0.2, random_state=SEED, stratify=df.y)


def make_model():
    return make_pipeline(
        TfidfVectorizer(analyzer=features, sublinear_tf=True, min_df=5, norm=None),
        SelectKBest(chi2, k=8000),
        Normalizer(),  # seçimden sonra: telefonda yalnızca seçilen 8000 kelime gerekir
        LogisticRegression(C=2, max_iter=500, class_weight='balanced'),
    )


def measure(p, y, classes):
    order = np.argsort(-p, axis=1)
    rank = np.array([list(classes[o]).index(t) for o, t in zip(order, y)])
    best = p.max(axis=1)
    shown = best >= THRESHOLD
    p_true = p[np.arange(len(y)), np.searchsorted(classes, y)]
    visible = (rank == 0) | ((rank < 3) & (p_true >= SECONDARY))
    return {
        'soru': int(len(y)),
        'top1': (rank == 0).mean(), 'top3': (rank < 3).mean(),
        'makro_f1': f1_score(y, classes[order[:, 0]], average='macro'),
        'oneri_gosterilen': shown.mean(),
        'gosterilince_top1': (rank[shown] == 0).mean(),
        'gosterilince_listede': visible[shown].mean(),
    }


def export(model, classes, metrics):
    tfidf, select, _, clf = (step for _, step in model.steps)
    keep = select.get_support()
    coef, idf = clf.coef_, tfidf.idf_[keep]
    scale = np.abs(coef).max() / 127
    q = np.round(coef / scale).astype(np.int8)
    out = {
        'classes': list(classes), 'threshold': THRESHOLD, 'secondary': SECONDARY, 'stop': STOP,
        'vocab': ' '.join(tfidf.get_feature_names_out()[keep]),
        'idf': [round(float(v), 3) for v in idf],
        'intercept': [round(float(v), 4) for v in clf.intercept_],
        'scale': float(scale), 'weights': base64.b64encode(q.tobytes()).decode(),
    }
    path = ROOT / 'src/triage/model.json'
    path.write_text(json.dumps(out, separators=(',', ':')))
    print(f'{path.name}: {path.stat().st_size / 1024:.0f} KB')

    # JavaScript sürümünün aynı sonucu verdiğini sınamak için; cümleler uydurmadır, veri setinden değildir.
    samples = ['Adetim 10 gün gecikti, gebelik testi negatif çıktı', 'YÜZÜMDE SİVİLCELER GEÇMİYOR',
               'gozum bulanik goruyor', 'Hocam dizim merdiven çıkarken ağrıyor',
               'Bir aydır öksürüyorum, balgam var', 'Tiroid değerlerim yüksek çıktı', 'Bugün hava çok güzel']
    (ROOT / '__tests__/fixtures').mkdir(exist_ok=True)
    (ROOT / '__tests__/fixtures/triage.json').write_text(json.dumps(
        [{'text': s, 'p': [round(float(v), 4) for v in row]} for s, row in zip(samples, model.predict_proba(samples))],
        ensure_ascii=False, indent=1))
    (ROOT / 'ml/metrics.json').write_text(json.dumps(metrics, ensure_ascii=False, indent=1) + '\n')


def main(path):
    train, test = load(path)
    x, y = train.question_content.values, train.y.values
    classes = np.unique(y)

    folds = StratifiedKFold(5, shuffle=True, random_state=SEED)
    cv = cross_val_predict(make_model(), x, y, cv=folds, method='predict_proba', n_jobs=-1)
    model = make_model().fit(x, y)

    # Aynı soru birkaç doktora küçük farklarla sorulmuş olabilir; bunlar testi kolaylaştırır.
    vec = model[0]
    distance = NearestNeighbors(n_neighbors=1, metric='cosine').fit(vec.transform(x)).kneighbors(vec.transform(test.question_content))[0][:, 0]
    test = test[distance >= 0.1]
    p, yt = model.predict_proba(test.question_content.values), test.y.values
    short = test.question_content.str.len().values < 120

    for limit in (0.25, 0.3, 0.35, 0.4, 0.5):
        ok = cv.max(axis=1) >= limit
        print(f'sınır {limit}: öneri %{100 * ok.mean():.0f}, ilk öneri doğru %{100 * (classes[cv[ok].argmax(1)] == y[ok]).mean():.0f}')

    metrics = {k: {m: v if m == 'soru' else round(float(v), 3) for m, v in r.items()} for k, r in {
        'capraz_dogrulama': measure(cv, y, classes), 'test': measure(p, yt, classes),
        'test_kisa_sorular': measure(p[short], yt[short], classes)}.items()}
    print(json.dumps(metrics, ensure_ascii=False, indent=1))
    print(classification_report(yt, classes[p.argmax(1)], digits=2, zero_division=0))
    export(model, classes, metrics)


if __name__ == '__main__':
    main(sys.argv[1])
