// 2026–2027 MEB öğretim programları (1–8. sınıf) ve 1.795 soruluk örnek soru bankası modülü.
// Tüm veriler data/mufredat/ altında yerel ve çevrimdışıdır.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { responder, roleGuard, query } = require('./c4util');

const DATA_DIR = path.join(__dirname, '..', 'data', 'mufredat');
const PROG_FILE = path.join(DATA_DIR, 'programlar-2026.json');
const BANK_FILE = path.join(DATA_DIR, 'soru-bankasi.json');

let cachedProg = null;
let cachedBank = null;
let cachedById = null;

function loadPrograms() {
  if (!cachedProg) cachedProg = JSON.parse(fs.readFileSync(PROG_FILE, 'utf8'));
  return cachedProg;
}
function loadBank() {
  if (!cachedBank) {
    cachedBank = JSON.parse(fs.readFileSync(BANK_FILE, 'utf8'));
    cachedById = new Map();
    for (const s of cachedBank.setler) {
      for (const q of s.sorular) cachedById.set(q.id, { set: s, q });
    }
  }
  return cachedBank;
}

const TIP_TO_TYPE = {
  coktan_secmeli: 'mc',
  dogru_yanlis: 'tf',
  eslestirme: 'match',
  bosluk_doldurma: 'fill',
  siralama: 'order',
  kisa_cevap: 'open',
};

// Soru bankasındaki soruyu Eşit Sınıf ödev soru biçimine dönüştürür
function bankQuestionToLocal(bq, idx = 0) {
  const type = TIP_TO_TYPE[bq.tip] || 'open';
  const muf = bq.mufredat || {};
  const curriculum = {};
  if (muf.kod || muf.tema_kodu) curriculum.code = muf.kod || muf.tema_kodu;
  if (muf.tema_veya_unite) curriculum.theme = muf.tema_veya_unite;
  if (muf.ogrenme_ciktisi) curriculum.outcome = muf.ogrenme_ciktisi;

  const out = {
    id: 'q' + (idx + 1),
    bankId: bq.id,
    type,
    text: String(bq.soru || '').trim(),
  };
  if (bq.zorluk) out.difficulty = bq.zorluk;
  if (bq.aciklama) out.explanation = String(bq.aciklama).trim().slice(0, 600);
  if (Object.keys(curriculum).length) out.curriculum = curriculum;

  if (type === 'mc') {
    out.options = (bq.secenekler || []).slice(0, 4).map((x) => String(x).trim());
    out.answer = Number.isInteger(bq.dogru_secenek_indeksi) ? bq.dogru_secenek_indeksi : 0;
  } else if (type === 'tf') {
    out.answer = !!bq.dogru_cevap;
  } else if (type === 'match') {
    out.pairs = (bq.ciftler || []).slice(0, 6).map((c) => ({ left: String(c.sol).trim(), right: String(c.sag).trim() }));
  } else if (type === 'fill') {
    const acc = Array.isArray(bq.kabul_edilen_cevaplar) && bq.kabul_edilen_cevaplar.length
      ? bq.kabul_edilen_cevaplar.map((x) => String(x).trim()).filter(Boolean)
      : [String(bq.dogru_cevap || '').trim()].filter(Boolean);
    out.answer = String(bq.dogru_cevap || acc[0] || '').trim();
    out.accepted = acc;
  } else if (type === 'order') {
    out.items = (bq.dogru_sira || []).slice(0, 8).map((x) => String(x).trim());
  } else {
    out.maxLen = 600;
    if (bq.ornek_cevap) out.sample = String(bq.ornek_cevap).trim();
    if (Array.isArray(bq.anahtar_kelimeler) && bq.anahtar_kelimeler.length) {
      out.keywords = bq.anahtar_kelimeler.map((x) => String(x).trim()).filter(Boolean);
    }
  }
  return out;
}

const DEFAULT_PROFILE = {
  kademe: 'ortaokul',
  sinif: '8',
  ders: 'Fen Bilimleri',
  secmeli: false,
  programAd: 'FEN BİLİMLERİ',
  programTur: 'TYMM öncesi (eski) program',
  haftalikSaat: '4',
};

