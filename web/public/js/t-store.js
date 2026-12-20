// Öğretmen paneli: ortak veri ve küçük yardımcılar.
import { api, authRedirect, esc, icon, connBanner, qType, tfText, matchRows, TYPE_LABEL } from './common.js';

let classCache = null;
let topicCache = null;

// API çağrısı + ortak hata yönetimi. 401/403 → giriş sayfası. Hata kutusu için {ok:false, msg}.
export async function get(path, opts) {
  const r = await api(path, opts);
  if (authRedirect(r)) return { ok: false, redirected: true, status: r.status, data: {} };
  if (r.status === 0) { connBanner(true); return { ok: false, status: 0, data: r.data, msg: 'Sunucuya ulaşılamadı. Bağlantıyı kontrol edip tekrar deneyin.' }; }
  connBanner(false);
  const ok = r.status >= 200 && r.status < 300;
  return { ok, status: r.status, data: r.data, msg: ok ? '' : (r.data?.message || 'Bir şeyler ters gitti. Tekrar deneyin.') };
}

export async function getClass(force) {
  if (!classCache || force) {
    const r = await get('/api/teacher/class');
    if (!r.ok) return r;
    classCache = Array.isArray(r.data) ? r.data : [];
  }
  return { ok: true, data: classCache };
}
export async function getTopics(force) {
  if (!topicCache || force) {
    const r = await get('/api/teacher/topics');
    if (!r.ok) return r;
    topicCache = Array.isArray(r.data) ? r.data : [];
  }
  return { ok: true, data: topicCache };
}
export function addTopic(t) { if (topicCache) topicCache.push(t); }
export function invalidateClass() { classCache = null; }

export function errorBox(msg, retryId = 'retry') {
  return `<div class="notice warn">${icon('alert')}<div class="notice-body"><strong>Yüklenemedi.</strong><span>${esc(msg)}</span>
    <span><button type="button" class="btn btn-quiet" data-retry id="${retryId}">Tekrar dene</button></span></div></div>`;
}

export const STATUS = {
  done: ['check', 'Bitti'],
  in_progress: ['clock', 'Yarım kaldı'],
  not_started: ['blank', 'Başlamadı'],
  video_watched: ['check', 'İzledi'],
  video_not_opened: ['blank', 'İzlemedi'],
};
export function statusTag(st) {
  const [ic, label] = STATUS[st] || ['info', st || 'Bilinmiyor'];
  return `<span class="st st-${esc(st)}">${icon(ic, 18)}<span>${esc(label)}</span></span>`;
}
export const pct = (v) => (v == null || !Number.isFinite(Number(v)) ? '—' : `${Math.round(Number(v))}`);

// Cevap gösterimi: index → "B) Kloroplast" (seçenekler varsa), null → "Boş"
export function answerText(idx, options) {
  if (idx == null) return 'Boş';
  if (typeof idx === 'string' && !/^\d+$/.test(idx)) return idx;
  const i = Number(idx);
  const L = 'ABCD'[i] || String(i + 1);
  return options?.[i] != null ? `${L}) ${options[i]}` : L;
}

/* ---------- soru türleri: öğretmen gösterimi (Sözleşme 3) ---------- */
export { TYPE_LABEL };
// Verdiği / doğru cevap hücresi (HTML). which: 'given' | 'answer'
export function answerCell(q, which) {
  const t = qType(q);
  const v = q[which];
  if (t === 'tf') return esc(typeof v === 'boolean' ? tfText(v) : answerText(v));
  if (t === 'fill') {
    if (which === 'given') return typeof v === 'string' && v.trim() ? esc(v) : 'Boş';
    const acc = Array.isArray(q.accepted) && q.accepted.length > 1 ? ` <span class="muted">(${esc(q.accepted.join(', '))})</span>` : '';
    return `${esc(v ?? '—')}${acc}`;
  }
  if (t === 'order') {
    const arr = Array.isArray(v) ? v : null;
    if (!arr || !arr.length) return 'Boş';
    return `<ol class="match-review compact">${arr.map((x, i) => `<li><span class="mr-left">${i + 1}.</span> <strong>${x != null ? esc(x) : 'Boş'}</strong>${which === 'given' && Array.isArray(q.answer) ? (x === q.answer[i] ? icon('check', 16, 'doğru') : icon('wrong', 16, 'yanlış')) : ''}</li>`).join('')}</ol>`;
  }
  if (t === 'match') {
    const rows = matchRows(q);
    if (!rows.length) return esc(answerText(null));
    return `<ul class="match-review compact">${rows.map((r) => (which === 'given'
      ? `<li><span class="mr-pair"><span class="mr-left">${esc(r.left)}:</span><strong>${r.givenRight != null ? esc(r.givenRight) : 'Boş'}</strong></span>${r.givenRight == null ? '' : r.ok ? icon('check', 18, 'doğru') : icon('wrong', 18, 'yanlış')}</li>`
      : `<li><span class="mr-pair"><span class="mr-left">${esc(r.left)}:</span><strong>${esc(r.correctRight ?? '—')}</strong></span></li>`)).join('')}</ul>`;
  }
  if (t === 'open') {
    if (which === 'given') return typeof v === 'string' && v.trim() ? `<span class="answer-text">${esc(v)}</span>` : 'Boş';
    const smp = q.sample || (typeof v === 'string' ? v : '');
    const kw = Array.isArray(q.keywords) && q.keywords.length ? `<br><span class="muted">Anahtar kelimeler:</span> ${esc(q.keywords.join(', '))}` : '';
    return `${smp ? `<span class="muted">Örnek:</span> ${esc(smp)}` : '<span class="muted">Örnek cevap yok</span>'}${kw}`;
  }
  return esc(answerText(v, q.options));
}

