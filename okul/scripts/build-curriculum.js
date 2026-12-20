// 2026–2027 MEB öğretim programları (.md) + soru bankası (.json) dosyalarını
// Eşit Sınıf içinde çevrimdışı kullanıma hazır yapılandırılmış JSON'a dönüştürür.
// Kullanım: node scripts/build-curriculum.js [kaynak_klasor]
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const SRC = process.argv[2] || '/home/user/İndirilenler';
const OUT_DIR = path.join(__dirname, '..', 'data', 'mufredat');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 1) Birleşik soru bankasını kopyala ve doğrula (ilkokul + ortaokul = 235 set, 1795 soru)
const bankSrc = path.join(SRC, 'soru-bankasi.json');
const bank = JSON.parse(fs.readFileSync(bankSrc, 'utf8'));
fs.writeFileSync(path.join(OUT_DIR, 'soru-bankasi.json'), JSON.stringify(bank));

// 2) Markdown öğretim programlarını ayrıştır
function parseTable(lines, startIdx) {
  const rows = [];
  let i = startIdx;
  while (i < lines.length && lines[i].trim().startsWith('|')) {
    const cells = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    rows.push(cells);
    i++;
  }
  if (rows.length < 2) return { header: [], rows: [], endIdx: i };
  const header = rows[0];
  const body = rows.slice(2); // ayraç satırını atla
  return { header, rows: body, endIdx: i };
}

function parseProgramLink(line) {
  // - **Uygulanan program:** [AD](URL) — *tur*
  const m = line.match(/\[([^\]]+)\]\(([^)]+)\)/);
  const name = m ? m[1].replace(/\\(\[|\])/g, '$1').trim() : line.replace(/^-\s*\*\*[^*]+\*\*\s*/, '').trim();
  const url = m ? m[2].trim() : null;
  const tur = /TYMM öncesi|önceki|Eski/i.test(line)
    ? 'Eski program'
    : /TYMM|Türkiye Yüzyılı Maarif/i.test(line)
      ? 'TYMM'
      : 'Resmî program';
  return { name, url, tur };
}