function createCurriculum(env) {
  const { db, saveDb, err, sendJson, h } = env;

  function getProfile() {
    if (!db.classProfile || typeof db.classProfile !== 'object') db.classProfile = { ...DEFAULT_PROFILE };
    return db.classProfile;
  }

  function buildMetaIndex() {
    const bank = loadBank();
    const map = new Map();
    for (const s of bank.setler) {
      const key = `${s.kademe}|${s.sinif}|${s.ders}|${s.secmeli ? 1 : 0}`;
      if (!map.has(key)) {
        map.set(key, {
          kademe: s.kademe,
          sinif: String(s.sinif),
          ders: s.ders,
          secmeli: !!s.secmeli,
          programAd: s.program?.ad || '',
          programTur: s.program?.tur || '',
          haftalikSaat: s.haftalik_ders_saati ?? null,
          setCount: 0,
          questionCount: 0,
          moduller: [],
          diller: [],
        });
      }
      const rec = map.get(key);
      rec.setCount++;
      rec.questionCount += s.sorular.length;
      if (s.modul && !rec.moduller.includes(s.modul)) rec.moduller.push(s.modul);
      if (s.dil && !rec.diller.includes(s.dil)) rec.diller.push(s.dil);
    }
    return [...map.values()].sort((a, b) =>
      Number(a.sinif) - Number(b.sinif)
      || Number(a.secmeli) - Number(b.secmeli)
      || a.ders.localeCompare(b.ders, 'tr'));
  }

  function findProgram(kademe, sinif, ders, secmeli) {
    const prog = loadPrograms();
    const block = prog[kademe];
    if (!block) return null;
    const norm = (x) => String(x || '').trim().toLocaleLowerCase('tr').replace(/[“”"]/g, '');
    if (!secmeli) {
      const hit = (block.dersler || []).find((d) => String(d.sinif) === String(sinif) && norm(d.ders) === norm(ders));
      if (hit) return hit;
    }
    const secHit = (block.secmeliler || []).find((d) => norm(d.ders) === norm(ders) || norm(d.ders).includes(norm(ders)));
    if (secHit) return secHit;
    return (block.dersler || []).find((d) => String(d.sinif) === String(sinif) && norm(d.ders).includes(norm(ders))) || null;
  }

  function handle(ctx, req, res, pathname) {
    if (!pathname.startsWith('/api/teacher/curriculum')) return false;
    const { method } = req;
    const b = ctx.body || {};
    const { ok, no } = responder(err, sendJson, res);
    if (!roleGuard(env, ctx, res, 'teacher')) return true;

    if (pathname === '/api/teacher/curriculum/meta' && method === 'GET') {
      const prog = loadPrograms();
      const bank = loadBank();
      return ok(200, {
        surum: prog.surum,
        kaynak: prog.kaynak,
        kullanim: prog.kullanim,
        setSayisi: bank.set_sayisi,
        soruSayisi: bank.soru_sayisi,
        profile: getProfile(),
        cizelge: { ilkokul: prog.ilkokul.cizelge, ortaokul: prog.ortaokul.cizelge },
        index: buildMetaIndex(),
      });
    }

    if (pathname === '/api/teacher/curriculum/profile') {
      if (method === 'GET') return ok(200, getProfile());
      if (method === 'PUT') {
        const kademe = b.kademe === 'ilkokul' ? 'ilkokul' : b.kademe === 'ortaokul' ? 'ortaokul' : null;
        const sinif = String(b.sinif || '').trim();
        const ders = String(b.ders || '').trim();
        if (!kademe || !/^[1-8]$/.test(sinif) || !ders || ders.length > 100) {
          return no(400, 'bad_request', 'Geçerli bir kademe, sınıf (1–8) ve ders seçin.');
        }
        const secmeli = !!b.secmeli;
        const bank = loadBank();
        const set = bank.setler.find((s) => s.kademe === kademe && String(s.sinif) === sinif && s.ders === ders && !!s.secmeli === secmeli);
        const prog = findProgram(kademe, sinif, ders, secmeli);
        db.classProfile = {
          kademe,
          sinif,
          ders,
          secmeli,
          modul: b.modul ? String(b.modul).slice(0, 80) : null,
          dil: b.dil ? String(b.dil).slice(0, 60) : null,
          programAd: set?.program?.ad || prog?.programAd || ders,
          programTur: set?.program?.tur || prog?.programTur || 'Resmî program',
          haftalikSaat: set?.haftalik_ders_saati ?? prog?.haftalikSaat ?? null,
        };
        saveDb();
        return ok(200, db.classProfile);
      }
      return no(405, 'method_not_allowed', 'Bu yöntem desteklenmiyor.');
    }

    if (pathname === '/api/teacher/curriculum/program' && method === 'GET') {
      const q = query(req);
      const prof = getProfile();
      const kademe = q.get('kademe') || prof.kademe;
      const sinif = q.get('sinif') || prof.sinif;
      const ders = q.get('ders') || prof.ders;
      const secmeli = q.get('secmeli') === '1' || q.get('secmeli') === 'true';
      const p = findProgram(kademe, sinif, ders, secmeli);
      if (!p) {
        return ok(200, { kademe, sinif, ders, secmeli, programAd: ders, programTur: '', haftalikSaat: null, temalar: [] });
      }
      return ok(200, { kademe, sinif, ders, secmeli, ...p });
    }

    if (pathname === '/api/teacher/curriculum/bank' && method === 'GET') {
      const q = query(req);
      const bank = loadBank();
      const kademe = q.get('kademe') || '';
      const sinif = q.get('sinif') || '';
      const ders = q.get('ders') || '';
      const secmeliParam = q.get('secmeli');
      const modul = q.get('modul') || '';
      const dil = q.get('dil') || '';
      const tip = q.get('tip') || '';
      const zorluk = q.get('zorluk') || '';
      const search = (q.get('q') || '').trim().toLocaleLowerCase('tr');

      const matchingSets = bank.setler.filter((s) => {
        if (kademe && s.kademe !== kademe) return false;
        if (sinif && String(s.sinif) !== sinif) return false;
        if (ders && s.ders !== ders) return false;
        if (secmeliParam === '1' || secmeliParam === 'true') { if (!s.secmeli) return false; }
        else if (secmeliParam === '0' || secmeliParam === 'false') { if (s.secmeli) return false; }
        if (modul && s.modul !== modul) return false;
        if (dil && s.dil !== dil) return false;
        return true;
      });

      const items = [];
      for (const s of matchingSets) {
        for (const bq of s.sorular) {
          const local = bankQuestionToLocal(bq);
          if (tip && local.type !== tip && bq.tip !== tip) continue;
          if (zorluk && local.difficulty !== zorluk) continue;
          if (search) {
            const hay = `${local.text} ${local.curriculum?.code || ''} ${local.curriculum?.theme || ''} ${local.curriculum?.outcome || ''} ${s.ders}`.toLocaleLowerCase('tr');
            if (!hay.includes(search)) continue;
          }
          items.push({
            ...local,
            bankTip: bq.tip,
            kademe: s.kademe,
            sinif: String(s.sinif),
            ders: s.ders,
            secmeli: !!s.secmeli,
            modul: s.modul || null,
            dil: s.dil || null,
            programTur: s.program?.tur || '',
          });
          if (items.length >= 250) break;
        }
        if (items.length >= 250) break;
      }

      const moduller = [...new Set(matchingSets.map((s) => s.modul).filter(Boolean))];
      const diller = [...new Set(matchingSets.map((s) => s.dil).filter(Boolean))];
      return ok(200, { total: items.length, setCount: matchingSets.length, moduller, diller, questions: items });
    }

    if (pathname === '/api/teacher/curriculum/import' && method === 'POST') {
      loadBank();
      const ids = Array.isArray(b.questionIds) ? b.questionIds.map(String) : [];
      if (!ids.length || ids.length > h.LIMITS.questions) {
        return no(400, 'bad_request', `1–${h.LIMITS.questions} soru seçin.`);
      }
      const rawQuestions = [];
      let firstSet = null;
      for (let i = 0; i < ids.length; i++) {
        const hit = cachedById.get(ids[i]);
        if (!hit) return no(404, 'not_found', `Soru bankasında bulunamadı: ${ids[i]}`);
        firstSet ||= hit.set;
        rawQuestions.push(bankQuestionToLocal(hit.q, i));
      }

      const title = typeof b.title === 'string' && b.title.trim()
        ? b.title.trim().slice(0, h.LIMITS.title)
        : `${firstSet.sinif}. Sınıf ${firstSet.ders} — Örnek Çalışma`;

      // Konu eşleştir ya da oluştur
      let topic = b.topicId ? db.topics.find((t) => t.id === b.topicId) : null;
      if (!topic) {
        const wantTopic = (typeof b.topicTitle === 'string' && b.topicTitle.trim())
          ? b.topicTitle.trim().slice(0, h.LIMITS.topic)
          : `${firstSet.sinif}. Sınıf ${firstSet.ders}${rawQuestions[0]?.curriculum?.theme ? ` · ${rawQuestions[0].curriculum.theme}` : ''}`.slice(0, h.LIMITS.topic);
        topic = db.topics.find((t) => t.title.toLocaleLowerCase('tr') === wantTopic.toLocaleLowerCase('tr'));
        if (!topic) {
          topic = {
            id: h.newId('t-'),
            title: wantTopic,
            kademe: firstSet.kademe,
            sinif: String(firstSet.sinif),
            ders: firstSet.ders,
          };
          db.topics.push(topic);
        }
      }

      // Tüm soruları standart doğrulamadan geçir
      const questions = [];
      for (let i = 0; i < rawQuestions.length; i++) {
        const parsed = h.parseQuestion(rawQuestions[i], i);
        if (parsed.error) return no(400, 'bad_request', parsed.error);
        questions.push(parsed.q);
      }

      const content = {
        id: h.newId('c-'),
        topicId: topic.id,
        type: 'assignment',
        title,
        status: 'draft', // Kural: öğretmen göndermeden öğrenciye gitmez
        createdAt: h.nowIso(),
        dueAt: null,
        targets: 'all',
        curriculum: {
          kademe: firstSet.kademe,
          sinif: String(firstSet.sinif),
          ders: firstSet.ders,
          programTur: firstSet.program?.tur || '',
        },
        assignment: { questions },
      };
      db.contents.push(content);
      saveDb();
      return ok(201, { ok: true, content, topic });
    }

    return no(404, 'not_found', 'Müfredat ucu bulunamadı.');
  }

  return { handle, getProfile, loadBank, loadPrograms, bankQuestionToLocal };
}

module.exports = { createCurriculum, bankQuestionToLocal, DEFAULT_PROFILE };
