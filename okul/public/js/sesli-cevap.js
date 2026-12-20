// Sesle cevap ver: öğrenci soruyu dinledikten sonra cevabını söyler.
// Tarayıcının konuşma tanıması kullanılır (Chrome/Edge). Desteklemeyen tarayıcıda düğme hiç çıkmaz.
// Söylenebilenler: "B", "B şıkkı", "ikinci", şıkkın kendisi; "doğru"/"yanlış"; boşluk ve kısa cevap için kelimeler;
// "kontrol et" (cevabı kontrol eder), "ipucu" (ipucu açar), "tekrar oku" (soruyu yeniden okur).
import { tts, icon, LETTERS } from './common.js';

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const voiceSupported = !!SR && window.isSecureContext;

export function voiceBtn(type) {
  if (!voiceSupported || !['mc', 'tf', 'fill', 'open'].includes(type)) return '';
  return `<button type="button" class="btn btn-secondary voice-btn" data-voice-answer aria-pressed="false">${icon('mic', 20)}<span>Sesle cevap ver</span></button>
    <p class="voice-heard" data-voice-heard aria-live="polite"></p>`;
}

const norm = (s) => String(s || '').toLocaleLowerCase('tr').replace(/[.,;:!?'’"()]/g, ' ').replace(/\s+/g, ' ').trim();
const ORD = [['birinci', 'ilk', 'bir', '1'], ['ikinci', 'iki', '2'], ['üçüncü', 'üç', '3'], ['dördüncü', 'dört', 'son', '4']];
const SPOKEN = { a: 0, be: 1, b: 1, ce: 2, c: 2, de: 3, d: 3 };

// Konuşmadan şık sırasını bul; bulamazsa null.
function pickOption(said, options) {
  const w = said.split(' ');
  const hasSik = /şık|seçenek|cevap/.test(said);
  for (const x of w) {
    const letter = x.replace(/şıkkı?|şık$/, '');
    if (letter in SPOKEN && (hasSik || w.length <= 3) && SPOKEN[letter] < options.length) return SPOKEN[letter];
  }
  for (let i = 0; i < Math.min(ORD.length, options.length); i++) {
    if (ORD[i].some((o) => w.includes(o)) && (hasSik || w.length <= 3)) return i;
  }
  // şıkkın kendisini söylediyse: kelime örtüşmesi
  let best = null; let bestScore = 0;
  options.forEach((o, i) => {
    const ow = norm(o).split(' ').filter((t) => t.length > 2);
    if (!ow.length) return;
    const hit = ow.filter((t) => said.includes(t.slice(0, Math.max(3, t.length - 2)))).length / ow.length;
    if (hit > bestScore) { bestScore = hit; best = i; }
  });
  return bestScore >= 0.5 ? best : null;
}

function say(text) { tts.stop?.(); tts.speak(text); }

export function wireVoiceAnswer(root) {
  if (!voiceSupported || root.dataset.voiceWired) return;
  root.dataset.voiceWired = '1';
  let rec = null;
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-voice-answer]');
    if (!b) return;
    const card = b.closest('[data-pr-card], fieldset[data-qid]');
    if (!card) return;
    if (rec) { rec.abort(); return; }
    tts.stop?.();
    const heard = card.querySelector('[data-voice-heard]');
    rec = new SR();
    rec.lang = ({ar:'ar-SA',fr:'fr-FR',de:'de-DE',en:'en-US'})[document.documentElement.lang]||'tr-TR'; rec.interimResults = false; rec.maxAlternatives = 3;
    b.setAttribute('aria-pressed', 'true'); b.classList.add('is-listening');
    b.querySelector('span').textContent = 'Dinliyorum… cevabını söyle';
    const reset = () => { rec = null; b.setAttribute('aria-pressed', 'false'); b.classList.remove('is-listening'); b.querySelector('span').textContent = 'Sesle cevap ver'; };
    rec.onresult = (ev) => {
      const alts = [...ev.results[0]].map((a) => norm(a.transcript));
      handle(card, alts, heard);
    };
    rec.onerror = (ev) => {
      const msg = ev.error === 'not-allowed' || ev.error === 'service-not-allowed' ? 'Mikrofon izni verilmedi. Tarayıcının adres çubuğundan mikrofona izin ver.'
        : ev.error === 'network' ? 'Sesle cevap için internet bağlantısı gerekiyor.'
          : ev.error === 'no-speech' ? 'Ses duyamadım. Düğmeye basıp tekrar söyle.'
            : ev.error === 'aborted' ? '' : 'Sesini anlayamadım. Tekrar dene.';
      if (msg) { heard.textContent = msg; say(msg); }
    };
    rec.onend = reset;
    try { rec.start(); } catch { reset(); }
  });

  function handle(card, alts, heard) {
    const said = alts[0] || '';
    const isAsg = card.hasAttribute('data-qid');
    const t = card.dataset.prType || card.dataset.type;
    card.dataset.voice = '1';
    const any = (re) => alts.some((a) => re.test(a));
    if (!isAsg && any(/kontrol/)) { heard.textContent = `Duyduğum: “${said}”`; card.querySelector('[data-pr-check]')?.click(); return; }
    if (!isAsg && any(/ipucu/)) { heard.textContent = `Duyduğum: “${said}”`; card.querySelector('[data-pr-hint]')?.click(); return; }
    if (any(/tekrar oku|yeniden oku|soruyu oku/)) { card.querySelector('[data-say]')?.click(); return; }
    let done = '';
    if (t === 'mc' || t === 'tf') {
      if (isAsg && any(/boş bırak|bos birak|pas|geç/)) {
        const bl = card.querySelector('.q-blank input[type=radio]');
        if (bl) { bl.checked = true; bl.dispatchEvent(new Event('change', { bubbles: true })); done = 'Soruyu boş bıraktın.'; }
      }
      if (!done) {
        const radios = [...card.querySelectorAll('.q-opt:not(.q-blank) input[type=radio]')];
        let k = null;
        if (t === 'tf') {
          if (any(/\b(doğru|evet|dogru)\b/)) k = 0;
          else if (any(/\b(yanlış|hayır|yanlis)\b/)) k = 1;
        } else {
          const opts = [...card.querySelectorAll('.q-opt:not(.q-blank)')].map((l) => l.textContent.replace(/^\s*[A-D]\s*/, ''));
          for (const a of alts) { k = pickOption(a, opts); if (k !== null) break; }
        }
        if (k !== null && radios[k]) {
          radios[k].checked = true;
          radios[k].dispatchEvent(new Event('change', { bubbles: true }));
          const label = radios[k].closest('.q-opt').textContent.replace(/\s+/g, ' ').trim().replace(/^([A-DY])\s*/, '');
          done = t === 'tf' ? `“${label}” seçtin.` : `${LETTERS[k]} şıkkını seçtin: ${label}.`;
        }
      }
    } else if (t === 'fill') {
      const inp = card.querySelector('[data-pr-fill], [data-fill]');
      if (inp) {
        inp.value = said.replace(/^(cevap|cevabım|cevabı)\s+/, '');
        inp.dispatchEvent(new Event('input', { bubbles: true }));
        done = `Yazdım: ${inp.value}.`;
      }
    } else if (t === 'open') {
      const ta = card.querySelector('[data-pr-open], [data-open]');
      if (ta) {
        ta.value = (ta.value ? `${ta.value} ` : '') + said;
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        done = `Yazdım: ${said}.`;
      }
    }
    if (done) {
      heard.textContent = isAsg ? done : `${done} Kontrol etmek için “kontrol et” de ya da düğmeye bas.`;
      say(isAsg ? done : `${done} Kontrol etmek için kontrol et de.`);
    } else {
      heard.textContent = `Duyduğum: “${said}”. Hangi şık olduğunu anlayamadım. Örneğin “B şıkkı” de.`;
      say('Hangi şık olduğunu anlayamadım. Örneğin, be şıkkı de.');
    }
  }
}

// Sesle cevap veren öğrenciye sonucu da sesli söyle.
export function speakResultIfVoice(card, out) {
  if (card?.dataset.voice !== '1') return;
  const txt = out.textContent.replace(/\s+/g, ' ').trim();
  if (txt) say(txt);
}
