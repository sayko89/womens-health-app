# Bölüm önerisi modeli

Türkçe bir şikâyet cümlesinden 22 bölüm arasında öneri yapar. TF-IDF + lojistik regresyon, 347 KB, telefonda çalışır.

## Veri

[kayrab/patient-doctor-qa-tr-167732](https://huggingface.co/datasets/kayrab/patient-doctor-qa-tr-167732) içindeki `test_cleaned.csv` (19.884 soru). Bu, [alibayram/doktorsitesi](https://huggingface.co/datasets/alibayram/doktorsitesi) veri setinin temizlenmiş kopyasıdır (M. Ali Bayram, 2024, [10.5281/zenodo.12770916](https://doi.org/10.5281/zenodo.12770916)).

- Sorular gerçek kişilerden geldiği için veri bu depoya eklenmedi. Testlerdeki cümleler uydurmadır.
- Kopyanın sayfasında MIT, asıl setin sayfasında CC BY 4.0 ve CC BY-NC 4.0 birlikte yazıyor. Bu yüzden `src/triage/model.json` yalnızca ticari olmayan kullanım içindir; depodaki MIT lisansı bu dosyayı kapsamaz.

Yaklaşık 90 dar alan 22 bölümde birleştirildi. Veteriner, patoloji, algoloji gibi alanlar ve genel başvuru yeri olan aile hekimliği dışarıda bırakıldı.

## Sonuçlar

Test: eğitimde kullanılmayan 3.646 soru. Eğitimdeki bir soruya neredeyse aynı olanlar testten çıkarıldı.

| Ölçüm | Test |
|---|---|
| İlk tahmin doğru | %70 |
| Doğru bölüm ilk üçte | %91 |
| Makro F1 | 0,64 |
| Öneri gösterilen soru (güven ≥ 0,35) | %77 |
| Gösterilince ilk öneri doğru | %79 |
| Gösterilince doğru bölüm ekrandaki listede | %90 |

Tahmin her zaman en sık bölüm olsaydı doğruluk %15 olurdu. Güven sınırı eğitim kısmında 5 katlı çapraz doğrulamayla seçildi. Tam sayılar [`metrics.json`](metrics.json) içinde.

En iyi bölümler göz, diş ve kadın hastalıkları; en zayıfları onkoloji, dahiliye, nöroloji ve fizik tedavi.

## Bilinen sınırlar

- "Doğru" cevap, sorunun sitede hangi uzmana sorulduğudur. Tıbben en doğru bölüm olduğu doğrulanmadı.
- 120 karakterden kısa sorularda model daha sık susuyor ve ilk tahmin doğruluğu %60'a düşüyor.
- Menopoz, HPV ve memede kitle gibi konularda model yanıldığı için [`rules.js`](../src/triage/rules.js) içinde sabit kurallar var. Acil durum kuralları da orada. Bu kuralları bir sağlık uzmanı incelemedi.

## Yeniden eğitme

```bash
pip install pandas scikit-learn
python ml/train_departments.py yol/test_cleaned.csv
npm test
```
