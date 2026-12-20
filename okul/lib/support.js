// Sözleşme 4 §1–3: yanlışın nedeni, kural tabanlı destek önerileri (öğretmen onaylı), kontrol sorusu,
// öğrencinin Destek kutusu, yerel yapay zekâ ile uyarlama (Ollama, isteğe bağlı).
//
// ===================================== ÖNERİ KURALLARI =====================================
// Yapay zekâ teşhis koymaz; öneriler "olası"dır, kanıt + belirsizlik notu taşır ve öğretmen onaylamadan
// öğrenciye hiçbir şey gitmez. Kaynak: gönderilmiş/geri çekilmiş her ödevde teslim etmiş öğrencilerin
// sonucu wrong | partial | blank olan her sorusu.
//   1) Öğrenci neden seçtiyse:  confused → concept   unsure → concept
//                               misread, reading → comprehension
//                               tech, time → access    slip → slip
//   2) Neden yoksa: test (mc) sorusunda aynı yanlış seçeneği ≥2 öğrenci seçtiyse → concept
//   3) Aksi halde → unknown
// Gruplama: aynı (ödev, soru, neden) öğrencileri tek öneri.
// Güven:  concept       → yüksek: grupta "confused" VE aynı-yanlış-seçenek(≥2) kanıtı birlikte;
//                         düşük: grupta yalnız "unsure"; aksi halde orta
//         comprehension → yüksek: grupta okuma ayarı (büyük yazı/geniş aralık/sesli okuma/sade anlatım) açık öğrenci var
//                         ya da ≥2 öğrenci; aksi halde orta
//         access        → ≥2 öğrenci yüksek (sınıfta ortak cihaz/ses sorunu olası), aksi halde orta
//         slip          → orta;   unknown → düşük
// Eylem:  concept       → control_question (kısa açıklama + eşdeğer soru taslağı; açık uçlu soruda support_note)
//         comprehension → resend_simplified (sadeleştirilmiş anlatım + sesli okuma önerisi)
//         access        → support_note (cihaz/ses kontrolü; "time" için ek süre)
//         slip          → control_question (yalnız kontrol sorusu; açık uçlu soruda support_note)
//         unknown       → konuda öğrencilere gönderilmiş video varsa video, yoksa support_note
// Yaşam döngüsü: açık öneriler her okumada yeniden hesaplanır; karar verilmiş (approved/rejected/self) öneriler donar.
// Kararlı önerinin grubunda olmayan yeni öğrenciler için aynı (ödev, soru, neden) ile yeni açık öneri doğar.
// Erişilebilirlik ayarları yalnız kanıt/güven için kullanılır; teşhis değil, tercihtir.
// ============================================================================================
'use strict';
const crypto = require('node:crypto');
const http = require('node:http');
const { REASONS, RESULT_TR, arr, text, responder, roleGuard, teacherName, query } = require('./c4util');

const CAUSE_OF_REASON = { confused: 'concept', unsure: 'concept', misread: 'comprehension', reading: 'comprehension',
  tech: 'access', time: 'access', follow: 'access', slip: 'slip' };
const CAUSE_LABEL = { concept: 'Kavram karışıklığı', comprehension: 'Soruyu anlama / okuma', access: 'Erişim (cihaz, ses, süre)',
  slip: 'Dikkat / yanlışlıkla', unknown: 'Neden belirsiz' };
const INTERVENTION_TITLE = {
  concept: 'Kavramları yan yana karşılaştıralım',
  comprehension: 'Sorunun anahtar kelimelerini ayıralım',
  access: 'Sakin, adım adım özet inceleme',
  slip: 'Kısa tekrar ve sakin kontrol',
  unknown: 'Adım adım kavram zinciri',
};
const MASTERY_STAGES = [
  { ad: 'Başladım', sinir: 0, aciklama: 'Konuya yeni adım attı; alıştırmalarla temel kavramlar yerleşiyor.' },
  { ad: 'Gelişiyorum', sinir: 0.4, aciklama: 'Temel fikri kavramaya başladı; kısa desteklerle ilerliyor.' },
  { ad: 'Neredeyse oldu', sinir: 0.65, aciklama: 'Soruların çoğunu doğru yapıyor; birkaç ayrıntıyı pekiştiriyor.' },
  { ad: 'Öğrendim', sinir: 0.85, aciklama: 'Bu konudaki soruları kendi başına güvenle çözebiliyor.' },
];
const UNCERTAINTY = {
  concept: 'Bu bir olasılıktır, teşhis değildir. Öğrenci soruyu farklı bir nedenle de yanlış yapmış olabilir; kontrol sorusu bunu ayırt etmeye yardım eder.',
  comprehension: 'Bu bir olasılıktır, teşhis değildir. Okuma güçlüğü ile soru ifadesinin karışık olması birbirinden ayrılamaz; önce soruyu sadeleştirmek en az müdahaledir.',
  access: 'Bu bir olasılıktır. Öğrencinin kendi bildirimine dayanır; cihaz ya da süre sorunu çözüldüğünde soruyu yeniden denemesi en doğru bilgiyi verir.',
  slip: 'Öğrenci yanlışlıkla bastığını bildirdi. Kontrol sorusu bunun doğru olup olmadığını gösterir; ek destek gerekmeyebilir.',
  unknown: 'Öğrenci neden belirtmedi ve ortak bir yanlış örüntüsü yok. Güven düşük; sınıfta kısa bir konuşma en iyi bilgiyi verir.',
};
const CONF_RANK = { 'yüksek': 3, 'orta': 2, 'düşük': 1 };
const READING_PREFS = ['text', 'spacing', 'tts', 'simple', 'captions', 'transcript'];
const PREF_TR = { text: 'büyük yazı', spacing: 'geniş aralık', tts: 'sesli okuma', simple: 'sade anlatım', captions: 'altyazı', transcript: 'kalıcı metin' };
const MAX = { decisionText: 1000, adaptText: 1000 };
const OLLAMA = { host: '127.0.0.1', port: 11434, timeoutMs: 20000 };
const ADAPT_GAP_MS = 5000;