function parseSectionBody(lines) {
  const rec = { programAd: '', programUrl: null, programTur: '', haftalikSaat: null, temalar: [], kazanımlar: [] };
  let curTema = null;
  let i = 0;
  while (i < lines.length) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) { i++; continue; }

    if (line.startsWith('- **Uygulanan program:**') || line.startsWith('- **Program:**')) {
      const p = parseProgramLink(line);
      rec.programAd = p.name; rec.programUrl = p.url; rec.programTur = p.tur;
      i++; continue;
    }
    if (line.startsWith('- **Haftalık ders saati:**')) {
      const m = line.match(/(\d+(?:\s*veya\s*\d+)?)/);
      rec.haftalikSaat = m ? m[1] : line.replace(/^- \*\*Haftalık ders saati:\*\*\s*/, '').trim();
      i++; continue;
    }
    // Tema/süre tablosu (TYMM dersleri)
    if (line.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|---')) {
      const tbl = parseTable(lines, i);
      const h0 = (tbl.header[0] || '').toLocaleLowerCase('tr');
      if (h0.includes('tema') || h0.includes('bölüm') || h0.includes('ünite') || h0.includes('öğrenme alanı') || h0.includes('modül')) {
        for (const r of tbl.rows) {
          const title = (r[0] || '').replace(/\*\*/g, '').trim();
          if (!title || /^TOPLAM$/i.test(title)) continue;
          const cikti = Number(r[1]) || null;
          const sure = Number(r[2]) || null;
          if (!rec.temalar.some((t) => t.baslik === title)) {
            rec.temalar.push({ baslik: title, ciktiSayisi: cikti, sureSaat: sure, kazanimlar: [] });
          }
        }
      }
      i = tbl.endIdx;
      continue;
    }
    // Kalın tema / ünite başlığı (**1. TEMA ...** veya **Ünite 1: ...**)
    const boldM = line.match(/^\*\*([^*]+)\*\*\s*(?:\(([^)]+)\))?$/);
    if (boldM && !/^Öğrenme çıktıları|^Kazanımlar|^Not:|^Dayanak:/i.test(boldM[1])) {
      const title = boldM[1].trim();
      const existing = rec.temalar.find((t) => t.baslik.toLocaleLowerCase('tr') === title.toLocaleLowerCase('tr'));
      if (existing) curTema = existing;
      else {
        const sureM = (boldM[2] || '').match(/(\d+)\s*ders saati/i);
        curTema = { baslik: title, ciktiSayisi: null, sureSaat: sureM ? Number(sureM[1]) : null, kazanimlar: [] };
        rec.temalar.push(curTema);
      }
      i++; continue;
    }
    // Öğrenme çıktısı / kazanım maddesi: - `KOD` Metin
    const codeM = line.match(/^-\s+`([^`]+)`\s+(.+)$/);
    if (codeM) {
      const item = { kod: codeM[1].trim(), metin: codeM[2].trim() };
      if (curTema) curTema.kazanimlar.push(item);
      else rec.kazanımlar.push(item);
      i++; continue;
    }
    i++;
  }
  if (rec.kazanımlar.length && !rec.temalar.length) {
    rec.temalar.push({ baslik: 'Genel öğrenme çıktıları', ciktiSayisi: rec.kazanımlar.length, sureSaat: null, kazanimlar: rec.kazanımlar });
  } else if (rec.kazanımlar.length && rec.temalar.length) {
    rec.temalar.push({ baslik: 'Tüm temalarda ortak öğrenme çıktıları', ciktiSayisi: rec.kazanımlar.length, sureSaat: null, kazanimlar: rec.kazanımlar });
  }
  delete rec.kazanımlar;
  return rec;
}

function parseCurriculumMd(filePath, kademe) {
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  let cizelge = null;
  let programMatrisi = null;
  let secmeliCizelge = null;
  const dersler = [];
  const secmeliler = [];

  // Bölüm 1.2, 2 ve 4 tablolarını çek
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (l.startsWith('### 1.2.')) {
      for (let j = i + 1; j < Math.min(i + 15, lines.length); j++) {
        if (lines[j].trim().startsWith('|')) {
          const t = parseTable(lines, j);
          programMatrisi = { header: t.header, rows: t.rows.map((r) => r.map((c) => c.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1'))) };
          break;
        }
      }
    } else if (l.startsWith('## 2.')) {
      for (let j = i + 1; j < Math.min(i + 15, lines.length); j++) {
        if (lines[j].trim().startsWith('|')) {
          const t = parseTable(lines, j);
          cizelge = { header: t.header, rows: t.rows.map((r) => r.map((c) => c.replace(/\*\*/g, ''))) };
          break;
        }
      }
    } else if (l.startsWith('## 4.')) {
      for (let j = i + 1; j < Math.min(i + 20, lines.length); j++) {
        if (lines[j].trim().startsWith('|')) {
          const t = parseTable(lines, j);
          secmeliCizelge = { header: t.header, rows: t.rows };
          break;
        }
      }
    }
  }

  // Bölüm 3: zorunlu dersler (#### Ders — N. sınıf)
  const sec3Start = lines.findIndex((l) => /^## 3\./.test(l));
  const sec4Start = lines.findIndex((l) => /^## 4\./.test(l));
  const sec5Start = lines.findIndex((l) => /^## 5\./.test(l));

  if (sec3Start >= 0) {
    const end = sec4Start >= 0 ? sec4Start : lines.length;
    const h4Idxs = [];
    for (let i = sec3Start; i < end; i++) if (/^#### /.test(lines[i])) h4Idxs.push(i);
    for (let k = 0; k < h4Idxs.length; k++) {
      const start = h4Idxs[k];
      const stop = k + 1 < h4Idxs.length ? h4Idxs[k + 1] : end;
      const heading = lines[start].replace(/^####\s+/, '').trim();
      const m = heading.match(/^(.+?)\s+[—–-]\s+(\d+)\.\s*sınıf$/i);
      if (!m) continue;
      const ders = m[1].trim();
      const sinif = m[2].trim();
      const body = parseSectionBody(lines.slice(start + 1, stop));
      dersler.push({ kademe, sinif, ders, secmeli: false, ...body });
    }
  }

  // Bölüm 4: seçmeli dersler (### 4.x. Ders adı)
  if (sec4Start >= 0) {
    const end = sec5Start >= 0 ? sec5Start : lines.length;
    const h3Idxs = [];
    for (let i = sec4Start; i < end; i++) if (/^### 4\./.test(lines[i])) h3Idxs.push(i);
    for (let k = 0; k < h3Idxs.length; k++) {
      const start = h3Idxs[k];
      const stop = k + 1 < h3Idxs.length ? h3Idxs[k + 1] : end;
      const ders = lines[start].replace(/^###\s+4\.\d+\.\s*/, '').trim();
      const body = parseSectionBody(lines.slice(start + 1, stop));
      secmeliler.push({ kademe, ders, secmeli: true, ...body });
    }
  }

  return { kademe, cizelge, programMatrisi, secmeliCizelge, dersler, secmeliler };
}

const ilkokul = parseCurriculumMd(path.join(SRC, 'ilkokul-ogretim-programlari-2026.md'), 'ilkokul');
const ortaokul = parseCurriculumMd(path.join(SRC, 'ortaokul-ogretim-programlari-2026.md'), 'ortaokul');

const out = {
  surum: bank.surum || '2026-2027.1',
  kaynak: 'MEB 2026–2027 Öğretim Programları (TYMM ve yürürlükteki programlar) + Örnek Soru Bankası',
  kullanim: bank.kullanim,
  ilkokul,
  ortaokul,
};

fs.writeFileSync(path.join(OUT_DIR, 'programlar-2026.json'), JSON.stringify(out));

const totOutcomes = (list) => list.reduce((a, d) => a + d.temalar.reduce((b, t) => b + t.kazanimlar.length, 0), 0);
console.log('Üretildi:', OUT_DIR);
console.log(`  İlkokul zorunlu ders/sınıf: ${ilkokul.dersler.length} (kazanım: ${totOutcomes(ilkokul.dersler)})`);
console.log(`  Ortaokul zorunlu ders/sınıf: ${ortaokul.dersler.length} (kazanım: ${totOutcomes(ortaokul.dersler)})`);
console.log(`  Ortaokul seçmeli ders: ${ortaokul.secmeliler.length} (kazanım: ${totOutcomes(ortaokul.secmeliler)})`);
console.log(`  Soru bankası: ${bank.set_sayisi} set, ${bank.soru_sayisi} soru`);