// Doğru / Kısmen / Yanlış + geri bildirim alanları (dialog ya da satır içi form içinde)
let gSeq = 0;
export function gradeFields(cur = {}) {
  const k = `g${++gSeq}`;
  const opt = (v, ic, label) => `<label class="choice"><input type="radio" name="${k}" value="${v}" ${cur.result === v ? 'checked' : ''}>${icon(ic, 20)}<span>${label}</span></label>`;
  const fb = cur.feedback || '';
  return `<fieldset class="target-set grade-set">
      <legend>Değerlendirme</legend>
      <div class="grade-opts">${opt('correct', 'check', 'Doğru')}${opt('partial', 'partial', 'Kısmen')}${opt('wrong', 'wrong', 'Yanlış')}</div>
    </fieldset>
    <div class="field">
      <label for="${k}-fb">Geri bildirim <span class="muted">(isteğe bağlı, öğrenci görür)</span></label>
      <textarea class="input textarea" id="${k}-fb" rows="3" maxlength="500" data-fb aria-describedby="${k}-c">${esc(fb)}</textarea>
      <span class="hint char-count" id="${k}-c" aria-live="polite">${fb.length} / 500</span>
    </div>`;
}
// sayaç: 400 ms gecikmeli, her tuşta okunmasın
export function bindCounter(root) {
  let tm;
  root.addEventListener('input', (e) => {
    if (!e.target.matches('textarea[data-fb]')) return;
    const c = e.target.parentElement.querySelector('.char-count');
    clearTimeout(tm);
    tm = setTimeout(() => { c.textContent = `${e.target.value.length} / ${e.target.maxLength}`; }, 400);
  });
}
export function readGrade(root) {
  const r = root.querySelector('.grade-set input:checked');
  return { result: r ? r.value : null, feedback: (root.querySelector('textarea[data-fb]')?.value || '').trim() };
}
export function postGrade(body) {
  return get('/api/teacher/grading', { method: 'POST', body });
}

/* ---------- Sözleşme 4: ek ikonlar, etiketler, yardımcılar ---------- */
import { icon as baseIcon } from './common.js';
const P4 = {
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v4M17 5h4"/>',
  speaker: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  spacing: '<path d="M4 6h16M4 12h16M4 18h11"/>',
  lineFocus: '<rect x="3" y="9.5" width="18" height="5" rx="1"/><path d="M5 5h14M5 19h10"/>',
  bigBtn: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M9 12h6"/>',
  pattern: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 11 11 3M3 19 19 3M11 21l10-10"/>',
  pause: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  simple: '<path d="M5 7h14M5 12h9M5 17h6"/>',
  inbox: '<path d="M3 13h5l1 3h6l1-3h5"/><path d="M5.5 5h13L21 13v6H3v-6z"/>',
  support: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
  megaphone: '<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M19 9a4 4 0 0 1 0 6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="1"/><path d="M6 14h12v7H6z"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M21 14v7h-7M17 21v-4"/>',
  live: '<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h4"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/>',
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h14V10"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4.5a1.5 1.5 0 0 1 3 0V11M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 4 15.5L3 12.8a1.5 1.5 0 0 1 2.6-1.4L8 14"/>',
  paper: '<path d="M6 2h12v20H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
};
export function ic(name, size = 20, label = '') {
  if (!P4[name]) return baseIcon(name, size, label);
  const a = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  return `<svg ${a} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P4[name]}</svg>`;
}