function createSupport(env) {
  const { db, saveDb, err, sendJson, h, prefs } = env;
  const shortHash = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 8);
  const nameOf = (no) => { const st = h.student(no); return st ? h.fullName(st) : no; };
  const reasonAllowed = (r) => r === 'wrong' || r === 'partial' || r === 'blank';
  const firstResult = (cid, qid, no) => {
    const c = h.content(cid); const sub = c && h.subOf(cid, no);
    if (!c || !sub || !sub.submittedAt) return null;
    const pq = h.grade(c, sub).perQuestion.find((x) => x.qid === qid);
    return pq ? pq.result : null;
  };

  function correctText(q) {
    const t = h.qType(q);
    if (t === 'mc') return `«${q.options[q.answer]}»`;
    if (t === 'tf') return q.answer ? '«Doğru»' : '«Yanlış»';
    if (t === 'fill') return `«${q.answer}»`;
    if (t === 'match') return q.pairs.map((p) => `${p.left} → ${p.right}`).join('; ');
    if (t === 'order') return q.items.join(' → ');
    return null;
  }
  // Kontrol sorusu taslağı: orijinalin kopyası (öğretmen onaylarken düzenler)
  function questionDraft(q) {
    const t = h.qType(q);
    if (t === 'mc') return { type: 'mc', text: q.text, options: q.options.slice(), answer: q.answer };
    if (t === 'tf') return { type: 'tf', text: q.text, answer: q.answer };
    if (t === 'fill') return { type: 'fill', text: q.text, answer: q.answer, accepted: (q.accepted || [q.answer]).slice() };
    if (t === 'match') return { type: 'match', text: q.text, pairs: q.pairs.map((p) => ({ ...p })) };
    if (t === 'order') return { type: 'order', text: q.text, items: q.items.slice() };
    return null;
  }
  function topicVideoFor(c, group) {
    return db.contents.filter((v) => v.type === 'video' && v.status === 'sent' && v.topicId === c.topicId
      && group.every((no) => h.isTargeted(v, no))).sort(h.bySentDesc)[0] || null;
  }

  // Nedene göre farklılaştırılmış destek etkinliği verisi (karşılaştırma tablosu / anahtar kelimeler / kavram zinciri / statik inceleme)
  function buildIntervention(cause, c, q, members, optCount) {
    const qLow = `${q.text || ''} ${h.topicTitle(c.topicId)}`.toLocaleLowerCase('tr');
    const gl = Array.isArray(db.glossary) ? db.glossary : [];

    if (cause === 'concept') {
      let table;
      if (/mevsim|eksen|yarım küre/.test(qLow)) {
        table = {
          caption: 'Mevsimlerin oluşumunda doğru neden ve sık karıştırılan fikir',
          headers: ['', 'Eksen eğikliği (Doğru neden)', 'Güneş’e uzaklık (Karıştırılan)'],
          rows: [
            ['Mevsimi belirler mi?', 'Evet, güneş ışınlarının geliş açısını değiştirir', 'Hayır, 3 Ocak’ta en yakınız ama kış yaşanır'],
            ['Yarım küreler', 'Kuzey yaz iken Güney kış yaşar', 'Uzaklık tek başına her yeri aynı etkilerdi'],
            ['Yıllık hareketle ilişkisi', 'Güneş etrafında dolanmayla birlikte çalışır', 'Tek başına mevsimleri açıklamaz'],
          ],
        };
      } else if (/iklim|hava|klimatolog|meteorolog/.test(qLow)) {
        table = {
          caption: 'İklim ve hava olayları karşılaştırması',
          headers: ['', 'İklim', 'Hava olayları'],
          rows: [
            ['Süre', 'Uzun yılların (35–40 yıl) ortalaması', 'Kısa süreli (saatlik, günlük)'],
            ['Alan', 'Geniş bölgelerde geçerlidir', 'Dar alanlarda değişkenlik gösterir'],
            ['Bilim dalı / Uzman', 'Klimatoloji / Klimatolog', 'Meteoroloji / Meteorolog'],
          ],
        };
      } else if (/fotosentez|solunum|klorofil|kabarcık|oksijen|besin zincir/.test(qLow)) {
        table = {
          caption: 'Fotosentez ve solunum karşılaştırması',
          headers: ['', 'Fotosentez', 'Solunum'],
          rows: [
            ['Ne zaman olur?', 'Işık varlığında (gündüz veya yapay ışıkta)', 'Gece ve gündüz kesintisiz'],
            ['Kullanılanlar', 'Karbondioksit + su + ışık enerjisi', 'Besin (glikoz) + oksijen'],
            ['Üretilenler', 'Besin + oksijen', 'Hücre enerjisi + karbondioksit + su'],
          ],
        };
      } else if (/dna|gen|kromozom|nükleotid/.test(qLow)) {
        table = {
          caption: 'Kalıtsal yapıların boyut ve görev karşılaştırması',
          headers: ['', 'Küçükten büyüğe yapı', 'Temel görevi'],
          rows: [
            ['Nükleotid', 'En küçük yapı birimi', 'Şeker (deoksiriboz), fosfat ve organik baz taşır'],
            ['Gen', 'DNA üzerindeki anlamlı parça', 'Belirli bir kalıtsal özelliği (göz rengi vb.) kodlar'],
            ['DNA → Kromozom', 'Çift zincirli yönetici molekül ve paket hâli', 'Hücreyi yönetir ve bölünmede bilgiyi aktarır'],
          ],
        };
      } else {
        let wrongOpt = 'Sık karıştırılan diğer seçenek';
        if (h.qType(q) === 'mc' && optCount) {
          const topWrong = Object.entries(optCount).sort((a, b) => b[1] - a[1])[0];
          if (topWrong && q.options[Number(topWrong[0])]) wrongOpt = q.options[Number(topWrong[0])];
        }
        table = {
          caption: 'Doğru kavram ve karıştırılan fikir karşılaştırması',
          headers: ['', 'Doğru bilgi', 'Karıştırılan nokta'],
          rows: [
            ['Soru odağı', correctText(q) || 'Sorunun temel kavramı', wrongOpt],
            ['Kontrol sorusu', 'Neden doğru olduğunu örnekle düşün', 'Benzer ifadeler arasındaki farka bak'],
          ],
        };
      }
      return { interventionType: 'comparison', title: INTERVENTION_TITLE.concept, payload: { table } };
    }

    if (cause === 'comprehension') {
      const matched = [];
      for (const g of gl) {
        if (qLow.includes(String(g.term || '').toLocaleLowerCase('tr'))) {
          matched.push({ word: g.term, meaning: g.tr });
        }
      }
      if (!matched.length) {
        for (const g of gl.filter((x) => !x.topicId || x.topicId === c.topicId).slice(0, 3)) {
          matched.push({ word: g.term, meaning: g.tr });
        }
      }
      const focusWords = [
        ...matched.slice(0, 3),
        { word: 'Soru kökü', meaning: 'Önce sorunun sonunda tam olarak ne istendiğini (ör. temel neden, doğru/yanlış, sıralama) belirle.' },
      ];
      return { interventionType: 'keywords', title: INTERVENTION_TITLE.comprehension, payload: { keywords: focusWords } };
    }

    if (cause === 'unknown') {
      let chain;
      if (/fotosentez|kabarcık|besin/.test(qLow)) {
        chain = [
          { step: 'Işık + Su + CO₂', sub: 'girdiler' },
          { step: 'Klorofil', sub: 'ışığı soğurur' },
          { step: 'Fotosentez', sub: 'üretim süreci' },
          { step: 'Besin + O₂', sub: 'çıktılar' },
        ];
      } else if (/mevsim|eksen|iklim/.test(qLow)) {
        chain = [
          { step: 'Eksen eğikliği', sub: '23° 27′' },
          { step: 'Güneş etrafında dolanma', sub: '1 yıl' },
          { step: 'Geliş açısı değişir', sub: 'dik / eğik' },
          { step: 'Mevsimler oluşur', sub: 'zıt yarım küre' },
        ];
      } else {
        chain = [
          { step: '1. Oku', sub: 'anahtar kelimeyi bul' },
          { step: '2. Hatırla', sub: 'konudaki temel ilke' },
          { step: '3. Ele', sub: 'ilgisiz seçenekleri ayır' },
          { step: '4. Kontrol et', sub: 'cevabını doğrula' },
        ];
      }
      return { interventionType: 'chain', title: INTERVENTION_TITLE.unknown, payload: { chain } };
    }

    // access veya slip: sakin, statik adım adım inceleme
    const vid = db.contents.find((v) => v.type === 'video' && v.topicId === c.topicId && Array.isArray(v.video?.steps) && v.video.steps.length);
    const steps = vid ? vid.video.steps.slice(0, 4).map((st) => ({ title: st.title, text: st.simple || st.text })) : [
      { title: 'Soruyu sakinçe yeniden oku', text: q.text },
      { title: 'Temel bilgiyi gözden geçir', text: q.explanation || `Bu soruda beklenen doğru cevap: ${correctText(q) || 'öğretmeninle paylaşılacak örnek cevap'}.` },
    ];
    return { interventionType: 'static_review', title: INTERVENTION_TITLE[cause] || INTERVENTION_TITLE.access, payload: { steps } };
  }

  // Çoklu hipotez olasılık dağılımı (kavram / okuma / erişim / dikkat) — toplam %100
  function computeHypotheses(cause, members, c, q, optCount) {
    const w = { concept: 0.30, comprehension: 0.25, access: 0.20, slip: 0.25 };
    for (const x of members) {
      if (x.reason === 'confused') w.concept *= 3.2;
      else if (x.reason === 'unsure') { w.concept *= 1.8; w.comprehension *= 1.2; }
      else if (x.reason === 'misread' || x.reason === 'reading') w.comprehension *= 3.4;
      else if (x.reason === 'tech' || x.reason === 'time' || x.reason === 'follow') w.access *= 3.4;
      else if (x.reason === 'slip') w.slip *= 3.2;
      if (x.shared !== null && x.shared !== undefined) w.concept *= 2.0;
      const ap = prefs.activeOf(x.no);
      if (ap.some((k) => READING_PREFS.includes(k))) w.comprehension *= 1.35;
      const sub = h.subOf(c.id, x.no);
      const dur = h.durationSec(sub);
      if (dur !== null && dur > 0 && dur < 120) w.slip *= 1.35;
    }
    const sum = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const list = Object.entries(w).map(([k, val]) => ({
      cause: k,
      label: CAUSE_LABEL[k],
      prob: Math.round((val / sum) * 100) / 100,
      pct: Math.round((val / sum) * 100),
    })).sort((a, b) => b.prob - a.prob);
    // Yuvarlama farkını en yüksek hipoteze ekle ki toplam %100 olsun
    const diff = 100 - list.reduce((a, x) => a + x.pct, 0);
    if (list.length) list[0].pct = Math.max(0, Math.min(100, list[0].pct + diff));
    return list;
  }

  // Bayesian Knowledge Tracing (BKT): YALNIZCA ipucusuz cevaplar (ödevler + ipucusuz kontrol soruları).
  // Erişilebilirlik tercihleri puanı ve kavrama tahminini ASLA etkilemez.
  function computeBkt(no) {
    const obs = [];
    for (const sub of db.submissions) {
      if (sub.studentNo !== no || !sub.submittedAt) continue;
      const c = h.content(sub.contentId);
      if (!c || c.type !== 'assignment') continue;
      const ts = Date.parse(sub.submittedAt) || 0;
      const g = h.grade(c, sub);
      g.perQuestion.forEach((pq, idx) => {
        if (pq.result === 'pending') return;
        const val = pq.result === 'correct' ? 1 : pq.result === 'partial' ? 0.5 : 0;
        obs.push({ ts: ts + idx, val });
      });
    }
    for (const it of items()) {
      if (it.kind !== 'control' || it.studentNo !== no || !it.done || !it.controlResult) continue;
      const ts = Date.parse(it.answeredAt || it.createdAt) || 0;
      const val = it.controlResult === 'correct' ? 1 : it.controlResult === 'partial' ? 0.5 : 0;
      obs.push({ ts, val });
    }
    obs.sort((a, b) => a.ts - b.ts);

    const pT = 0.15, pS = 0.10, pG = 0.20;
    let pL = 0.30;
    const pHistory = [pL];
    for (const o of obs) {
      let pPost;
      if (o.val === 1) {
        pPost = (pL * (1 - pS)) / (pL * (1 - pS) + (1 - pL) * pG);
      } else if (o.val === 0) {
        pPost = (pL * pS) / (pL * pS + (1 - pL) * (1 - pG));
      } else {
        const pC = (pL * (1 - pS)) / (pL * (1 - pS) + (1 - pL) * pG);
        pPost = (pL + pC) / 2;
      }
      pL = Math.min(0.99, Math.max(0.05, pPost + (1 - pPost) * pT));
      pHistory.push(Math.round(pL * 100) / 100);
    }
    const trimmed = pHistory.length > 20 ? pHistory.slice(-20) : pHistory;
    let stageIdx = 0;
    MASTERY_STAGES.forEach((s, i) => { if (pL >= s.sinir) stageIdx = i; });
    const st = MASTERY_STAGES[stageIdx];
    return {
      pL: Math.round(pL * 100) / 100,
      pct: Math.round(pL * 100),
      pHistory: trimmed,
      stageIdx,
      stageLabel: st.ad,
      stageDesc: st.aciklama,
      stages: MASTERY_STAGES.map((s) => s.ad),
      evidenceCount: obs.length,
    };
  }

  // Öğrenci ayrıntısı için en son yanlış/boş sorudan çoklu hipotez özeti
  function studentHypotheses(no) {
    const cands = [...candidates().values()];
    const mine = [];
    for (const cand of cands) {
      const m = cand.members.find((x) => x.no === no);
      if (m) mine.push({ cand, m });
    }
    if (!mine.length) return null;
    // En güncel ödevdeki ilk aday
    mine.sort((a, b) => String(b.cand.c.sentAt || '').localeCompare(String(a.cand.c.sentAt || '')));
    const top = mine[0];
    const hypotheses = computeHypotheses(top.cand.cause, [top.m], top.cand.c, top.cand.q, top.cand.optCount);
    const topCause = hypotheses[0] ? hypotheses[0].cause : top.cand.cause;
    return {
      contentTitle: top.cand.c.title,
      questionText: top.cand.q.text,
      hypotheses,
      uncertainty: UNCERTAINTY[topCause] || UNCERTAINTY.unknown,
    };
  }

  // Öğrencinin destek akışı etiketi (öğretmen sıra kartı ve ayrıntı için)
  function studentFlowState(no) {
    const myItems = items().filter((it) => it.studentNo === no);
    const myCtrls = myItems.filter((it) => it.kind === 'control');
    if (myCtrls.some((it) => it.controlResult === 'correct' && it.firstResult !== 'correct')) {
      return { state: 'achieved', label: 'Kendi başına başardı' };
    }
    const openNote = myItems.find((it) => it.kind === 'note' && !it.done);
    const openCtrl = myCtrls.find((it) => !it.done);
    if (openNote) return { state: 'intervention', label: 'Destek etkinliğinde' };
    if (openCtrl) return { state: 'control', label: 'Kontrol sorusunda' };
    const sgs = arr(db, 'suggestions').filter((s) => (s.group || []).includes(no));
    if (sgs.some((s) => s.status === 'open')) return { state: 'waiting_support', label: 'Destek önerisi bekliyor' };
    if (sgs.some((s) => s.status === 'self' || s.status === 'rejected')) return { state: 'self', label: 'Birebir ilgilenilecek' };
    return null;
  }

  function buildAction(cause, c, q, members, optCount) {
    const open = h.qType(q) === 'open';
    const ct = correctText(q);
    const intv = buildIntervention(cause, c, q, members, optCount);
    let base;
    switch (cause) {
      case 'concept':
        base = open
          ? { kind: 'support_note', text: 'Bu soruda kavramlar karışmış olabilir. Örnek cevabı birlikte konuşalım ve ana kavramları kısa bir örnekle tekrar edelim.' }
          : { kind: 'control_question', question: questionDraft(q),
            text: `Bu soruda iki kavram karışmış olabilir. Doğru cevap: ${ct}. Aşağıdaki karşılaştırma tablosunu incele; hazır olunca kontrol sorusunu ipucusuz çöz.` };
        break;
      case 'comprehension':
        base = { kind: 'resend_simplified',
          text: `Soruyu daha kısa parçalar hâlinde yeniden oku: «${q.text}» Önce ne sorulduğunu bul, sonra seçeneklere bak. Sesli okuma açıksa «Dinle» düğmesini kullanabilirsin; zor kelimeleri Sözlük'ten açabilirsin.` };
        break;
      case 'access':
        base = members.every((x) => x.reason === 'time')
          ? { kind: 'support_note', text: 'Bu ödevde süre yetmemiş olabilir. Acele etmeden, soruları parça parça çözebilirsin; ek süre gerekiyorsa öğretmenine söyle.' }
          : { kind: 'support_note', text: 'Bu soruda ses, görüntü ya da anlatım hızı sorunu yaşamış olabilirsin. Aşağıdaki sakin özeti kendi hızında incele; gerekiyorsa öğretmenine haber ver.' };
        break;
      case 'slip':
        base = open
          ? { kind: 'support_note', text: 'Yanlışlıkla bir hata yapmış olabilirsin. Cevabını sakin bir şekilde yeniden gözden geçir.' }
          : { kind: 'control_question', question: questionDraft(q), text: 'Yanlışlıkla basmış olabilirsin. Kısa özeti gözden geçirip kontrol sorusunu sakin bir şekilde çöz.' };
        break;
      default: {
        const v = topicVideoFor(c, members.map((x) => x.no));
        base = v
          ? { kind: 'video', contentId: v.id, text: `Bu konuyla ilgili «${v.title}» anlatımını yeniden izlemeni öneririm. Aşağıdaki kavram zincirine bakıp soruyu bir daha düşün.` }
          : { kind: 'support_note', text: 'Bu soruyu derste birlikte kısaca konuşalım. Aşağıdaki adımları inceleyip aklına takılan yeri öğretmenine söyleyebilirsin.' };
      }
    }
    return { ...base, ...intv };
  }

  // ---------- Aday öneriler ----------
  function candidates() {
    const out = new Map(); // key -> {c, q, cause, members:[{no, reason, result, given}], sharedOpt}
    for (const c of db.contents) {
      if (c.type !== 'assignment' || c.status === 'draft') continue;
      const subs = db.submissions.filter((s) => s.contentId === c.id && s.submittedAt);
      if (!subs.length) continue;
      const graded = subs.map((s) => ({ s, g: h.grade(c, s) }));
      c.assignment.questions.forEach((q, qi) => {
        const rows = graded.map(({ s, g }) => ({ no: s.studentNo, pq: g.perQuestion[qi], reason: (s.reasons || {})[q.id] || null }));
        const optCount = {};
        if (h.qType(q) === 'mc') for (const r of rows) if (r.pq.result === 'wrong') optCount[r.pq.given] = (optCount[r.pq.given] || 0) + 1;
        for (const r of rows) {
          if (!reasonAllowed(r.pq.result)) continue;
          const shared = h.qType(q) === 'mc' && r.pq.result === 'wrong' && optCount[r.pq.given] >= 2 ? r.pq.given : null;
          let cause = r.reason ? CAUSE_OF_REASON[r.reason] : null;
          if (!cause) cause = shared !== null ? 'concept' : 'unknown';
          const key = `${c.id}|${q.id}|${cause}`;
          if (!out.has(key)) out.set(key, { key, c, q, cause, members: [], optCount });
          out.get(key).members.push({ no: r.no, reason: r.reason, result: r.pq.result, given: r.pq.given, shared });
        }
      });
    }
    return out;
  }

  function describe(cand, members) {
    const { c, q, cause, optCount } = cand;
    const ev = [];
    const studentEvidence = [];
    for (const x of members) {
      const sEv = [`İlk sonuç ${RESULT_TR[x.result]}${x.reason ? `, öğrencinin bildirimi: «${REASONS[x.reason]}»` : ', neden belirtmedi'}`];
      ev.push(`${nameOf(x.no)}: ilk sonuç ${RESULT_TR[x.result]}${x.reason ? `, nedeni: «${REASONS[x.reason]}»` : ', neden belirtmedi'}`);
      const on = prefs.activeOf(x.no).filter((k) => READING_PREFS.includes(k)).map((k) => PREF_TR[k]);
      if ((cause === 'comprehension' || cause === 'concept') && on.length) {
        sEv.push(`Okuma ayarı açık (${on.join(', ')}) — tercih, teşhis değil`);
      }
      studentEvidence.push({ studentNo: x.no, name: nameOf(x.no), items: sEv });
    }
    const sharedOpts = [...new Set(members.map((x) => x.shared).filter((v) => v !== null && v !== undefined))];
    for (const o of sharedOpts) ev.push(`${optCount[o]} öğrenci aynı yanlış seçeneği seçti: «${q.options[o]}»`);
    const readers = members.filter((x) => prefs.activeOf(x.no).some((k) => READING_PREFS.includes(k)));
    if (cause === 'comprehension' || cause === 'concept') {
      for (const x of readers) {
        const on = prefs.activeOf(x.no).filter((k) => READING_PREFS.includes(k)).map((k) => PREF_TR[k]);
        ev.push(`${nameOf(x.no)} okuma ayarı kullanıyor (${on.join(', ')}) — tercih, teşhis değil`);
      }
    }
    let confidence = 'orta';
    const hasConfused = members.some((x) => x.reason === 'confused');
    if (cause === 'concept') {
      if (hasConfused && sharedOpts.length) confidence = 'yüksek';
      else if (members.every((x) => x.reason === 'unsure')) confidence = 'düşük';
    } else if (cause === 'comprehension') confidence = readers.length || members.length >= 2 ? 'yüksek' : 'orta';
    else if (cause === 'access') confidence = members.length >= 2 ? 'yüksek' : 'orta';
    else if (cause === 'unknown') confidence = 'düşük';
    const hypotheses = computeHypotheses(cause, members, c, q, optCount);
    const confidencePct = hypotheses[0] ? hypotheses[0].pct : (confidence === 'yüksek' ? 85 : confidence === 'orta' ? 55 : 28);
    return { confidence, confidencePct, hypotheses, studentEvidence, evidence: ev, uncertainty: UNCERTAINTY[cause], action: buildAction(cause, c, q, members, optCount) };
  }

  // Açık önerileri yeniden hesapla, kararlıları dondur. Değiştiyse kaydeder.
  function refresh() {
    const list = arr(db, 'suggestions');
    const before = JSON.stringify(list);
    const cands = candidates();
    const keep = [];
    const seenOpen = new Set();
    for (const s of list) if (s.status !== 'open') keep.push(s);
    for (const cand of cands.values()) {
      const decided = keep.filter((s) => s.key === cand.key);
      const covered = new Set(decided.flatMap((s) => s.group));
      const members = cand.members.filter((x) => !covered.has(x.no));
      if (!members.length) continue;
      const id = 'sg-' + shortHash(cand.key + '#' + decided.length);
      const prev = list.find((s) => s.id === id && s.status === 'open');
      const d = describe(cand, members);
      // Öğretmenin önceden düzenlediği soru taslağı yoksa güncel taslak
      keep.push({ id, key: cand.key, contentId: cand.c.id, qid: cand.q.id, group: members.map((x) => x.no),
        cause: cand.cause, ...d, status: 'open', createdAt: prev ? prev.createdAt : new Date().toISOString(), decidedAt: null });
      seenOpen.add(id);
    }
    db.suggestions = keep;
    if (JSON.stringify(keep) !== before) saveDb();
    return keep;
  }

  function view(s) {
    const c = h.content(s.contentId);
    const q = c && c.type === 'assignment' ? c.assignment.questions.find((x) => x.id === s.qid) : null;
    const confPct = s.confidencePct || (s.confidence === 'yüksek' ? 85 : s.confidence === 'orta' ? 55 : 28);
    return { id: s.id, contentId: s.contentId, contentTitle: c ? c.title : '', qid: s.qid, questionText: q ? q.text : '',
      group: s.group, groupNames: s.group.map(nameOf), cause: s.cause, causeLabel: CAUSE_LABEL[s.cause],
      confidence: s.confidence, confidencePct: confPct,
      hypotheses: s.hypotheses || null, studentEvidence: s.studentEvidence || null,
      evidence: s.evidence, uncertainty: s.uncertainty, source: s.source || 'template',
      action: {
        kind: s.action.kind, text: s.action.text, question: s.action.question || null, contentId: s.action.contentId || null,
        interventionType: s.action.interventionType || null, title: s.action.title || null, payload: s.action.payload || null,
      },
      status: s.status, createdAt: s.createdAt, decidedAt: s.decidedAt || null, decidedBy: s.decidedBy || null };
  }
  const sortSugg = (a, b) => CONF_RANK[b.confidence] - CONF_RANK[a.confidence] || b.group.length - a.group.length
    || String(a.contentId).localeCompare(String(b.contentId)) || String(a.qid).localeCompare(String(b.qid), 'en', { numeric: true });

  // Kontrol sorusu doğrulama (mc / tf / match / fill / order; açık uçlu otomatik puanlanamaz)
  function parseControl(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Kontrol sorusu geçersiz.' };
    const t = raw.type || 'mc';
    if (!['mc', 'tf', 'match', 'fill', 'order'].includes(t)) return { error: 'Kontrol sorusu otomatik puanlanabilir bir tür olmalı.' };
    const r = h.parseQuestion({ ...raw, type: t }, 0);
    if (r.error) return { error: r.error.replace(/^1\. soru/, 'Kontrol sorusu').replace(/^1\. sorunun/, 'Kontrol sorusunun').replace(/^1\. soruda/, 'Kontrol sorusunda') };
    return { q: { ...r.q, id: 'cq' } };
  }

  // ---------- Destek maddeleri ----------
  const items = () => arr(db, 'support');
  const ctlCid = (it) => 'ctl:' + it.id;
  function studentItem(it) {
    const o = { kind: it.kind, id: it.id, suggestionId: it.suggestionId || null, text: it.text, done: !!it.done, createdAt: it.createdAt };
    if (it.kind === 'note') {
      if (it.title) o.title = it.title;
      if (it.interventionType) o.interventionType = it.interventionType;
      if (it.payload) o.payload = it.payload;
      if (it.source) o.source = it.source;
      const pairedCtrl = items().find((x) => x.kind === 'control' && x.studentNo === it.studentNo && x.suggestionId === it.suggestionId && x.id !== it.id);
      o.hasPairedControl = !!(it.hasPairedControl || pairedCtrl);
    }
    if (it.kind === 'control') {
      const pairedNote = items().find((x) => x.kind === 'note' && x.studentNo === it.studentNo
        && ((it.pairedNoteId && x.id === it.pairedNoteId) || (it.suggestionId && x.suggestionId === it.suggestionId)));
      if (pairedNote && !pairedNote.done) o.lockedByNoteId = pairedNote.id;
      o.question = h.safeQuestion(ctlCid(it), it.question, it.studentNo);
      if (it.done) {
        o.result = it.controlResult;
        o.myAnswer = it.answerView === undefined ? null : it.answerView;
        o.answer = h.revealedQuestion(ctlCid(it), it.question, it.studentNo);
        o.answer = it.question.type === 'match' ? o.answer.answerMap : it.question.type === 'order' ? o.answer.correctOrder : o.answer.answer;
      }
    }
    return o;
  }
  function controlsOf(no) {
    return items().filter((it) => it.kind === 'control' && it.studentNo === no).map((it) => {
      const c = h.content(it.contentId);
      const q = c && c.type === 'assignment' ? c.assignment.questions.find((x) => x.id === it.qid) : null;
      return { id: it.id, suggestionId: it.suggestionId, contentId: it.contentId, contentTitle: c ? c.title : '', qid: it.qid,
        questionText: q ? q.text : '', firstResult: it.firstResult, controlResult: it.controlResult || null, answeredAt: it.answeredAt || null };
    });
  }

  // ---------- Ollama ----------
  const lastAdapt = new Map();
  function scrubNames(s) {
    let out = String(s);
    for (const st of db.students) {
      for (const w of [st.name, st.surname]) {
        if (!w) continue;
        out = out.replace(new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[^\\p{L}]|$)`, 'gu'), '$1öğrenci');
      }
      out = out.split(st.studentNo).join('');
    }
    return out;
  }
  async function resolveOllamaModel() {
    if (env.mods.reports?.checkOllama) {
      const st = await env.mods.reports.checkOllama();
      if (st.available && st.model) return st.model;
    }
    return process.env.OLLAMA_MODEL || 'qwen2.5:3b';
  }
  // opt: { numPredict, format: 'json', timeoutMs, temperature } (soru üretimi daha uzun çıktı ister)
  async function ollamaGenerate(prompt, opt = {}) {
    const model = opt.model || await resolveOllamaModel();
    return new Promise((resolve) => {
      const body = JSON.stringify({ model, prompt, stream: false, keep_alive: '30m', ...(opt.format ? { format: opt.format } : {}),
        options: { temperature: opt.temperature ?? 0.25, repeat_penalty: 1.15, num_predict: opt.numPredict || 220 } });
      let settled = false;
      const done = (v) => { if (!settled) { settled = true; clearTimeout(timer); resolve(v); } };
      const req = http.request({ host: OLLAMA.host, port: OLLAMA.port, path: '/api/generate', method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) } }, (res) => {
        const chunks = []; let size = 0;
        res.on('data', (c) => { size += c.length; if (size > 256 * 1024) { req.destroy(); done(null); } else chunks.push(c); });
        res.on('end', () => {
          if (res.statusCode !== 200) return done(null);
          try { const j = JSON.parse(Buffer.concat(chunks).toString('utf8')); const t = String(j.response || '').trim(); done(t ? { text: t.slice(0, opt.maxChars || 2000), model } : null); }
          catch { done(null); }
        });
        res.on('error', () => done(null));
      });
      const timer = setTimeout(() => { req.destroy(); done(null); }, opt.timeoutMs || OLLAMA.timeoutMs);
      req.on('error', () => done(null));
      req.end(body);
    });
  }

  // ---------- Yönlendirme ----------
  function handle(ctx, req, res, pathname) {
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    let m;

    if ((m = pathname.match(/^\/api\/student\/contents\/([\w-]{1,40})\/reasons$/))) {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const me = s.acc.studentNo;
      const c = h.content(m[1]);
      if (!c || !h.visibleTo(c, me) || c.type !== 'assignment') return no(404, 'not_found', 'Ödev bulunamadı.');
      const sub = h.subOf(c.id, me);
      if (!sub || !sub.submittedAt) return no(409, 'not_submitted', 'Önce ödevi teslim et.');
      const r = b.reasons;
      if (!r || typeof r !== 'object' || Array.isArray(r)) return no(400, 'bad_request', '"reasons" nesne olmalı.');
      const g = h.grade(c, sub);
      const next = { ...(sub.reasons || {}) };
      for (const [qid, code] of Object.entries(r)) {
        const pq = g.perQuestion.find((x) => x.qid === qid);
        if (!pq) return no(400, 'bad_request', 'Bilinmeyen soru.');
        if (code === null) { delete next[qid]; continue; }
        if (typeof code !== 'string' || !Object.hasOwn(REASONS, code)) return no(400, 'bad_request', 'Bilinmeyen neden.');
        if (!reasonAllowed(pq.result)) return no(400, 'bad_request', 'Neden yalnız yanlış, kısmen doğru ya da boş sorular için seçilebilir.');
        next[qid] = code;
      }
      sub.reasons = next;
      saveDb();
      return ok(200, { ok: true, reasons: next });
    }

    if (pathname === '/api/teacher/suggestions') {
      if (!roleGuard(env, ctx, res, 'teacher')) return true;
      if (method !== 'GET') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const st = query(req).get('status');
      if (st && !['open', 'approved', 'rejected', 'self'].includes(st)) return no(400, 'bad_request', 'Geçersiz durum.');
      return ok(200, refresh().filter((x) => !st || x.status === st).sort(sortSugg).map(view));
    }

    if ((m = pathname.match(/^\/api\/teacher\/suggestions\/([\w-]{1,40})(\/adapt)?$/))) {
      const s = roleGuard(env, ctx, res, 'teacher');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const sg = refresh().find((x) => x.id === m[1]);
      if (!sg) return no(404, 'not_found', 'Öneri bulunamadı.');

      if (m[2]) { // yapay zekâ ile uyarla
        const t = b.text === undefined || b.text === null || b.text === '' ? { value: sg.action.text } : text(b.text, MAX.adaptText);
        if (t.error) return no(400, 'bad_request', `Metin 1–${MAX.adaptText} karakter olmalı.`);
        const now = Date.now(), last = lastAdapt.get(s.acc.key) || 0;
        if (now - last < ADAPT_GAP_MS) {
          const w = Math.ceil((ADAPT_GAP_MS - (now - last)) / 1000);
          return no(429, 'too_many', `Biraz bekle. ${w} sn sonra tekrar dene.`, { retryAfter: w });
        }
        lastAdapt.set(s.acc.key, now);
        const c = h.content(sg.contentId);
        const q = c && c.assignment ? c.assignment.questions.find((x) => x.id === sg.qid) : null;
        // Prompt'a yalnız soru metni + neden + öğretmen metni girer; öğrenci adı/no ASLA girmez.
        const prompt = [
          'Sen bir ortaokul öğretmenine yardım eden asistansın. Aşağıdaki destek notunu 8. sınıf öğrencisi için',
          'daha kısa, sade ve sakin Türkçe ile yeniden yaz. En fazla 3 kısa cümle. Teşhis koyma, kesin yargı bildirme,',
          'öğrenciyi suçlama. Yalnız yeni metni yaz.',
          '', `Soru: ${scrubNames(q ? q.text : '')}`, `Olası neden: ${CAUSE_LABEL[sg.cause]}`, `Destek notu: ${scrubNames(t.value)}`,
        ].join('\n');
        ollamaGenerate(prompt).then((r) => {
          if (!r) return err(res, 503, 'ai_unavailable', 'Yerel yapay zekâ kapalı.');
          // Küçük modeller bazen talimatı geri yazar ("Soru: … Olası neden: … Destek notu: …"). Bu satırlar öğrenciye gitmesin.
          const text = String(r.text || '').split('\n')
            .filter((line) => !/^\s*(soru|olası neden|destek notu|sen bir|aşağıdaki)\b/i.test(line))
            .join('\n').replace(/^\s*(yeni metin|metin)\s*:\s*/i, '').trim();
          if (!text || text.length < 8) return err(res, 503, 'ai_unavailable', 'Öneri kullanılamadı. Hazır metni düzenleyip gönderebilirsiniz.');
          sendJson(res, 200, { ok: true, text, model: r.model });
        });
        return true;
      }

      if (sg.status !== 'open') return no(409, 'already_decided', 'Bu öneri için zaten karar verildi.');
      if (!['approve', 'reject', 'self'].includes(b.decision)) return no(400, 'bad_request', '"decision" approve, reject ya da self olmalı.');
      let created = 0;
      if (b.decision === 'approve') {
        const t = b.text === undefined || b.text === null ? { value: sg.action.text } : text(b.text, MAX.decisionText);
        if (t.error) return no(400, 'bad_request', `Metin 1–${MAX.decisionText} karakter olmalı.`);
        let cq = null;
        if (b.question !== undefined && b.question !== null) {
          if (sg.action.kind !== 'control_question') return no(400, 'bad_request', 'Bu öneride kontrol sorusu yok.');
          const p = parseControl(b.question);
          if (p.error) return no(400, 'bad_request', p.error);
          cq = p.q;
        } else if (sg.action.kind === 'control_question') {
          const p = parseControl(sg.action.question);
          if (p.error) return no(400, 'bad_request', p.error);
          cq = p.q;
        }
        const prevText = sg.action.text;
        sg.action = { ...sg.action, text: t.value, ...(cq ? { question: cq } : {}) };
        const src = ['template', 'ai', 'teacher'].includes(b.source) ? b.source : (t.value !== prevText ? 'teacher' : (sg.source || 'template'));
        sg.source = src;
        const now = new Date().toISOString();
        for (const no2 of sg.group) {
          const noteId = 'sp-' + crypto.randomBytes(5).toString('hex');
          items().push({
            id: noteId, suggestionId: sg.id, studentNo: no2, kind: 'note',
            title: sg.action.title || INTERVENTION_TITLE[sg.cause] || 'Sana özel destek',
            interventionType: sg.action.interventionType || null,
            payload: sg.action.payload || null,
            source: src,
            hasPairedControl: !!cq,
            text: t.value, contentId: sg.contentId, qid: sg.qid, done: false, createdAt: now,
          });
          created++;
          if (cq) {
            items().push({
              id: 'sp-' + crypto.randomBytes(5).toString('hex'), suggestionId: sg.id, pairedNoteId: noteId,
              studentNo: no2, kind: 'control',
              text: 'Kontrol sorusu (ipucusuz)', question: cq, contentId: sg.contentId, qid: sg.qid,
              firstResult: firstResult(sg.contentId, sg.qid, no2), controlResult: null, done: false, createdAt: now,
            });
            created++;
          }
        }
      }
      sg.status = { approve: 'approved', reject: 'rejected', self: 'self' }[b.decision];
      sg.decidedAt = new Date().toISOString();
      sg.decidedBy = teacherName(s);
      saveDb();
      return ok(200, { ok: true, suggestion: view(sg), created });
    }

    if (pathname === '/api/student/support' && method === 'GET') {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      return ok(200, items().filter((it) => it.studentNo === s.acc.studentNo)
        .sort((a, b2) => Number(a.done) - Number(b2.done) || b2.createdAt.localeCompare(a.createdAt)).map(studentItem));
    }

    if ((m = pathname.match(/^\/api\/student\/support\/([\w-]{1,40})\/answer$/))) {
      const s = roleGuard(env, ctx, res, 'student');
      if (!s) return true;
      if (method !== 'POST') return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
      const it = items().find((x) => x.id === m[1] && x.studentNo === s.acc.studentNo);
      if (!it) return no(404, 'not_found', 'Destek bulunamadı.');
      if (it.kind === 'note') {
        it.done = true; it.doneAt ||= new Date().toISOString(); saveDb();
        return ok(200, { ok: true, done: true });
      }
      if (it.done) return no(409, 'already_answered', 'Bu kontrol sorusunu zaten cevapladın.');
      const p = h.parseAnswer(ctlCid(it), it.question, it.studentNo, b.answer);
      if (p.error) return no(400, 'bad_request', p.error);
      const sc = h.scoreOne(it.question, p.value, null);
      it.answer = p.value; it.answerView = b.answer === undefined ? null : b.answer;
      it.controlResult = sc.result; it.done = true; it.answeredAt = new Date().toISOString();
      saveDb();
      const rv = h.revealedQuestion(ctlCid(it), it.question, it.studentNo);
      return ok(200, { ok: true, done: true, result: sc.result, answer: it.question.type === 'match' ? rv.answerMap : it.question.type === 'order' ? rv.correctOrder : rv.answer });
    }
    return false;
  }

  return {
    handle, refresh, view, controlsOf, computeBkt, studentHypotheses, studentFlowState, ollamaGenerate, scrubNames, CAUSE_LABEL,
    supportCount: (no) => items().filter((it) => it.studentNo === no && !it.done).length,
    openSupportFor: (no) => items().filter((it) => it.studentNo === no && !it.done)
      .sort((a, b2) => b2.createdAt.localeCompare(a.createdAt)),
    supportOf: (no) => items().filter((it) => it.studentNo === no)
      .map((it) => ({ id: it.id, kind: it.kind, title: it.title || null, interventionType: it.interventionType || null, text: it.text, done: !!it.done, createdAt: it.createdAt })),
    allControls: () => items().filter((it) => it.kind === 'control'),
  };
}

module.exports = { createSupport, CAUSE_LABEL };
