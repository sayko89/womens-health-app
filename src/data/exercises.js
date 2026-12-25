// src/data/exercises.js — metinler [Türkçe, İngilizce]
// kind: 'cardio' haftalık 150 dakikaya, 'strength' haftalık 2 güne sayılır; 'gentle' yalnızca geçmişe yazılır.
// warmup adımları dakika hesabına katılmaz.

const REST = { name: ['Dinlen', 'Rest'], how: ['Nefesini düzene sok.', 'Catch your breath.'], seconds: 20, rest: true };

const strengthMoves = [
  {
    name: ['Sandalyeye otur-kalk', 'Sit to stand'],
    how: ['Sağlam bir sandalyenin önünde dur. Yavaşça otur, topuklarından güç alıp kalk.', 'Stand in front of a sturdy chair. Sit down slowly, then push through your heels to stand.'],
  },
  {
    name: ['Duvar şınavı', 'Wall push-up'],
    how: ['Ellerini omuz hizasında duvara koy. Dirseklerini bükerek yaklaş, sonra it.', 'Put your hands on a wall at shoulder height. Bend your elbows to lean in, then push away.'],
  },
  {
    name: ['Köprü', 'Bridge'],
    how: ['Sırtüstü yat, dizlerini bük. Kalçanı yavaşça kaldır, bir an dur, indir.', 'Lie on your back with your knees bent. Lift your hips slowly, pause, then lower.'],
  },
  {
    name: ['Çapraz uzanma', 'Bird dog'],
    how: ['Dört ayak üzerinde dur. Bir kolunu ve ters bacağını uzat, sonra taraf değiştir.', 'On hands and knees, stretch out one arm and the opposite leg, then switch sides.'],
  },
].flatMap((m) => [{ ...m, seconds: 40 }, REST]);

export const programs = [
  {
    id: 'walk', icon: '🚶‍♀️', kind: 'cardio',
    title: ['Tempolu yürüyüş', 'Brisk walk'],
    note: ['Konuşabildiğin ama şarkı söyleyemediğin bir tempo yeterli.', 'Aim for a pace where you can talk but not sing.'],
    steps: [
      { name: ['Isın', 'Warm up'], how: ['Rahat bir tempoda yürü.', 'Walk at an easy pace.'], seconds: 120, warmup: true },
      { name: ['Tempolu yürü', 'Walk briskly'], how: ['Adımlarını hızlandır, kollarını salla.', 'Pick up the pace and swing your arms.'], seconds: 600 },
      { name: ['Yavaşla', 'Cool down'], how: ['Tempoyu düşür, nefesin sakinleşsin.', 'Slow down and let your breathing settle.'], seconds: 120, warmup: true },
    ],
  },
  {
    id: 'strength', icon: '💪', kind: 'strength',
    title: ['Evde güçlenme', 'Strength at home'],
    note: ['Alet gerekmez. Hareketi sayı yetiştirmek için değil, yavaş ve kontrollü yap.', 'No equipment needed. Move slowly and with control instead of rushing.'],
    steps: [...strengthMoves, ...strengthMoves].slice(0, -1),
  },
  {
    id: 'period', icon: '🌙', kind: 'gentle',
    title: ['Adet günleri için hafif hareket', 'Gentle moves for period days'],
    note: ['Ağrını artıran hareketi atla. Şiddetli ya da giderek artan adet ağrısı için doktora git.', 'Skip anything that makes the pain worse. See a doctor about severe or worsening period pain.'],
    steps: [
      { name: ['Karın nefesi', 'Belly breathing'], how: ['Sırtüstü yat, elini karnına koy. Burnundan al, ağzından yavaşça ver.', 'Lie on your back with a hand on your belly. Breathe in through your nose and out slowly through your mouth.'], seconds: 60 },
      { name: ['Kedi-inek', 'Cat-cow'], how: ['Dört ayak üzerinde sırtını yavaşça yuvarla, sonra çukurlaştır.', 'On hands and knees, slowly round your back, then let it dip.'], seconds: 60 },
      { name: ['Çocuk pozu', "Child's pose"], how: ['Topuklarına otur, kollarını öne uzatıp alnını yere yaklaştır.', 'Sit back on your heels, reach your arms forward and lower your forehead.'], seconds: 60 },
      { name: ['Dizleri göğse çek', 'Knees to chest'], how: ['Sırtüstü yat, dizlerini kollarınla nazikçe kendine çek.', 'Lie on your back and gently hug your knees in.'], seconds: 60 },
      { name: ['Yatarak dönüş', 'Lying twist'], how: ['Dizlerin bükük, bir yana bırak. Yarısında taraf değiştir.', 'With knees bent, let them fall to one side. Switch halfway.'], seconds: 60 },
    ],
  },
  {
    id: 'pelvic', icon: '🌸', kind: 'gentle',
    title: ['Pelvik taban (Kegel)', 'Pelvic floor (Kegel)'],
    note: ['Gazını tutar gibi sık; karnını ve kalçanı kasma, nefesini tutma. İdrar yaparken uygulama. Günde 3 kez yapılabilir. Ağrı olursa bırak.', 'Squeeze as if holding in gas; keep your belly and buttocks relaxed and keep breathing. Do not do it while urinating. You can do it 3 times a day. Stop if it hurts.'],
    steps: Array.from({ length: 10 }, (_, i) => [
      { name: [`Sık (${i + 1}/10)`, `Squeeze (${i + 1}/10)`], how: ['Pelvik taban kaslarını sık ve tut.', 'Squeeze your pelvic floor muscles and hold.'], seconds: 5 },
      { name: ['Gevşe', 'Relax'], how: ['Kasları tamamen bırak.', 'Let the muscles go completely.'], seconds: 5, rest: true },
    ]).flat(),
  },
  {
    id: 'desk', icon: '🪑', kind: 'gentle',
    title: ['Masa başı esneme', 'Desk stretch'],
    note: ['Uzun süre oturduysan iyi bir mola. Zorlama, hafif gerilme yeter.', 'A good break after sitting for long. Do not force it; a light stretch is enough.'],
    steps: [
      { name: ['Boyun', 'Neck'], how: ['Kulağını omzuna yaklaştır. Yarısında taraf değiştir.', 'Bring your ear towards your shoulder. Switch halfway.'], seconds: 40 },
      { name: ['Omuz çevirme', 'Shoulder rolls'], how: ['Omuzlarını geriye doğru yavaşça çevir.', 'Roll your shoulders back slowly.'], seconds: 40 },
      { name: ['Göğüs açma', 'Chest opener'], how: ['Ellerini arkanda birleştir, omuzlarını geriye al.', 'Clasp your hands behind you and draw your shoulders back.'], seconds: 40 },
      { name: ['Oturarak dönüş', 'Seated twist'], how: ['Gövdeni bir yana çevir. Yarısında taraf değiştir.', 'Turn your torso to one side. Switch halfway.'], seconds: 40 },
      { name: ['Bilek', 'Wrists'], how: ['Bileklerini iki yöne de yavaşça çevir.', 'Circle your wrists slowly in both directions.'], seconds: 40 },
    ],
  },
];

export const programSeconds = (p) => p.steps.reduce((sum, s) => sum + s.seconds, 0);