// Öğrencinin açık okuma ayarları (tercih, teşhis değil)
export const PREF = {
  text: ['text', 'Büyük yazı'], font: ['text', 'Standart yazı tipi'], lang: ['book', 'Dil köprüsü'], hc: ['contrast', 'Yüksek karşıtlık'], spacing: ['spacing', 'Geniş aralık'],
  calm: ['pause', 'Az hareket'], dark: ['moon', 'Koyu ekran'], lineFocus: ['lineFocus', 'Satır vurgusu'],
  bigButtons: ['bigBtn', 'Büyük düğmeler'], patterns: ['pattern', 'Desenli renk'], tts: ['speaker', 'Sesli okuma'],
  simple: ['simple', 'Sade anlatım'], audioDesc: ['speaker', 'Sesli betimleme'], captions: ['list', 'Altyazı'],
  transcript: ['book', 'Kalıcı metin'], stepByStep: ['pause', 'Adım adım'], visualAlerts: ['eye', 'Görsel bildirim'],
};
// full=true: ikon + yazı; false: yalnız ikon (sığmayan yerde), yazı ekran okuyucuya ve title'a
export function prefChips(keys, full = true) {
  const list = (Array.isArray(keys) ? keys : []).filter((k) => PREF[k]);
  if (!list.length) return '';
  return `<ul class="pref-chips${full ? '' : ' is-compact'}" aria-label="Açık okuma ayarları">${list.map((k) => {
    const [i, l] = PREF[k];
    return `<li title="${esc(l)}">${ic(i, 18)}<span class="${full ? '' : 'visually-hidden'}">${esc(l)}</span></li>`;
  }).join('')}</ul>`;
}

export const REASON = {
  confused: 'Kavramları karıştırdım', misread: 'Soruyu anlamadım', follow: 'Anlatımı / videoyu takip edemedim',
  slip: 'Yanlışlıkla bastım', unsure: 'Emin değildim / tahmin ettim', tech: 'Ses ya da görüntü sorunu vardı',
  reading: 'Okumakta zorlandım', time: 'Vaktim yetmedi',
};
export const RES_LABEL = { correct: 'Doğru', partial: 'Kısmen', wrong: 'Yanlış', blank: 'Boş', pending: 'Değerlendirme bekliyor' };

// Liste kutusu: içerik + odak
export function backLink(href, label) {
  return `<p class="no-print"><a class="back-link" href="${href}">${baseIcon('arrowLeft')}${esc(label)}</a></p>`;
}

// Panoya kopyala (eski tarayıcıda seçili bırak)
export async function copyText(text, ta) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* yedek */ }
  if (ta) { ta.focus(); ta.select(); try { return document.execCommand('copy'); } catch { return false; } }
  return false;
}

// Sekme rozetleri (ogretmen.js her yoklamada günceller)
export function setBadge(id, n) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = String(n || 0);
  el.classList.toggle('zero', !n);
}

// Karakter sayacı: <textarea data-count> + yanındaki .char-count
export function bindCounts(root) {
  let tm;
  root.addEventListener('input', (e) => {
    const t = e.target;
    if (!t.matches?.('[data-count]')) return;
    const c = t.closest('.field')?.querySelector('.char-count');
    if (!c) return;
    clearTimeout(tm);
    tm = setTimeout(() => { c.textContent = `${t.value.length} / ${t.maxLength}`; }, 400);
  });
}

// Lesson replies are observations, kept apart from assignment grades.
export function lessonHistory(response,no) {
  if(!response.ok) return '<p role="status">Canlı ders sonuçları yüklenemedi.</p>';
  const items=response.data.map(lesson=>{
    const rows=lesson.answers.filter(a=>!no || a.student===no);
    if(no && !rows.length) return '';
    const when=lesson.startedAt ? ' · '+new Date(lesson.startedAt).toLocaleString('tr-TR',{dateStyle:'short',timeStyle:'short'}) : '';
    return `<section><h4>${esc(lesson.subject+when)}</h4>
      ${rows.length ? '<ul>'+rows.map(a=>`<li>${no?'':'<strong>'+esc(a.name)+'</strong> · '}${a.stage+1}. soru · ${esc(a.value)} · ${esc(a.result)}${a.hint?' · İpucu açıldı':''}</li>`).join('')+'</ul>' : '<p>Henüz yanıt yok.</p>'}</section>`;
  }).join('');
  return items ? `<details class="lesson-history"><summary>Canlı ders sonuçları</summary>${items}</details>` : '';
}
