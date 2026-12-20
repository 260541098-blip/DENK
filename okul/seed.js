// Tek seferlik: data/db.json dosyasını 2026–2027 MEB müfredatına uyumlu demo verisiyle yazar.
// Çalıştır: node seed.js   (DATA_DIR=... ile başka klasöre yazılabilir)
// Modül olarak da aktarılır: buildSeedData() → POST /api/teacher/reset kullanır.
'use strict';
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { PREF_DEFAULTS } = require('./lib/prefs');
const { bankQuestionToLocal, DEFAULT_PROFILE } = require('./lib/curriculum');

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 32 };
const BANK_FILE = path.join(__dirname, 'data', 'mufredat', 'soru-bankasi.json');

function hashSecret(secret) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(secret, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p });
  return { salt: salt.toString('hex'), hash: hash.toString('hex') };
}

function loadBankMap() {
  const bank = JSON.parse(fs.readFileSync(BANK_FILE, 'utf8'));
  const m = new Map();
  for (const s of bank.setler) for (const q of s.sorular) m.set(q.id, q);
  return m;
}

function buildSeedData() {
  const bankMap = loadBankMap();
  const fromBank = (id, idx) => {
    const bq = bankMap.get(id);
    if (!bq) throw new Error('Soru bankasında bulunamadı: ' + id);
    return bankQuestionToLocal(bq, idx);
  };

  const teachers = [
    { username: 'ogretmen', name: 'Selin', surname: 'Aydın', secret: 'sinif2026' },
  ];
  const students = [
    { studentNo: '1041', name: 'Elif', surname: 'Kaya', secret: '1111' },
    { studentNo: '1042', name: 'Baran', surname: 'Demir', secret: '2222' },
    { studentNo: '1043', name: 'Zeynep', surname: 'Arslan', secret: '3333' },
    { studentNo: '1044', name: 'Mert', surname: 'Yıldız', secret: '4444' },
  ];
  const parents = [
    { id: 'p1', user: 'veli1041', name: 'Ayşe Kaya', secret: 'veli2026', studentNos: ['1041'] },
    { id: 'p2', user: 'veli1042', name: 'Hakan Demir', secret: 'veli2026', studentNos: ['1042'] },
  ];

  const NOW = Date.now();
  const MIN = 60 * 1000, DAY = 24 * 3600 * 1000;
  const iso = (ms) => new Date(ms).toISOString();

  // ---- 2026–2027 MEB 8. Sınıf Fen Bilimleri resmî üniteleri (PID 325) ----
  const topics = [
    { id: 't-f8-1', title: 'Ünite 1: Mevsimler ve İklim (F.8.1.)', kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri' },
    { id: 't-f8-6', title: 'Ünite 6: Enerji Dönüşümleri ve Çevre Bilimi (F.8.6.)', kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri' },
    { id: 't-f8-karma', title: '8. Sınıf Fen Bilimleri — Genel Değerlendirme (F.8.1–F.8.7)', kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri' },
  ];

  const contents = [
    {
      id: 'c-fen1', topicId: 't-f8-1', type: 'assignment', title: 'Mevsimler ve İklim: Temel Kavramlar',
      status: 'sent', createdAt: iso(NOW - 6 * DAY), sentAt: iso(NOW - 5 * DAY), dueAt: iso(NOW - 1 * DAY), targets: 'all',
      curriculum: { kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri', programTur: 'TYMM öncesi (eski) program' },
      assignment: {
        questions: [
          fromBank('ORT-FEN-8-01', 0), // mc: Mevsimlerin oluşmasının temel nedeni (doğru: 0)
          fromBank('ORT-FEN-8-02', 1), // mc: Uzun zaman dilimi ortalama hava koşulları -> İklim (doğru: 1)
          {
            id: 'q3', type: 'mc', difficulty: 'orta',
            text: 'İklim bilimini (klimatoloji) inceleyen bilim insanlarına ne ad verilir?',
            options: ['Meteorolog', 'Klimatolog', 'Biyolog', 'Jeolog'], answer: 1,
            explanation: 'İklim bilimi klimatoloji, bu alanda çalışan uzmanlar klimatologdur; hava olaylarını ise meteorologlar inceler.',
            curriculum: { code: 'F.8.1.2.2.', theme: 'Ünite 1: Mevsimler ve İklim / Dünya ve Evren', outcome: 'İklim biliminin bir bilim dalı olduğunu ve bu alanda çalışan uzmanlara iklim bilimci (klimatolog) adı verildiğini söyler.' },
          },
          {
            id: 'q4', type: 'tf', difficulty: 'kolay',
            text: 'Hava olayları dar bir alanda ve kısa süre içinde değişiklik gösterebilir.',
            answer: true,
            explanation: 'Hava durumu kısa süreli ve dar bölgede geçerlidir; iklim ise geniş bölgelerde uzun yılların ortalamasıdır.',
            curriculum: { code: 'F.8.1.2.1.', theme: 'Ünite 1: Mevsimler ve İklim / Dünya ve Evren', outcome: 'İklim ve hava olayları arasındaki farkı açıklar.' },
          },
          {
            id: 'q5', type: 'fill', difficulty: 'orta',
            text: 'Kuzey Yarım Küre’de yaz mevsimi yaşanırken Güney Yarım Küre’de ___ mevsimi yaşanır.',
            answer: 'kış', accepted: ['kış', 'kış mevsimi'],
            explanation: 'Eksen eğikliği nedeniyle iki yarım kürede aynı anda birbirine zıt mevsimler yaşanır.',
            curriculum: { code: 'F.8.1.1.1.', theme: 'Ünite 1: Mevsimler ve İklim / Dünya ve Evren', outcome: 'Mevsimlerin oluşumuna yönelik tahminlerde bulunur.' },
          },
        ],
        enrichment: {
          title: 'Biliyor muydun?',
          text: 'Dünya, Güneş’e en yakın olduğu gün olan 3 Ocak’ta Kuzey Yarım Küre’de kış yaşanır. Yani mevsimleri belirleyen şey Dünya’nın Güneş’e uzaklığı değil, 23° 27′ eksen eğikliğiyle güneş ışınlarının geliş açısıdır.',
          question: 'Dünya’nın eksen eğikliği hiç olmasaydı yıl boyunca mevsimlerde ne değişirdi?',
        },
      },
    },
    {
      id: 'c-fen6', topicId: 't-f8-6', type: 'assignment', title: 'Fotosentez ve Enerji Dönüşümleri',
      status: 'sent', createdAt: iso(NOW - 4 * DAY), sentAt: iso(NOW - 3 * DAY), dueAt: iso(NOW + 2 * DAY), targets: 'all',
      curriculum: { kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri', programTur: 'TYMM öncesi (eski) program' },
      assignment: {
        questions: [
          fromBank('ORT-FEN-8-07', 0), // fill: fotosentez
          {
            id: 'q2', type: 'mc', difficulty: 'kolay',
            text: 'Fotosentez için gerekli olan maddeler hangi seçenekte doğru verilmiştir?',
            options: ['Karbondioksit ve su', 'Oksijen ve glikoz', 'Oksijen ve su', 'Glikoz ve karbondioksit'], answer: 0,
            explanation: 'Üretici canlılar ışık ve klorofil yardımıyla karbondioksit ve suyu kullanarak besin ve oksijen üretir.',
            curriculum: { code: 'F.8.6.2.1.', theme: 'Ünite 6: Enerji Dönüşümleri ve Çevre Bilimi', outcome: 'Bitkilerde besin üretiminde fotosentezin önemini fark eder.' },
          },
          {
            id: 'q3', type: 'mc', difficulty: 'orta',
            text: 'Bir su bitkisine verilen ışığın şiddeti belirli bir noktaya kadar artırılırsa ne gözlenir?',
            options: ['Çıkan oksijen kabarcığı sayısı azalır', 'Çıkan oksijen kabarcığı sayısı artar', 'Kabarcık çıkışı tamamen durur', 'Bitki yalnız karbondioksit üretir'], answer: 1,
            explanation: 'Işık şiddeti belirli bir değere kadar fotosentez hızını ve çıkan oksijen miktarını artırır.',
            curriculum: { code: 'F.8.6.2.2.', theme: 'Ünite 6: Enerji Dönüşümleri ve Çevre Bilimi', outcome: 'Fotosentez hızını etkileyen faktörler ile ilgili çıkarımlarda bulunur.' },
          },
          {
            id: 'q4', type: 'tf', difficulty: 'kolay',
            text: 'Bitkiler yalnızca gündüz solunum yapar.',
            answer: false,
            explanation: 'Solunum bütün canlılarda gece gündüz kesintisiz sürer; fotosentez ise ışık varlığında gerçekleşir.',
            curriculum: { code: 'F.8.6.2.4.', theme: 'Ünite 6: Enerji Dönüşümleri ve Çevre Bilimi', outcome: 'Canlılarda solunumun önemini belirtir.' },
          },
          {
            id: 'q5', type: 'order', difficulty: 'orta',
            text: 'Bir karasal besin zincirini üreticiden son tüketiciye doğru sırala.',
            items: ['Ot (üretici)', 'Çekirge (otçul)', 'Kurbağa (etçil)', 'Yılan (üst tüketici)'],
            explanation: 'Enerji akışı güneşten besin üreten üreticilerle başlar ve tüketicilere doğru aktarılır.',
            curriculum: { code: 'F.8.6.1.1.', theme: 'Ünite 6: Enerji Dönüşümleri ve Çevre Bilimi', outcome: 'Besin zincirindeki üretici, tüketici, ayrıştırıcılara örnekler verir.' },
          },
        ],
      },
    },
    {
      // 2026–2027 MEB 8. Sınıf Fen Bilimleri soru bankasından 6 soru türünün hepsini içeren karma değerlendirme
      id: 'c-fen-karma', topicId: 't-f8-karma', type: 'assignment', title: '8. Sınıf Fen: 6 Soru Türüyle Genel Tekrar',
      status: 'sent', createdAt: iso(NOW - 2 * DAY), sentAt: iso(NOW - 1 * DAY - 6 * 3600 * 1000), dueAt: iso(NOW + 5 * DAY), targets: 'all',
      curriculum: { kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri', programTur: 'TYMM öncesi (eski) program' },
      assignment: {
        questions: [
          fromBank('ORT-FEN-8-03', 0), // mc: DNA şekeri -> Deoksiriboz (0)
          fromBank('ORT-FEN-8-04', 1), // mc: Katı basıncı -> Yüzey alanı küçültülür (1)
          fromBank('ORT-FEN-8-06', 2), // tf: Basit makineler işten kazanç sağlar -> false
          fromBank('ORT-FEN-8-07', 3), // fill: fotosentez
          fromBank('ORT-FEN-8-08', 4), // match: Elektrik enerjisi dönüşümü (Ütü/Ampul/Vantilatör)
          {
            id: 'q6', type: 'order', difficulty: 'orta',
            text: 'Kalıtsal yapıları en küçükten en büyüğe doğru sırala.',
            items: ['Nükleotid', 'Gen', 'DNA', 'Kromozom'],
            explanation: 'Nükleotidler birleşerek genleri, genler DNA’yı, DNA protein kılıfla sarılarak kromozomu oluşturur.',
            curriculum: { code: 'F.8.2.1.1.', theme: 'Ünite 2: DNA ve Genetik Kod / Canlılar ve Yaşam', outcome: 'Nükleotid, gen, DNA ve kromozom kavramlarını açıklayarak bu kavramlar arasında ilişki kurar.' },
          },
          {
            id: 'q7', type: 'open', difficulty: 'orta', maxLen: 600,
            text: 'İklim ile hava olayları arasındaki iki temel farkı kendi cümlelerinle açıkla.',
            sample: 'Hava olayları dar bir bölgede ve kısa süre içinde değişir (yağmur, rüzgâr gibi). İklim ise geniş bir bölgede uzun yıllar boyunca gözlenen ortalama hava koşullarıdır ve kolay değişmez.',
            keywords: ['kısa süre', 'uzun yıllar', 'dar bölge', 'geniş bölge', 'ortalama'],
            explanation: 'Hava olayları meteoroloji, iklim ise klimatoloji tarafından incelenir.',
            curriculum: { code: 'F.8.1.2.1.', theme: 'Ünite 1: Mevsimler ve İklim / Dünya ve Evren', outcome: 'İklim ve hava olayları arasındaki farkı açıklar.' },
          },
        ],
      },
    },
    {
      id: 'c-vid1', topicId: 't-f8-6', type: 'video', title: 'Deney: Fotosentez Hızına Işığın Etkisi (F.8.6.2.2.)',
      status: 'sent', createdAt: iso(NOW - 3 * DAY), sentAt: iso(NOW - 3 * DAY + 10 * MIN), targets: 'all',
      video: {
        file: null, durationSec: 240, diagram: 'fotosentez',
        note: 'İzlerken su bitkisinden çıkan oksijen kabarcıklarının ışık şiddetiyle nasıl değiştiğine dikkat et.',
        steps: [
          {
            title: 'Deney düzeneği hazırlanır',
            text: 'Cam bir kap içine su ve yeşil bir su bitkisi yerleştirilir. Yanına mesafesi ayarlanabilen bir masa lambası konur.',
            simple: 'Su dolu kaba yeşil su bitkisi konur. Yanına lamba yerleştirilir.',
            desc: 'Görselde şeffaf bir cam kap, içinde yeşil yapraklı bir su bitkisi ve kabın sol tarafında yanan bir lamba bulunur.',
          },
          {
            title: 'Işık yaklaştırıldığında kabarcıklar hızlanır',
            text: 'Lamba su bitkisine yaklaştırıldığında yapraklardan yükselen gaz kabarcıklarının sayısı artar. Bu kabarcıklar fotosentez sonucu oluşan oksijendir.',
            simple: 'Lamba yaklaşınca ışık artar. Yapraklardan daha çok oksijen kabarcığı çıkar.',
            desc: 'Lamba kaba yaklaştırılır; bitki dallarından su yüzeyine doğru arka arkaya yükselen kabarcıklar belirginleşir.',
          },
          {
            title: 'Işık uzaklaştırıldığında kabarcıklar yavaşlar',
            text: 'Lamba kaptan uzaklaştırıldığında bitkiye ulaşan ışık şiddeti düşer. Fotosentez yavaşladığı için çıkan kabarcık sayısı azalır.',
            simple: 'Lamba uzaklaşınca ışık azalır. Kabarcık sayısı düşer.',
            desc: 'Lamba geri çekilir; yapraklardan yükselen kabarcıkların aralığı seyrelir.',
          },
          {
            title: 'Özet: F.8.6.2.2. — Işık şiddeti ve fotosentez',
            text: 'Yeşil bitkiler klorofil yardımıyla ışık enerjisini kullanarak karbondioksit ve sudan besin ile oksijen üretir. Belirli bir noktaya kadar ışık arttıkça fotosentez hızlanır.',
            simple: 'Bitki, ışık ve klorofil ile besin ve oksijen üretir. Işık artınca hız da artar.',
            desc: 'Özet şemasında ışık, su ve karbondioksit yaprağa girer; yapraktan oksijen kabarcıkları ve besin çıkar.',
          },
        ],
      },
    },
    {
      id: 'c-taslak1', topicId: 't-f8-karma', type: 'assignment', title: 'Madde, Basınç ve Elektrik — Bankadan Taslak',
      status: 'draft', createdAt: iso(NOW - 1 * DAY), targets: 'all',
      curriculum: { kademe: 'ortaokul', sinif: '8', ders: 'Fen Bilimleri', programTur: 'TYMM öncesi (eski) program' },
      assignment: {
        questions: [
          fromBank('ORT-FEN-8-04', 0),
          fromBank('ORT-FEN-8-05', 1),
          fromBank('ORT-FEN-8-06', 2),
          fromBank('ORT-FEN-8-08', 3),
        ],
      },
    },
  ];

  const subm = (contentId, studentNo, startAgoMs, durMin, answers, reasons, grades) => {
    const startedAt = NOW - startAgoMs;
    const s = { contentId, studentNo, startedAt: iso(startedAt), answers: answers || {} };
    if (answers) s.submittedAt = iso(startedAt + durMin * MIN + 17 * 1000);
    if (reasons) s.reasons = reasons;
    if (grades) s.grades = grades;
    return s;
  };

  const submissions = [
    // Elif (1041): tüm gönderilmiş ödevleri tamamladı
    subm('c-fen1', '1041', 4 * DAY, 9, { q1: 0, q2: 1, q3: 0, q4: true, q5: 'kış' }, { q3: 'slip' }),
    subm('c-fen6', '1041', 2 * DAY, 11, { q1: 'fotosentez', q2: 0, q3: 1, q4: false, q5: [0, 1, 2, 3] }),
    subm('c-fen-karma', '1041', 20 * 3600 * 1000, 14,
      { q1: 0, q2: 1, q3: false, q4: 'fotosentez', q5: { 0: 0, 1: 1, 2: 2 }, q6: [0, 1, 2, 3],
        q7: 'Hava olayları kısa sürelidir ve dar bir alanda görülür. İklim ise uzun yılların ortalamasıdır ve geniş bölgeleri kapsar.' },
      null,
      { q7: { result: 'correct', feedback: 'İki temel farkı da çok açık ve doğru yazdın.', gradedAt: iso(NOW - 10 * 3600 * 1000), by: 'Selin Aydın' } }),

    // Baran (1042): c-fen1 bitti (q1 yanlış + confused → destek + kontrol sorusu geçti), c-fen6 yarım, c-fen-karma açık uçlu bekliyor
    subm('c-fen1', '1042', 3 * DAY, 15, { q1: 2, q2: 1, q3: null, q4: true, q5: 'yaz' }, { q1: 'confused' }),
    subm('c-fen6', '1042', 5 * 3600 * 1000, 0, null),
    subm('c-fen-karma', '1042', 8 * 3600 * 1000, 17,
      { q1: 0, q2: 0, q3: true, q4: 'solunum', q5: { 0: 0, 1: 2, 2: 1 }, q6: [1, 0, 2, 3],
        q7: 'Hava durumu her gün değişebilir ama iklim daha uzun sürer.' }),

    // Zeynep (1043): c-fen1 100% (derinleştirme görür), c-fen6 bitti, c-fen-karma eşleştirmede reading nedeni
    subm('c-fen1', '1043', 4 * DAY + 2 * 3600 * 1000, 6, { q1: 0, q2: 1, q3: 1, q4: true, q5: 'kış' }),
    subm('c-fen6', '1043', 1 * DAY, 10, { q1: 'fotosentez', q2: 0, q3: 1, q4: false, q5: [0, 1, 3, 2] }),
    subm('c-fen-karma', '1043', 6 * 3600 * 1000, 12,
      { q1: 0, q2: 1, q3: false, q4: 'fotosentez', q5: { 0: 0, 1: 2, 2: 1 }, q6: [0, 1, 2, 3], q7: null },
      { q5: 'reading' }),

    // Mert (1044): c-fen1 teslim etti (q1 aynı yanlış şık: 2 + tech nedeni → açık access önerisi), diğerleri başlamadı
    subm('c-fen1', '1044', 2 * DAY + 3 * 3600 * 1000, 13, { q1: 2, q2: 1, q3: 1, q4: null, q5: 'kış' }, { q1: 'tech' }),
  ];

  const videoViews = [
    { contentId: 'c-vid1', studentNo: '1041', firstOpenedAt: iso(NOW - 2 * DAY), completedAt: iso(NOW - 2 * DAY + 5 * MIN), lastStep: 4, totalSteps: 4, reachedEnd: true },
    { contentId: 'c-vid1', studentNo: '1043', firstOpenedAt: iso(NOW - 1 * DAY), lastStep: 2, totalSteps: 4, reachedEnd: false },
  ];

  const notes = [
    { id: 'n1', studentNo: '1041', fromTeacher: 'Selin Aydın', text: 'Elif 8. sınıf Fen Bilimleri Mevsimler ve Fotosentez ünitelerinde çok iyi ilerliyor. Evde ışık-kabarcık deneyini birlikte konuşabilirsiniz.', createdAt: iso(NOW - 1 * DAY) },
    { id: 'n2', studentNo: '1042', fromTeacher: 'Selin Aydın', text: 'Baran "Fotosentez ve Enerji Dönüşümleri" ödevine başladı ama bitirmedi. Hafta sonuna kadar tamamlamasını rica ederim.', createdAt: iso(NOW - 4 * 3600 * 1000) },
  ];

  const controlQ = {
    id: 'cq', type: 'mc',
    text: 'Dünya’da farklı yarım kürelerde aynı anda farklı mevsimlerin yaşanmasının temel nedeni hangisidir?',
    options: [
      'Dünya’nın Güneş’e olan uzaklığının değişmesi',
      'Dünya’nın dönme ekseninin eğik olması ve Güneş etrafında dolanması',
      'Ay’ın Dünya etrafında dolanması',
      'Dünya’nın kendi ekseni etrafında dönmesi',
    ],
    answer: 1,
    explanation: 'Eksen eğikliği nedeniyle güneş ışınları bir yarım küreye daha dik, diğerine daha eğik gelir.',
    curriculum: { code: 'F.8.1.1.1.', theme: 'Ünite 1: Mevsimler ve İklim' },
  };

  const suggestions = [
    {
      id: 'sg-seed-fen1-q1-concept',
      key: 'c-fen1|q1|concept',
      contentId: 'c-fen1',
      qid: 'q1',
      group: ['1042'],
      cause: 'concept',
      confidence: 'yüksek',
      evidence: [
        'Baran Demir: ilk sonuç yanlış, nedeni: «Kavramları karıştırdım»',
        '2 öğrenci aynı yanlış seçeneği seçti: «Dünya\'nın Güneş\'e uzaklığının değişmesi»',
      ],
      uncertainty: 'Bu bir olasılıktır, teşhis değildir. Öğrenci soruyu farklı bir nedenle de yanlış yapmış olabilir; kontrol sorusu bunu ayırt etmeye yardım eder.',
      action: {
        kind: 'control_question',
        text: 'Mevsimleri Dünya’nın Güneş’e uzaklığı değil, eksen eğikliği ve Güneş etrafında dolanma hareketi oluşturur. Kısa açıklamayı okuduktan sonra kontrol sorusunu ipucusuz çöz.',
        question: controlQ,
      },
      status: 'approved',
      createdAt: iso(NOW - 2 * DAY),
      decidedAt: iso(NOW - 2 * DAY + 2 * 3600 * 1000),
      decidedBy: 'Selin Aydın',
    },
  ];

  const support = [
    {
      id: 'sp-seed-note-1042',
      suggestionId: 'sg-seed-fen1-q1-concept',
      studentNo: '1042',
      kind: 'note',
      title: 'Kavramları yan yana karşılaştıralım',
      interventionType: 'comparison',
      payload: {
        table: {
          caption: 'Mevsimlerin oluşumunda doğru neden ve sık karıştırılan fikir',
          headers: ['', 'Eksen eğikliği (Doğru neden)', 'Güneş’e uzaklık (Karıştırılan)'],
          rows: [
            ['Mevsimi belirler mi?', 'Evet, güneş ışınlarının geliş açısını değiştirir', 'Hayır, 3 Ocak’ta en yakınız ama kış yaşanır'],
            ['Yarım küreler', 'Kuzey yaz iken Güney kış yaşar', 'Uzaklık tek başına her yeri aynı etkilerdi'],
            ['Yıllık hareketle ilişkisi', 'Güneş etrafında dolanmayla birlikte çalışır', 'Tek başına mevsimleri açıklamaz'],
          ],
        },
      },
      source: 'template',
      hasPairedControl: true,
      text: 'Mevsimlerin nedeni Dünya’nın Güneş’e yaklaşması ya da uzaklaşması değildir. Dünya’nın dönme ekseni eğik olduğu için güneş ışınları yıl boyunca farklı açılarla gelir.',
      contentId: 'c-fen1',
      qid: 'q1',
      done: true,
      doneAt: iso(NOW - 1 * DAY - 3 * 3600 * 1000),
      createdAt: iso(NOW - 2 * DAY + 2 * 3600 * 1000),
    },
    {
      id: 'sp-seed-ctrl-1042',
      suggestionId: 'sg-seed-fen1-q1-concept',
      pairedNoteId: 'sp-seed-note-1042',
      studentNo: '1042',
      kind: 'control',
      text: 'Kontrol sorusu (ipucusuz)',
      question: controlQ,
      contentId: 'c-fen1',
      qid: 'q1',
      firstResult: 'wrong',
      controlResult: 'correct',
      answer: 1,
      answerView: 1,
      done: true,
      createdAt: iso(NOW - 2 * DAY + 2 * 3600 * 1000),
      answeredAt: iso(NOW - 1 * DAY - 2 * 3600 * 1000),
    },
  ];

  const messages = [
    { id: 'm-seed-1', from: 'student', studentNo: '1042', preset: 'didnt_understand', text: null, createdAt: iso(NOW - 3 * 3600 * 1000), seenAt: iso(NOW - 2 * 3600 * 1000) },
    { id: 'm-seed-2', from: 'student', studentNo: '1043', preset: 'slower', text: null, createdAt: iso(NOW - 25 * MIN), seenAt: null },
    { id: 'm-seed-3', from: 'parent', parentId: 'p1', studentNo: '1041', noteId: 'n1', preset: null, text: 'Teşekkür ederiz hocam, akşam ışık-kabarcık deneyini birlikte konuştuk.', createdAt: iso(NOW - 50 * MIN), seenAt: null },
  ];

  const announcements = [
    {
      id: 'an-seed-1',
      text: '8. Sınıf Fen Bilimleri ödevini teslim ettikten sonra yanlış ya da boş kalan soruların açıklamasını okuyup nedenini seçebilirsin. Zorlandığın yerde Yardım düğmesinden yaz.',
      createdAt: iso(NOW - 90 * MIN),
      active: true,
    },
  ];

  const familyTasks = [
    {
      id: 'ft-seed-1',
      topicId: 't-f8-6',
      title: 'Evde ışık ve bitki sohbeti (F.8.6.2.)',
      steps: [
        'Evde güneş alan bir pencere kenarına ya da bir saksı çiçeğine birlikte bakın.',
        'Çocuğunuzdan bitkinin ışık, su ve karbondioksitle ne ürettiğini kendi cümleleriyle anlatmasını isteyin.',
        'Akşam karanlıkta bitkinin solunum yapmaya devam edip etmediğini birlikte tahmin edin.',
      ],
      talkQuestion: 'Sence evdeki bir bitkiyi bir hafta karanlık dolaba koysak yapraklarında ne değişir?',
      note: 'Konuyu bilmeniz gerekmez.',
      targets: 'all',
      createdAt: iso(NOW - 2 * DAY),
      active: true,
      done: {
        '1041': { done: true, note: 'Penceredeki fesleğene birlikte baktık, kendisi anlattı.', at: iso(NOW - 14 * 3600 * 1000) },
      },
    },
  ];

  const glossary = [
    { id: 'g-iklim', topicId: 't-f8-1', term: 'İklim', tr: 'Geniş bir bölgede uzun yıllar boyunca gözlenen ortalama hava koşulları.', en: 'Climate', ar: 'المناخ' },
    { id: 'g-eksen', topicId: 't-f8-1', term: 'Eksen eğikliği', tr: 'Dünya’nın dönme ekseninin yörünge düzlemine göre eğik durması; mevsimlerin temel nedeni.', en: 'Axial tilt', ar: 'ميل المحور' },
    { id: 'g-klimatoloji', topicId: 't-f8-1', term: 'Klimatoloji', tr: 'İklimleri ve iklim özelliklerini inceleyen bilim dalı.', en: 'Climatology', ar: 'علم المناخ' },
    { id: 'g-fotosentez', topicId: 't-f8-6', term: 'Fotosentez', tr: 'Üretici canlıların ışık, karbondioksit ve su kullanarak besin ve oksijen üretmesi.', en: 'Photosynthesis', ar: 'التمثيل الضوئي' },
    { id: 'g-klorofil', topicId: 't-f8-6', term: 'Klorofil', tr: 'Bitkilere yeşil rengi veren ve fotosentez için ışığı soğuran madde.', en: 'Chlorophyll', ar: 'كلوروفيل' },
    { id: 'g-solunum', topicId: 't-f8-6', term: 'Solunum', tr: 'Besinlerdeki enerjinin canlı hücrelerin kullanabileceği enerjiye dönüştürülmesi.', en: 'Respiration', ar: 'التنفس الخلوي' },
    { id: 'g-dna', topicId: 't-f8-karma', term: 'DNA', tr: 'Canlıların kalıtsal bilgilerini taşıyan ve yönetici molekül olan çift zincirli yapı.', en: 'DNA', ar: 'الحمض النووي' },
    { id: 'g-basinc', topicId: 't-f8-karma', term: 'Basınç', tr: 'Birim yüzeye etki eden dik kuvvet.', en: 'Pressure', ar: 'الضغط' },
  ];

  const prefs = {
    's:1041': { prefs: { ...PREF_DEFAULTS, text: 2, tts: true }, updatedAt: iso(NOW - 2 * DAY) },
    's:1043': { prefs: { ...PREF_DEFAULTS, spacing: true }, updatedAt: iso(NOW - 2 * DAY) },
    's:1044': { prefs: { ...PREF_DEFAULTS, hc: true }, updatedAt: iso(NOW - 2 * DAY) },
  };

  return {
    version: 1,
    note: 'Tüm veriler 2026–2027 MEB müfredatına uyumlu demo verisidir.',
    systemOpen: true,
    lessonStartedAt: iso(NOW - 18 * MIN),
    lessonEndedAt: null,
    classProfile: { ...DEFAULT_PROFILE },
    matchKey: crypto.randomBytes(32).toString('hex'),
    teachers: teachers.map(({ secret, ...t }) => ({ ...t, ...hashSecret(secret) })),
    students: students.map(({ secret, ...s }) => ({ ...s, ...hashSecret(secret) })),
    devices: {},
    requests: [],
    parents: parents.map(({ secret, ...p }) => ({ ...p, ...hashSecret(secret) })),
    topics,
    contents,
    submissions,
    videoViews,
    notes,
    suggestions,
    support,
    messages,
    announcements,
    familyTasks,
    glossary,
    prefs,
    live: null,
    seating: null,
  };
}

if (require.main === module) {
  const db = buildSeedData();
  const dataDir = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, 'data');
  const file = path.join(dataDir, 'db.json');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2) + '\n');
  fs.renameSync(tmp, file);
  console.log('db.json yazıldı:', file);
}

module.exports = { buildSeedData };
