'use strict'
const inSchool = location.pathname.startsWith('/ders/')
if(inSchool){
  const appearance=document.createElement('script')
  appearance.type='module'
  appearance.src='/js/learning-look.js'
  document.head.append(appearance)
}
const panels = { teacher: '/ogretmen.html', student: '/ogrenci.html', parent: '/veli.html' }
let initialSection = inSchool ? location.hash.slice(1) : ''
const $ = (q) => document.querySelector(q),
  main = $('main'),
  modal = $('#modal'),
  nav = $('nav')
const e = (v) =>
  String(v ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const icon = (n) => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[n] || ''}</svg>`
const btn = (a, t, i = '', kind = '') =>
  `<button type="button" class="${kind}" data-do="${e(a)}">${icon(i)}${e(t)}</button>`
const submit = (t) => `<button class="primary" type="submit">${e(t)}${icon('arrow-right')}</button>`
const row = (...items) => `<div class="row">${items.join('')}</div>`
const note = (t) => `<p class="muted">${e(t)}</p>`
const options = (list, x) =>
  list.map(([v, t]) => `<option value="${e(v)}" ${x == v ? 'selected' : ''}>${e(t)}</option>`).join('')
const check = (name, text, v = '1', on = false) =>
  `<label class="tick"><input type="checkbox" name="${name}" value="${e(v)}" ${on ? 'checked' : ''}>${e(text)}</label>`
const field = (n, t, v = '', max = 300) =>
  `<label>${e(t)}<textarea name="${n}" maxlength="${max}" required>${e(v)}</textarea></label>`
const roles = { student: 'Öğrenci', teacher: 'Öğretmen', parent: 'Veli' }
const defaults = { theme: 'light', size: 1, lang: 'tr', calm: false, spacing: false, simple: false }
const a11ySizes = [1, 1.25, 1.5, 2]
function readSchoolA11y() {
  if (!inSchool) return {}
  try {
    const a = JSON.parse(localStorage.getItem('es_a11y') || '{}')
    if (!a || typeof a !== 'object') return {}
    const out = {}
    if (a.hc) out.theme = 'contrast'
    else if (a.dark) out.theme = 'dark'
    else if ('hc' in a || 'dark' in a) out.theme = 'light'
    if (a.text >= 1 && a.text <= 4) out.size = a11ySizes[a.text - 1]
    const l=sessionStorage.getItem('denk.course.ku')?'ku':sessionStorage.getItem('denk.ui.lang')||a.lang
    if (['tr','en','ar','de','fr','ku'].includes(l)) out.lang=l
    if ('spacing' in a) out.spacing = !!a.spacing
    if ('calm' in a) out.calm = !!a.calm
    if ('simple' in a) out.simple = !!a.simple
    return out
  } catch {
    return {}
  }
}
function syncSchoolA11y(p) {
  if (!inSchool) return
  try {
    const cur = JSON.parse(localStorage.getItem('es_a11y') || '{}')
    const idx = a11ySizes.indexOf(Number(p.size))
    localStorage.setItem(
      'es_a11y',
      JSON.stringify({
        ...cur,
        hc: p.theme === 'contrast',
        dark: p.theme === 'dark',
        ...(idx >= 0 ? { text: idx + 1 } : {}),
        ...(p.lang && p.lang !== 'ku' ? { lang: p.lang } : {}),
        spacing: !!p.spacing,
        calm: !!p.calm,
        simple: !!p.simple,
      }),
    )
  } catch {}
}
let prefs = { ...defaults, ...readSchoolA11y() },
  s = null,
  page = 'home',
  role = null,
  choice = 'K1',
  stage = 0,
  online = true,
  busy = false,
  refreshing = false,
  epoch = 0,
  ai = null,
  pattern = true,
  locked = false,
  showRoom = true
const say = (t) => ($('#notice').textContent = t)
const lesson = () => s?.lesson
const roleOf = () => s?.me.role
function popup(title, body) {
  modal.innerHTML = `<div class="between"><h2 id="modalTitle">${e(title)}</h2>${btn('close', 'Kapat', 'x')}</div>${body}<p id="error" role="alert"></p>`
  if (!modal.open) modal.showModal()
}
function error(err) {
  const t = err.message || 'Tekrar dene.'
  if (modal.open && $('#error')) $('#error').textContent = t
  else {
    say(t)
    $('#notice').scrollIntoView?.({ block: 'nearest' })
  }
}
function apply() {
  const d = document.documentElement
  d.dataset.theme = prefs.theme
  d.dataset.size = prefs.size
  d.classList.toggle('calm', !!prefs.calm)
  d.classList.toggle('spacing', !!prefs.spacing)
  d.dir = prefs.lang === 'ar' ? 'rtl' : 'ltr'
  if(inSchool)document.dispatchEvent(new CustomEvent('denk:course-locale',{detail:prefs.lang}))
  $('#langnote').textContent = {
    tr: '',
    ar: '',
    en: '',de:'',fr:'',
    ku: 'Kurmancî · Hin naverok bi Tirkî ye.',
  }[prefs.lang]
}
function tools() {
  $('#tools').innerHTML =
    `<span id="connection" role="status"></span>${btn('access', 'Yazı ve dil', 'accessibility', 'ghost')}${s ? btn('logout', 'Çıkış', 'log-out', 'ghost') : ''}`
  if (inSchool && s)
    $('#tools').insertAdjacentHTML(
      'afterbegin',
      btn('panel', roleOf() === 'student' ? 'Ödevlerim' : 'Panele dön', 'arrow-left', 'ghost'),
    )
  connection()
}
function connection() {
  const status = $('#connection')
  status.hidden = online
  if (online || status.dataset.offline === 'yes') {
    if (online) {
      status.textContent = ''
      status.dataset.offline = 'no'
    }
    return
  }
  status.dataset.offline = 'yes'
  status.innerHTML =
    icon('wifi-off') + (navigator.onLine ? 'Sınıfa bağlanılamıyor' : 'Ağ bağlantısı yok')
}
function access() {
  popup(
    'Yazı, renk ve dil',
    `<form id="prefs">
 <label>Dil<select name="lang">${options(
   [
     ['tr', 'Türkçe'],
     ['en', 'English'],
     ['ar', 'العربية'],
     ['de', 'Deutsch'],['fr', 'Français'],['ku', 'Kurmancî'],
   ],
   prefs.lang,
 )}</select></label>
 <label>Görünüm<select name="theme">${options(
   [
     ['light', 'Açık'],
     ['dark', 'Koyu'],
     ['contrast', 'Yüksek kontrast'],
   ],
   prefs.theme,
 )}</select></label>
 <label>Yazı boyutu<select name="size">${options(
   [1, 1.25, 1.5, 2].map((x) => [x, '%' + x * 100]),
   prefs.size,
 )}</select></label>
 ${check('spacing', 'Satır ve harf aralığını aç', 1, prefs.spacing)}${check('calm', 'Hareketi azalt', 1, prefs.calm)}${check('simple', 'Sade menü kullan', 1, prefs.simple)}
 ${note('Tercihler puanı etkilemez. Dil desteği kısmi. Çevrilmeyen içerikler Türkçe gösterilir.')}
 ${row(submit('Uygula'), btn('reset', 'Varsayılana dön', 'refresh-cw'))}</form>`,
  )
}
const portrait = (key) => `<span aria-hidden="true" class="portrait portrait-${key}"></span>`
const demo = {
  student: [
    ['1041', '1111'],
    ['1042', '2222'],
    ['1043', '3333'],
    ['1044', '4444'],
  ],
  teacher: [['ogretmen', 'sinif2026']],
  parent: [
    ['veli1041', 'veli2026'],
    ['veli1042', 'veli2026'],
  ],
}
function login() {
  const pending = vault.exists()
    ? note('Yarım kalan bir çalışma var. Önce çalışmayı yapan öğrenci giriş yapmalı.')
    : ''
  if (!role)
    return `<div class="entry">
 <h1>Kim giriş yapacak?</h1>
 <div class="people">${Object.entries(roles)
   .map(
     ([k, t]) =>
       `<button data-do="role:${k}">${portrait(k)}<span>${t}${icon('chevron-right')}</span></button>`,
   )
   .join('')}</div>
 ${pending}${btn('how', 'Nasıl giriş yaparım?', 'circle-help', 'ghost')}</div>`
  const child = role === 'student'
  return `<div class="gate">
 ${btn('roles', 'Geri', 'arrow-left', 'ghost')}
 <div class="gate-title">${portrait(role)}<h1>${roles[role]} girişi</h1></div>
 ${pending}
 <form id="login">
 <label>${child ? 'Öğrenci numaran' : 'Kullanıcı adı'}<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required ${child ? 'inputmode="numeric"' : ''}></label>
 <div class="login-password"><label for="password">${child ? '4 haneli PIN kodun' : 'Şifre'}</label><span class="secret"><input id="password" name="pass" type="password" autocomplete="current-password" required ${child ? 'inputmode="numeric" maxlength="4" pattern="[0-9]{4}"' : ''}>${btn('reveal', 'Göster', 'eye', 'ghost')}</span></div>
 ${submit('Giriş yap')}
 </form>
 <details><summary>Örnek hesap kullan</summary>${note('Bir hesap seç. Bilgiler yazılınca “Giriş yap” düğmesine bas.')}
 <div class="row">${demo[role].map(([id], i) => btn('fill:' + i, id, 'user-round')).join('')}</div></details>
 </div>`
}
const menus = {
  student: [
    ['home', 'Ana sayfa', 'house'],
    ['learn', 'Dersim', 'book-open'],
    ['progress', 'Gelişimim', 'trophy'],
    ['assistant', 'Asistan', 'circle-help'],
  ],
  teacher: [
    ['home', 'Sınıfım', 'school'],
    ['studio', 'Ders hazırla', 'book-open'],
    ['live', 'Canlı ders', 'radio'],
    ['support', 'Yardım istekleri', 'hand'],
    ['reports', 'Veli notları', 'file-text'],
  ],
}
function render(focus = false) {
  cancelAI()
  apply()
  tools()
  const m = menus[roleOf()]
  nav.hidden = !m
  nav.innerHTML = m
    ? m
        .filter(([key]) => {
          if (inSchool && roleOf() === 'teacher' && key === 'home') return false
          if (roleOf() === 'student' && key === 'learn') return !!lesson() && lesson().status !== 'ended'
          if (roleOf() === 'teacher' && key === 'studio') return !lesson() || lesson().status === 'ended'
          if (roleOf() === 'teacher' && key === 'live') return !!lesson()
          if (key === 'support') return lesson() && lesson().status !== 'ended'
          return true
        })
        .map(
          ([a, t, i]) =>
            `<button type="button" data-do="${a === 'assistant' ? a : 'go:' + a}" ${a === page ? 'aria-current="page"' : ''}>${icon(i)}${a === 'live' && lesson()?.status === 'ended' ? 'Son ders' : t}</button>`,
        )
        .join('')
    : ''
  if (inSchool && m) nav.insertAdjacentHTML('beforeend', btn('sections', 'Tüm bölümler', 'book-open'))
  document.body.dataset.role = roleOf() || 'login'
  document.body.dataset.page = page
  main.innerHTML = !s
    ? inSchool
      ? '<p role="status">Ders yükleniyor…</p>'
      : login()
    : roleOf() === 'student'
      ? studentView()
      : roleOf() === 'teacher'
        ? teacherView()
        : parentView()
  if (inSchool && s) {
    if (location.hash.slice(1) !== page) history.replaceState(null, '', '#' + page)
    if (roleOf() === 'teacher' && page === 'studio' && !s.systemOpen)
      $('#start').insertAdjacentHTML(
        'afterbegin',
        note('Dersi başlatınca sınıf açılır ve öğrenciler ödevlerini de görebilir.'),
      )
  }
  if (focus) main.focus()
}

const heading = (title, sub = '') => `<h1>${e(title)}</h1>${sub ? note(sub) : ''}`
function diagram(t) {
  if (t.shape)
    return `<div class="cells ${pattern ? 'pattern' : ''}" role="group" aria-label="Eş hücreler">${t.shape.map((x, i) => `<span tabindex="0" class="cell ${x ? 'filled' : ''}"><span>${i + 1}. ${x ? 'Taralı' : 'Boş'}</span></span>`).join('')}</div>`
  if (t.id === 'F1')
    return `<figure><svg viewBox="0 0 360 204" role="img" aria-label="A toprak içinde, B dikey ve toprak üstünde, C en üstte iki yanda"><path fill="#d8b282" d="M0 130H360V204H0Z"/><path stroke="#8a6234" fill="none" stroke-width="6" d="M180 128v64m0-54-38 32m38-19 35 27m-35-8-18 18"/><path stroke="#2d6a56" stroke-width="10" d="M180 130V50"/><path fill="#458b70" d="M180 76Q94 76 94 16Q160 11 180 76M180 64Q184 9 256 8Q249 68 180 64"/><path stroke="#2a2118" stroke-width="2" d="M195 166H265M190 100H265M216 45H265"/><g font-size="22" font-weight="bold" fill="#2a2118"><text x="275" y="173">A</text><text x="275" y="107">B</text><text x="275" y="50">C</text></g></svg><figcaption>A toprak içinde. B dikey ve toprak üstünde. C en üstte iki yanda.</figcaption></figure>`
  return `<blockquote>${e(t.passage)}</blockquote>`
}
function taskView(t) {
  return `<section class="question"><h2>${e(t.question)}</h2>${diagram(t)}</section>`
}
function lessonName(l) {
  return l?.tasks?.[0]?.title || s.materials?.[l?.material]?.title || 'Ders bekleniyor'
}
function homeStudent(l) {
  const live = l && l.status !== 'ended',
    done = !!l?.answers.length
  const title = live ? lessonName(l) : l ? 'Ders bitti' : 'Ders henüz başlamadı'
  const description = live
    ? l.status === 'paused'
      ? 'Öğretmenin derse ara verdi.'
      : l.instruction
    : l
      ? 'Bugünkü çalışman tamamlandı.'
      : 'Öğretmenin dersi başlatınca burada “Derse katıl” düğmesi çıkacak.'
  return `<div class="student-home">
 <div class="welcome"><div>${heading('Merhaba, ' + s.me.name + '!')}<h2>${e(title)}</h2>${note(description)}
 ${live ? btn('go:learn', 'Derse katıl', 'arrow-right', 'primary') : done ? btn('go:progress', 'Çalışmamı gör', 'book-open', 'primary') : ''}</div>
 ${!prefs.simple && showRoom ? '<img src="room.svg" alt="Çalışma odam">' : ''}</div>
 ${!prefs.simple ? btn('room', showRoom ? 'Odayı gizle' : 'Odamı göster', 'house', 'ghost') : ''}</div>`
}
function studentView() {
  const l = lesson()
  if (page === 'home') return homeStudent(l)
  if (page === 'progress')
    return (
      heading('Gelişimim') +
      `<section>${l?.answers.length ? `<h2>${e(lessonName(l))}</h2>` + l.answers.map((a) => `<div class="line"><strong>${a.stage ? 'İkinci soru' : 'İlk soru'}</strong><span>${e(a.result)}${a.hint ? ' · İpucu kullandın' : ''}</span></div>`).join('') + row(btn('award', 'Koleksiyonum', 'trophy')) : note('İlk soruyu yanıtladığında çalışmanı burada görebilirsin.')}</section>`
    )
  if (l?.mode === 'Temel' && l.status !== 'ended')
    return (
      heading('Sınıf sunumu', 'Etkinliği öğretmeninle birlikte ekrandan veya kâğıttan takip et.') +
      taskView(l.tasks[l.stage]) +
      btn('help', 'Yardım iste', 'hand')
    )
  if (!l || l.status === 'ended')
    return (
      heading(l ? 'Ders bitti' : 'Ders henüz başlamadı') + btn('go:home', 'Ana sayfaya dön', 'house')
    )
  const t = l.tasks[stage],
    a = l.answers.find((x) => x.stage === stage),
    item = vault.get()
  const v = a?.value || (item?.lesson === l.id && item.stage === stage ? item.value : '')
  const queued = item?.queued
  return `<div class="work-head">${heading(t.title)}<span>${stage ? '2. soru · İpucusuz' : '1. soru'}</span></div>
 <section id="work">
 <p id="instruction">${e(l.instruction)}</p>
 ${taskView(t)}
 <div id="assist">${supportFor(l)}</div>
 <form id="answer"><fieldset ${a || queued ? 'disabled' : ''}><legend>${a ? 'Yanıtın' : t.options ? 'Birini seç' : 'Yanıtın'}</legend>
 ${t.options ? `<div class="choices">${t.options.map((o) => `<label><input type="radio" required name="value" value="${e(o)}" ${v === o ? 'checked' : ''}>${e(o)}</label>`).join('')}</div>` : field('value', 'Kendi cümlelerinle yaz', v, 600)}</fieldset>
 <div id="sendArea">${a ? `<p class="ok">${icon('circle-check')} Yanıt alındı · ${e(a.result)}</p>` : queued ? note('Gönderim bekliyor. Bağlanınca otomatik gönderilecek.') : submit('Yanıtı gönder')}</div></form>
 <div id="update">${updateFor(l)}</div>
 <div class="row aids">${btn('read', 'Soruyu dinle', 'volume-2')}${btn('help', 'Yardım iste', 'hand')}${l.mode === 'Standart' ? btn('logout', 'Tableti devret', 'log-out') : ''}</div>
 </section>`
}
function supportFor(l) {
  return `${l.help ? note('Yardım isteğin · ' + l.help.status) : ''}${!stage && l.support ? (l.support.opened ? `<blockquote>${e(l.support.text)}</blockquote>` : btn('hint', 'Öğretmeninin ipucunu aç', 'lightbulb')) : ''}`
}
function updateFor(l) {
  return (
    (l.status === 'paused' ? note('Öğretmenin derse ara verdi.') : '') +
    (l.stage > stage
      ? btn(
          'next',
          'İkinci soruya geç',
          'arrow-right',
          l.answers.some((a) => a.stage === stage) ? 'primary' : '',
        )
      : '')
  )
}
function help() {
  popup(
    'Yardım iste',
    `<form id="help"><fieldset><legend>Yalnızca öğretmenin görecek.</legend>
 ${['Yardıma ihtiyacım var', 'Taramayı göremedim', 'Yazıyı okuyamadım', 'Anlamadım', 'Tekrar göster', 'Emin değilim'].map((x, i) => `<label class="tick"><input type="radio" name="message" value="${x}" ${!i ? 'checked' : ''}>${x}</label>`).join('')}
 <details><summary>Diğer seçenekler</summary>${['Boş olanları saydım', 'Yavaşla', 'Mola istiyorum', 'Zaman istiyorum', 'Yanıma gelir misiniz?'].map((x) => `<label class="tick"><input type="radio" name="message" value="${x}">${x}</label>`).join('')}
 <label class="tick"><input type="radio" name="message" value="other">Kendim yazacağım</label><label>Mesajım<input name="other" maxlength="240"></label></details></fieldset>${submit('Öğretmene gönder')}</form>`,
  )
}

function teacherView() {
  const l = lesson(),
    active = l && l.status !== 'ended'
  if (page === 'studio') {
    const m = s.materials[choice]
    return (
      heading('Ders hazırla') +
      `<section class="studio"><h2>1. Dersi seç</h2>
 <div class="row subjects">${Object.values(s.materials)
   .map(
     (x) =>
       `<button data-do="pick:${x.id}" aria-pressed="${choice === x.id}">${icon({ K1: 'calculator', F1: 'flower-2', D1: 'book-text' }[x.id])}${e(x.subject)}${choice === x.id ? icon('check') : ''}</button>`,
   )
   .join('')}</div>
 <h2>2. Soruları kontrol et</h2>${note(m.goal)}
 <details><summary>Örnek kaynak · ${m.id} v${m.version}</summary><p>${e(m.source)}</p></details>
 <div class="previews">${[0, 1].map((i) => `<div>${taskView(preview(m, i))}${note('Doğru yanıt · ' + m.answers[i])}</div>`).join('')}</div>
 ${row(btn('printTask', 'Çalışma kâğıdı', 'printer'), choice === 'K1' ? btn('pattern', pattern ? 'Desensiz dene' : 'Deseni geri getir', 'eye') : '')}
 ${!pattern && choice === 'K1' ? '<p role="alert">Tarama deseni eksik. Sınıfa göndermeden önce deseni geri getir.</p>' : ''}
 <h2>3. Sınıfa gönder</h2>
 <form id="start"><label>Öğrenciler nasıl katılacak?<select name="mode"><option value="Gelişmiş">Herkes kendi cihazından</option><option value="Standart">Sırayla, aynı tabletten</option><option value="Temel">Sınıf ekranından veya kâğıttan</option></select></label>
 ${check('exam', 'Sınav yapacağım. İpuçlarını kapat.')}
 ${check('ok', 'İki soruyu ve açıklamalarını kontrol ettim.')}
 ${active ? btn('go:live', 'Açık derse dön', 'arrow-left') : submit('Dersi başlat')}</form></section>`
    )
  }
  if (page === 'reports') return reports()
  if (page === 'support') return supportPanel(l)
  if (page === 'live') return livePanel(l)
  const waiting = active && Object.values(l.help).some((h) => h.status !== 'Çözüldü')
  return (
    heading('Merhaba, ' + s.me.name + '!') +
    `<div class="split overview">
 <section><h2>${active ? lessonName(l) : 'Bugünün dersi'}</h2>
 ${note(active ? l.instruction : 'Bir ders seç, soruları incele ve sınıfa gönder.')}
 ${active ? btn('go:live', 'Derse dön', 'arrow-right', waiting ? '' : 'primary') : btn('go:studio', 'Ders hazırla', 'book-open', 'primary')}
 ${active ? `<h2>Sıradaki destek</h2>${helpRows(l)}${waiting ? btn('go:support', 'Yardım isteklerini aç', 'hand', 'primary') : ''}` : ''}
 ${l && !active ? row(btn('go:live', 'Son dersin sonuçları', 'clipboard-list'), btn('go:reports', 'Veliye not yaz', 'pencil')) : ''}</section>
 <section><h2>${e(s.me.room)} sınıfı · ${s.kids.length} öğrenci</h2>${classRows(l)}</section></div>`
  )
}

function preview(m, i) {
  return { ...m, shape: m.shapes?.[i], question: m.questions[i], passage: m.passages?.[i] }
}
function classRows(l) {
  return s.kids
    .map((k) => {
      const a = s.replies.filter((x) => x.student === k.id)
      return `<div class="line"><b>${e(k.name)}</b><span>${k.connected ? 'Bağlı' : 'Bağlantı yok'} · ${a.length ? a.map((x) => e(x.result) + (x.hint ? ' · İpucuyla' : '')).join(' → ') : k.working ? 'Çalışıyor' : 'Henüz yanıt yok'}</span></div>`
    })
    .join('')
}
function helpRows(l) {
  const list = Object.entries(l?.help || {})
    .filter(([, h]) => h.status !== 'Çözüldü')
    .sort((a, b) => Number(/göre|oku/.test(b[1].message)) - Number(/göre|oku/.test(a[1].message)))
  return (
    list
      .map(
        ([id, h]) =>
          `<div class="line"><span><b>${e(s.kids.find((k) => k.id === id)?.name)}</b> · ${e(h.message)}</span>${l.status === 'ended' ? e(h.status) : btn('seen:' + id, h.status === 'Alındı' ? 'Gördüm' : 'Çözdüm', 'check')}</div>`,
      )
      .join('') || note('Bekleyen özel yardım isteği yok.')
  )
}
function livePanel(l) {
  if (!l) return heading('Canlı ders') + btn('go:studio', 'Ders hazırla', 'book-open', 'primary')
  const m = s.materials[l.material],
    answers = s.replies.filter((a) => a.stage === l.stage)
  const waiting = s.kids.filter((k) => !answers.some((a) => a.student === k.id))
  const working = waiting.filter((k) => k.working).length
  const done = l.status === 'ended',
    paused = l.status === 'paused'
  return (
    heading(
      m.title,
      done
        ? 'Ders bitti'
        : paused
          ? 'Derse ara verildi'
          : l.stage
            ? 'İkinci soru · İpucusuz'
            : 'İlk soru',
    ) +
    `<div class="split"><section>
 ${taskView(preview(m, l.stage))}
 ${
   done
     ? btn('go:reports', 'Veliye not yaz', 'file-text', 'primary')
     : `<div class="row controls">
 ${!l.stage && !paused ? btn('advance', 'İkinci soruya geç', 'arrow-right', 'primary') : ''}
 ${btn('pause', paused ? 'Devam et' : 'Ara ver', paused ? 'play' : 'pause', paused ? 'primary' : '')}
 ${btn('end', 'Dersi bitir', 'x', l.stage && !paused ? 'primary' : '')}</div>
 <details><summary>Sınıfa yazılı açıklama gönder</summary>
 <form id="write">${field('text', 'Öğrencilerin göreceği açıklama', l.instruction)}${submit('Sınıfa gönder')}</form>${note('Canlı altyazı kapalı. Sözlü yönergeleri buradan da paylaşabilirsin.')}</details>`
 }
 ${row(btn('present', 'Sınıfa yansıt', 'presentation'), btn('printTask', 'Yazdır', 'printer'))}
 </section><section>
 ${done ? '' : `<h2>Yardım istekleri</h2>${helpRows(l)}${btn('go:support', 'Destek gönder', 'hand')}`}
 <h2>Yanıtlayanlar · ${answers.length} / ${s.kids.length}</h2>
 ${classRows(l)}
 <details><summary>Yanıtları incele</summary>
 ${note('Çalışan ' + working + ' · Başlamayan ' + (waiting.length - working) + ' · Bağlı olmayan ' + s.kids.filter((k) => !k.connected).length)}
 ${note('Yanlış ' + answers.filter((a) => a.result === 'Yanlış').length + ' · Bekleyen ' + (s.kids.length - answers.length) + ' · İpucuyla doğru ' + answers.filter((a) => a.hint && a.result === 'Doğru').length)}
 ${s.replies.map((a) => `<article><b>${e(s.kids.find((k) => k.id === a.student).name)}</b> · ${a.stage ? 'İkinci soru' : 'İlk soru'} · ${e(a.result)}<p>${e(a.value)}</p>${!m.options && !a.late ? row(btn('grade:' + a.student + ':' + a.stage + ':yes', 'Doğru', 'check'), btn('grade:' + a.student + ':' + a.stage + ':no', 'Tekrar gerekli', 'refresh-cw')) : ''}</article>`).join('')}</details></section></div>`
  )
}
function suggestion() {
  const d = ai?.draft
  if (!ai) return ''
  if (!d) return note((ai.error || 'Öneri alınamadı.') + ' Hazır metni kullanabilirsin.')
  return `<h3>Öneri</h3><p>${e(d.check)} ${e(d.alternative)}</p>
 <p>${e(d.observation)} ${e(d.uncertainty)}</p><blockquote>${e(d.quote)}</blockquote>
 <details><summary>Önerilen ek soru ve öğretmen yanıtı</summary><p>${e(d.follow)}</p><p>Yanıt · ${e(d.key)}</p>${note(ai.model + ' · ' + ai.ms + ' ms')}</details>
 ${row(btn('useAI', 'Metne aktar', 'pencil'), btn('reject', 'Öneriyi sil', 'x'))}`
}
function supportPanel(l) {
  if (!l || l.status === 'ended')
    return (
      heading('Yardım istekleri', 'Açık ders yok.') +
      btn('go:studio', 'Ders hazırla', 'book-open', 'primary')
    )
  const m = s.materials[l.material]
  return (
    heading('Yardım istekleri') +
    btn('go:live', 'Derse dön', 'arrow-left', 'ghost') +
    `<div class="split">
 <section><h2>Öğrencilerden gelenler</h2><div id="requests">${helpRows(l)}</div>
 ${s.kids
   .map((k) => {
     const msg = l.help[k.id]?.message
     const ans = s.replies.find((a) => a.student === k.id && !a.stage)
     if (!msg && (!ans || ans.result === 'Doğru')) return ''
     return `<p><b>${e(k.name)}</b> · ${e(ans?.value || 'Yanıt bekleniyor')} · ${msg === 'Taramayı göremedim' ? 'Desenli hücreleri birlikte inceleyin.' : msg === 'Boş olanları saydım' ? 'Hangi bölüm soruluyor? Karşılaştırma önerilebilir.' : 'Nedeni belirsiz. Nasıl düşündüğünü sorabilirsin.'}</p>`
   })
   .join('')}</section>
 ${
   l.exam || l.stage
     ? note('Bu soruda ipuçları kapalı. Erişim araçları açık.')
     : `<section><h2>Destek gönder</h2>
 <form id="support">
 <fieldset><legend>Kimlere göndereceksin?</legend><div class="row recipients">${s.kids.map((k) => check('targets', k.name, k.id)).join('')}</div></fieldset>
 ${field('text', 'Hazır metni değiştirebilirsin', m.card, 650)}
 ${check('ok', 'Metni kontrol ettim. Cevabı açıklamıyor.')}${submit('Seçtiğim öğrencilere gönder')}</form>
 <details id="aiOptions" ${ai ? 'open' : ''}><summary>Yapay zekâdan başka bir öneri al</summary>
 <p>Örnek kaynak · ${e(m.id)} v${m.version}</p><p>${e(m.source)}</p>
 <form id="ai">${field('reason', 'Örnek öğrenci açıklaması', l.material === 'K1' ? 'Boş olanları saydım' : 'Emin değilim', 260)}${note('Yalnızca kaynak ve açıklamanın türü yerel modele iletilir.')}
 <button type="submit">${icon('lightbulb')}Öneri iste</button><button type="button" data-do="stopAI" hidden>Beklemeyi bırak</button></form>
 <div id="suggestion" role="status">${suggestion()}</div></details></section>`
 }
 </div>`
  )
}

function reports() {
  return (
    heading('Veli notları', 'Notu yaz, ardından kime göndereceğini seç.') +
    `<div class="split"><section><h2>Yeni not</h2>
 <form id="draft"><label>Öğrenci<select name="child">${options(s.kids.map((k) => [k.id, k.name]))}</select></label>
 ${field('text', 'Ne öğrendi? Öğretmen notu', '', 600)}${field('home', 'İsteğe bağlı, cihaz gerektirmeyen etkinlik', { K1: 'Bir kâğıdı dört eş parçaya katlayıp üç parçayı gösterin.', F1: 'Bir bitkiye birlikte bakıp gövdeyi ve yaprakları gösterin.', D1: 'Birbirinize kısa bir hikâye anlatıp ana fikrini konuşun.' }[lesson()?.material] || '')}
 ${submit('Kaydet ve veli seç')}</form></section>
 <section><h2>Notlarım</h2>${
   s.reports
     .map((r) => {
       const v = r.draft || r.published
       return `<article><h3>${e(s.kids.find((k) => k.id === r.child).name)} · ${r.draft ? 'Taslak' : r.published ? 'Yayımlandı' : 'Geri çekildi'}</h3>
 ${v ? `<p>${e(v.text)}</p><p>${e(v.home)}</p>${btn('edit:' + r.id, 'Düzenle', 'pencil')}` : ''}
 ${
   r.draft
     ? `<form id="publish-${r.id}"><fieldset><legend>Notu hangi veli görsün?</legend>${
         s.links
           .filter((k) => k.child === r.child)
           .map((k) => check('links', k.name, k.id))
           .join('') || 'Etkin bağ yok.'
       }</fieldset>${submit('Seçtiğim velilere gönder')}</form>`
     : ''
 }
 ${r.published ? row(btn('withdraw:' + r.id, 'Geri çek', 'x'), btn('paper:' + r.id, 'Yayını yazdır', 'printer')) : ''}</article>`
     })
     .join('') || note('Kaydettiğin notlar burada görünecek.')
 }
 <details><summary>Veli bağlarını yönet</summary>${s.links.map((k) => btn('unlink:' + k.id, k.name + ' · ' + s.kids.find((c) => c.id === k.child).name + ' bağını kaldır', 'x')).join('')}</details></section></div>`
  )
}
function parentView() {
  return `<div class="parent">${heading('Bu hafta')}${s.children.map((c) => `<section><h2>${e(c.name)}</h2>${c.reports.length ? c.reports.map((r) => `<article>${note(new Date(r.at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }))}<h3>Öğretmenin notu</h3><p>${e(r.text)}</p><h3>Evde birlikte deneyebilirsiniz</h3><p>${e(r.home)}</p>${note('Bu etkinlik isteğe bağlıdır.')}</article>`).join('') : note('Öğretmen henüz bir not paylaşmadı. Paylaştığında burada görebilirsiniz.')}</section>`).join('') || note('Bu hesaba bağlı öğrenci bulunamadı. Okuldan destek alabilirsiniz.')}
 ${s.children.some((c) => c.reports.length) ? btn('read', 'Notları dinle', 'volume-2', 'primary') : ''}
 ${note('Notları okul ağına bağlıyken okuyabilirsiniz.')}</div>`
}
// Keep the teacher's text and recipients in place while the optional draft loads.
let pendingAI = null
function cancelAI() {
  if (!pendingAI) return
  pendingAI.abort()
  pendingAI = null
  const form = $('#ai')
  if (form) {
    form.querySelector('[type=submit]').disabled = false
    form.querySelector('[data-do=stopAI]').hidden = true
    form.elements.reason.readOnly = false
    $('#suggestion').textContent = ''
  }
}
async function requestSuggestion(form) {
  const l = lesson()
  if (pendingAI || !l || l.stage || l.exam) return
  const controller = new AbortController()
  pendingAI = controller
  const wait = setTimeout(() => controller.abort(), 34000)
  const output = $('#suggestion')
  const button = form.querySelector('[type=submit]')
  button.disabled = true
  form.elements.reason.readOnly = true
  form.querySelector('[data-do=stopAI]').hidden = false
  output.textContent = 'Öneri hazırlanıyor. İstersen hazır metni gönderebilirsin.'
  ai = null
  try {
    const draft = await call(
      '/ai',
      { reason: form.elements.reason.value, material: l.material, version: l.version },
      'POST',
      controller.signal,
    )
    if (
      pendingAI === controller &&
      l.id === lesson()?.id &&
      !lesson().stage &&
      lesson().status === 'active' &&
      form.isConnected
    ) {
      ai = draft
      output.innerHTML = suggestion()
    } else if (form.isConnected)
      output.textContent = 'Ders değişti. Derse dönüp güncel soruyu kontrol et.'
  } catch (err) {
    if (pendingAI === controller) output.textContent = 'Öneri alınamadı. Hazır metni kullanabilirsin.'
  } finally {
    clearTimeout(wait)
    if (pendingAI === controller) {
      pendingAI = null
      button.disabled = false
      form.elements.reason.readOnly = false
      form.querySelector('[data-do=stopAI]').hidden = true
    }
  }
}

async function call(path, body, method = body ? 'POST' : 'GET', signal) {
  let r
  try {
    const logout = inSchool && path === '/session' && method === 'DELETE'
    if (logout) {
      method = 'POST'
      body = {}
    }
    let tabTok = ''
    if (inSchool) {
      try { tabTok = sessionStorage.getItem('es_tab_session') || '' } catch {}
    }
    r = await fetch(logout ? '/api/logout' : (inSchool ? '/api/denk' : '/api') + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(tabTok ? { 'x-denk-session': tabTok } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
      signal: signal || AbortSignal.timeout(7000),
    })
  } catch {
    if (signal?.aborted) throw Error('İstek durduruldu.')
    online = false
    connection()
    throw Error(
      s
        ? 'Bağlantı yok. Gönderim onaylanmadı.'
        : 'Denk sunucusuna ulaşılamadı. Sunucunun çalıştığını ve bağlantını kontrol et.',
    )
  }
  online = true
  connection()
  const out = await r.json()
  if (!r.ok) {
    if (inSchool && r.status === 401) location.replace('/')
    else if (r.status === 401 && s && path !== '/state') reset()
    throw Object.assign(Error(out.message || 'İşlem tamamlanamadı.'), { status: r.status })
  }
  return out
}
function reset() {
  epoch++
  s = null
  ai = null
  stage = 0
  page = 'home'
  role = null
  showRoom = true
  pattern = true
  locked = false
  prefs = { ...defaults }
  lessonAudio?.stop()
  window.speechSynthesis?.cancel()
  if (modal.open) modal.close()
  modal.innerHTML = ''
  say('')
  if (inSchool) {
    let tabStu = ''
    try { tabStu = sessionStorage.getItem('es_student') || '' } catch {}
    try { sessionStorage.removeItem('es_tab_session'); sessionStorage.removeItem('es_student') } catch {}
    localStorage.removeItem('es_a11y')
    if (!tabStu || localStorage.getItem('es_student') === tabStu) localStorage.removeItem('es_student')
    const pfx = tabStu ? `es_ans_${tabStu}_` : 'es_ans_'
    for (const key of Object.keys(localStorage))
      if (key.startsWith(pfx)) localStorage.removeItem(key)
    location.replace(vault.exists() ? '/?kilit=1' : '/?cikis=1')
    return
  }
  render()
}
function idgen() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (v) =>
    v.toString(16).padStart(2, '0'),
  ).join('')
}
async function deliver() {
  const item = vault.get()
  if (!item?.queued) return
  const a = await call('/sessions/' + item.lesson + '/answers', item)
  if (a.submission === item.submission) {
    await vault.clear()
    say(a.late ? 'Geç yanıt alındı. Öğretmen inceleyecek.' : 'Yanıt alındı.')
  }
}
async function sync(force = false) {
  const before = epoch
  let next
  try {
    next = await call('/state')
  } catch (err) {
    if (before !== epoch) return
    if (err.status === 401 && s) {
      reset()
      say('Oturumun sona erdi. Yeniden giriş yap.')
      return
    }
    if (s?.me.role === 'parent') {
      if (modal.open) modal.close()
      main.innerHTML = heading('Bağlantı yok', 'Özet için okul ağına yeniden bağlan.')
      s.children = []
      lessonAudio?.stop()
      window.speechSynthesis?.cancel()
    }
    if (force) throw err
    return
  }
  if (before !== epoch || (!force && busy)) return
  if (s && s.me.id !== next.me.id) {
    reset()
    say('Oturum değişti. Yeniden giriş yap.')
    return
  }
  if (!s) {
    if (vault.exists()) {
      try {
        if (!next.key) throw Error()
        await vault.load(next)
      } catch {
        localStorage.setItem('denk-lock', '1')
        await call('/session', {}, 'DELETE')
        reset()
        throw Error('Bekleyen çalışma başka bir öğrenciye ait. Önce o öğrenci giriş yapmalı.')
      }
    }
    prefs = { ...prefs, ...next.me.prefs, ...readSchoolA11y() }
    syncSchoolA11y(prefs)
  }
  const prev = lesson(),
    l = next.lesson,
    changed = JSON.stringify(s) !== JSON.stringify(next)
  if (!s || prev?.id !== l?.id) {
    if (s && roleOf() === 'student' && l) {
      say('Yeni etkinlik hazır. Bitirince geçebilirsin.')
      page = 'home'
    }
    stage = l?.stage || 0
    ai = null
  }
  const initial = !s
  s = next
  if (initial && inSchool) {
    if (roleOf() === 'teacher') {
      const active = l && l.status !== 'ended'
      if (initialSection === 'reports') page = 'reports'
      else if (initialSection === 'support' && active) page = 'support'
      else if ((initialSection === 'live' && l) || active) page = 'live'
      else page = 'studio'
    }
    if (roleOf() === 'student' && l)
      page = initialSection === 'progress' || l.status === 'ended' ? 'progress' : 'learn'
    initialSection = ''
  }
  const item = vault.get()
  if (item?.queued && !locked) {
    try {
      await deliver()
      return sync(true)
    } catch (err) {
      say('Gönderim bekliyor. ' + err.message)
    }
  }
  if (item && (!l || l.id !== item.lesson || l.status === 'ended')) {
    if (!main.querySelector('#work')) {
      tools()
      main.innerHTML =
        heading('Önceki çalışma', 'Bekleyen yanıt için gönderme veya vazgeçme seçeneğini kullan.') +
        btn('retry', 'Tekrar gönder', 'send')
    }

    if (!modal.open)
      popup(
        'Bekleyen çalışma',
        `<p>Önceki sorunun yanıtı öğretmen incelemesine gönderilebilir.</p>${row(btn('retry', 'Gönder', 'send'), btn('discard', 'Vazgeç', 'x'))}`,
      )
    return
  }
  if (item) {
    page = 'learn'
    stage = item.stage
  }
  if (force) {
    if (initial && page === 'learn') joined()
    render()
    return
  }
  if (!changed && !(roleOf() === 'parent' && !main.querySelector('.parent'))) return
  if (
    roleOf() === 'student' &&
    page === 'learn' &&
    $('#work') &&
    prev?.id === l?.id &&
    l.status !== 'ended'
  ) {
    $('#instruction').textContent = l.instruction
    $('#update').innerHTML = updateFor(l)
    $('#assist').innerHTML = supportFor(l)
    if (l.stage > prev.stage) say('Yeni etkinlik hazır. Bitirince geçebilirsin.')
    else if (l.instruction !== prev.instruction) say('Yeni yönerge • ' + l.instruction)
    else if (l.privateSeq !== prev.privateSeq)
      say(l.support ? 'Öğretmeninden destek var.' : 'Yardım durumu güncellendi.')
    return
  }
  if (
    roleOf() === 'teacher' &&
    (modal.open ||
      ['studio', 'support', 'reports'].includes(page) ||
      main.querySelector('textarea:focus,details[open]') ||
      ($('#write textarea') && $('#write textarea').value !== $('#write textarea').defaultValue))
  ) {
    if (
      page === 'support' &&
      (l?.stage !== prev?.stage || l?.status !== prev?.status || l?.id !== prev?.id)
    ) {
      cancelAI()
      ai = null
      page = 'live'
      render()
      say('Ders güncellendi.')
    } else if (page === 'support' && $('#requests')) {
      $('#requests').innerHTML = helpRows(l)
    }
    return
  }
  render()
}
function pending(value, queued = false) {
  const current = vault.get()
  return {
    lesson: lesson().id,
    owner: s.me.id,
    stage,
    version: lesson().version || lesson().tasks[stage].version,
    submission: current?.submission || idgen(),
    value,
    queued,
  }
}
function joined() {
  const l = lesson()
  if (l && l.status !== 'ended' && roleOf() === 'student')
    call('/sessions/' + l.id + '/join', { stage }).catch(error)
}
function go(p) {
  if (p !== 'learn' && vault.get()) {
    say('Önce yanıtını gönder. Silmek istersen Çıkış düğmesine bas.')
    return
  }
  page = p
  say('')
  render(true)
  if (p === 'learn') joined()
}
let lessonAudio
async function read() {
  const speech = window.speechSynthesis
  const lang=document.documentElement.lang||'tr'
  const voice = speech?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===lang)
  if (!voice && !inSchool) return say('Seçilen dilde cihaz sesi bulunamadı.')
  const text = Array.from(
    (main.querySelector('#work') || main).querySelectorAll(
      'h1,h2,h3,p,.cell span,blockquote,figcaption',
    ),
  )
    .map((n) => n.textContent)
    .join('. ')
  const choices = Array.from(main.querySelectorAll('.choices label'))
    .map((n) => n.textContent.trim().replace('/', lang==='tr'?' bölü ':' / '))
    .join('. ')
  const spoken = text + (choices ? '. ' + ({ar:'الخيارات',en:'Choices',de:'Antworten',fr:'Choix',ku:'Vebijêrk'}[lang]||'Seçenekler') + '. ' + choices : '')
  if (inSchool) {
    const button = main.querySelector('[data-do=read]')
    if (lessonAudio && button?.getAttribute('aria-pressed') === 'true') {
      lessonAudio.stop()
      button.setAttribute('aria-pressed', 'false')
      return
    }
    try {
      const { tts } = await import('/js/common.js')
      lessonAudio = tts
      if (!(await tts.ready())) return say('Seçilen dilde cihaz sesi bulunamadı.')
      if (!button?.isConnected) return
      button.setAttribute('aria-pressed', 'true')
      const reset=()=>button.setAttribute('aria-pressed','false')
      tts.speak(spoken,{lang,onend:reset,oncancel:reset,onerror:()=>{reset();say('Seçilen dilde cihaz sesi bulunamadı.')}})
      return
    } catch {
      if (!voice) return say('Seçilen dilde cihaz sesi bulunamadı.')
    }
  }
  const msg = new SpeechSynthesisUtterance(spoken)
  msg.voice = voice
  msg.lang = voice.lang
  speech.cancel()
  speech.speak(msg)
}
function presentation(title, body) {
  popup(title, `<div id="sheet">${body}</div>${btn('print', 'Yazdır', 'printer')}`)
  document.body.classList.add('project')
}
modal.addEventListener('close', () => {
  document.body.classList.remove('project')
  modal.innerHTML = ''
})
async function act(raw) {
  const [a, k, j, x] = raw.split(':'),
    l = lesson(),
    base = '/sessions/' + l?.id + '/',
    r = s?.reports?.find((v) => v.id === k)
  if (a === 'sections') {
    if (vault.exists()) return say('Bölüm değiştirmeden önce yanıtını gönder.')
    const destinations =
      roleOf() === 'teacher'
        ? [
            ['sinif', 'Sınıfım'],
            ['mufredat', 'Müfredat ve soru bankası'],
            ['icerik', 'Ödev ve video'],
            ['sonuc', 'Sonuçlar ve raporlar'],
            ['destek', 'Destek önerileri'],
            ['gelen', 'Gelen kutusu'],
            ['sistem', 'Sistem ve cihazlar'],
          ]
        : [
            ['odevler', 'Ödevlerim'],
            ['mentor', 'Çalışma planım'],
            ['sinav', 'Sınava hazırlan'],
            ['deney', 'Sanal deney'],
            ['kesfet', 'Keşfet ve arşiv'],
          ]
    return popup(
      'Tüm bölümler',
      '<div class="school-links">' +
        destinations
          .map(([key, text]) => `<a href="${panels[roleOf()]}#${key}">${text}${icon('arrow-right')}</a>`)
          .join('') +
        '</div>',
    )
  }
  if (a === 'again') return location.reload()
  if (a === 'panel') {
    if (vault.exists()) return say('Önce yanıtını gönder. Çalışmanı silmek için Çıkış düğmesine bas.')
    return location.assign(panels[roleOf()])
  }
  if (a === 'access') return access()
  if (a === 'reset') {
    prefs = { ...defaults }
    apply()
    access()
    return
  }
  if (a === 'close') return modal.close()
  if (a === 'how')
    return popup(
      'Nasıl giriş yaparım?',
      '<ol><li>Öğrenci, öğretmen veya veli seç.</li><li>Okulun verdiği bilgileri yaz. Denemek için “Örnek hesap kullan” seçeneğini açabilirsin.</li><li>Giriş yap düğmesine bas.</li></ol>',
    )
  if (a === 'roles') {
    const last = role
    role = null
    say('')
    render()
    return document.querySelector('[data-do="role:' + last + '"]')?.focus()
  }
  if (a === 'reveal') {
    const input = $('#login input[name=pass]'),
      visible = input.type === 'password'
    input.type = visible ? 'text' : 'password'
    $('#login [data-do=reveal]').innerHTML =
      icon(visible ? 'eye-off' : 'eye') + (visible ? 'Gizle' : 'Göster')
    return
  }
  if (a === 'fill') {
    const [id, pass] = demo[role][k]
    $('#login input[name=username]').value = id
    $('#login input[name=pass]').value = pass
    $('.gate details').open = false
    say('')
    return $('#login [type=submit]').focus()
  }
  if (a === 'stopAI') return cancelAI()
  if (a === 'role') {
    say('')
    role = k
    render()
    return $('#login input').focus()
  }
  if (a === 'go') return go(k)
  if (a === 'read') return read()
  if (a === 'assistant')
    return popup(
      'Asistan',
      '<p>Ders başlayınca “Derse katıl” düğmesine bas. Soruyu anlamadıysan “Yardım iste” düğmesini seç.</p>' +
        btn('access', 'Yazıyı ve renkleri ayarla', 'accessibility'),
    )
  if (a === 'room') {
    showRoom = !showRoom
    return render()
  }
  if (a === 'award')
    return popup(
      'Koleksiyonum',
      '<h3>' +
        icon('trophy') +
        ' Çalışmamı tamamladım</h3><p>Yardım istemek de öğrenmenin bir parçası.</p>',
    )
  if (a === 'help')
    return l && l.status !== 'ended' ? help() : say('Özel yardım ders başladığında açılır.')
  if (a === 'logout') {
    if (vault.exists())
      return popup(
        'Bekleyen çalışma',
        `<p>Bu tablet yanıt eşitlenene kadar başka öğrenciye devredilemez.</p>${row(btn('lock', 'Ekranı kilitle', 'lock'), btn('discard', 'Vazgeç', 'x'))}`,
      )
    await call('/session', {}, 'DELETE')
    return reset()
  }
  if (a === 'lock') {
    await vault.ready()
    if (!localStorage.getItem('denk-v2-private'))
      throw Error('Kalıcı kayıt yok. Bu sayfayı kapatma. Göndermek için ağa bağlan.')
    localStorage.setItem('denk-lock', '1')
    vault.forget()
    locked = true
    main.innerHTML = ''
    nav.innerHTML = ''
    modal.close()
    lessonAudio?.stop()
    window.speechSynthesis?.cancel()
    try {
      await call('/session', {}, 'DELETE')
    } finally {
      reset()
      locked = true
      say('Kilitli. Aynı öğrenci tekrar giriş yapmalı.')
    }
    return
  }
  if (a === 'discard') {
    if (confirm('Bekleyen yanıtı kalıcı olarak silmek istiyor musun?')) {
      await vault.clear()
      modal.close()
      render()
    }
    return
  }
  if (a === 'retry') {
    await vault.put(s, { ...vault.get(), queued: true })
    modal.close()
    return sync(true)
  }
  if (a === 'next') {
    if (vault.exists()) return say('Önce yanıtı gönder veya çalışmadan vazgeç.')
    stage = 1
    return go('learn')
  }
  if (a === 'pick') {
    choice = k
    pattern = true
    return render()
  }
  if (a === 'pattern') {
    const start = $('#start')
    const { mode, exam } = start.elements
    pattern = !pattern
    render()
    $('#start').elements.mode.value = mode.value
    $('#start').elements.exam.checked = exam.checked
    $('[data-do=pattern]').focus()
    return
  }
  if (a === 'print') return window.print()
  if (a === 'present' || a === 'printTask') {
    if (page === 'studio' && !pattern) throw Error('Önce tarama desenini ekle.')
    const m = s.materials[page === 'studio' ? choice : l.material]
    const idx = a === 'present' ? [l.stage] : [0, 1]
    pattern = true
    return presentation(
      m.title,
      (a === 'present' ? note(l.instruction) : '') +
        idx
          .map(
            (i) =>
              taskView(preview(m, i)) +
              note(
                m.options
                  ? m.options[i].join('    /    ')
                  : 'Yanıtım ____________________________________',
              ),
          )
          .join(''),
    )
  }
  if (a === 'edit') {
    const v = r.draft || r.published
    return popup(
      'Yeni taslak',
      `<form id="edit-${k}">${field('text', 'Öğretmen notu', v.text, 600)}${field('home', 'Ev etkinliği', v.home)}<input type="hidden" name="rev" value="${r.rev}">${submit('Taslağı kaydet')}</form>`,
    )
  }
  if (a === 'paper') {
    await sync(true)
    const v = s.reports.find((t) => t.id === k)?.published
    if (!v) return say('Güncel yayın bulunamadı.')
    const names = s.links.filter((z) => v.links.includes(z.id)).map((z) => z.name)
    if (!names.length) return say('Etkin alıcı kalmadı.')
    if (!confirm('Baskı alıcısını doğrula • ' + names.join(', '))) return
    return presentation(
      'Bu hafta',
      `<h2>${e(s.kids.find((c) => c.id === r.child).name)}</h2><p>${e(v.text)}</p><p>${e(v.home)}</p>`,
    )
  }
  if (a === 'useAI') {
    $('#support textarea').value = ai.draft.check + ' ' + ai.draft.alternative
    $('#support [name=ok]').checked = false
    $('#support textarea').focus()
    return
  }
  if (a === 'reject') {
    ai = null
    $('#suggestion').textContent = 'Öneri silindi.'
    return
  }
  if (a === 'hint') await call(base + 'hint', {})
  if (a === 'advance') await call(base + 'advance', { seq: l.seq })
  if (a === 'pause' || a === 'end') {
    if (a === 'end' && !confirm('Dersi bitirmek istiyor musun?')) return
    await call(base + 'status', {
      seq: l.seq,
      status: a === 'end' ? 'ended' : l.status === 'paused' ? 'active' : 'paused',
    })
  }
  if (a === 'seen') {
    await call(base + 'seen', {
      student: k,
      status: l.help[k].status === 'Alındı' ? 'Görüldü' : 'Çözüldü',
    })
    if (page === 'support') {
      const next = await call('/state')
      if (next.me.id !== s.me.id) {
        reset()
        return
      }
      if (next.lesson?.id !== l.id || next.lesson.stage !== l.stage || next.lesson.status !== l.status)
        return sync(true)
      s = next
      $('#requests').innerHTML = helpRows(lesson())
      return
    }
  }
  if (a === 'grade')
    await call(base + 'grade', {
      student: k,
      submission: s.replies.find((v) => v.student === k && v.stage === Number(j)).submission,
      result: x === 'yes' ? 'Doğru' : 'Tekrar gerekli',
    })
  if (a === 'withdraw') await call('/reports/' + k + '/withdraw', { rev: r.rev })
  if (
    a === 'unlink' &&
    confirm(
      inSchool
        ? 'Veli bu öğrencinin tüm ödevlerine, mesajlarına ve ders notlarına erişimini kaybedecek. Bağı kaldırmak istiyor musun?'
        : 'Bu veli bağını kaldırmak istiyor musun?',
    )
  )
    await call('/links/' + k, {})
  await sync(true)
}
async function submitForm(f) {
  const data = new FormData(f),
    b = Object.fromEntries(data),
    l = lesson(),
    base = '/sessions/' + l?.id + '/',
    formId = f.getAttribute('id') || '',
    key = formId.slice(formId.indexOf('-') + 1)
  if (formId === 'login') {
    const button = f.querySelector('[type=submit]')
    const original = button.innerHTML
    button.disabled = true
    button.textContent = 'Giriş yapılıyor…'
    say('')
    try {
      await call('/session', { id: b.username, pass: b.pass, role })
      locked = false
      try {
        await sync(true)
      } catch (err) {
        if (err.status === 401)
          throw Error('Oturum açılamadı. Bu site için çerezlere izin verip tekrar dene.')
        throw err
      }
      if (s) {
        localStorage.removeItem('denk-lock')
        main.focus()
      }
    } finally {
      button.disabled = false
      button.innerHTML = original
    }
    return
  }
  if (formId === 'prefs') {
    prefs = {
      ...defaults,
      lang: b.lang || 'tr',
      theme: b.theme || 'light',
      size: Number(b.size) || 1,
      spacing: !!b.spacing,
      calm: !!b.calm,
      simple: !!b.simple,
    }
    syncSchoolA11y(prefs)
    if(inSchool)document.dispatchEvent(new CustomEvent('denk:save-course-locale',{detail:prefs.lang}))
    apply()
    modal.close()
    tools()
    if (s) {
      await call('/prefs', prefs)
      if (page === 'home' && roleOf() === 'student') render()
    }
    return
  }
  if (formId === 'start') {
    if (!pattern) throw Error('Önce deseni geri getir.')
    if (!b.ok) throw Error('Soruları kontrol ettikten sonra onay kutusunu işaretle.')
    await call('/start', {
      ...b,
      approved: true,
      material: choice,
      version: s.materials[choice].version,
    })
    page = 'live'
    await sync(true)
    main.focus()
    main.scrollIntoView?.({ block: 'start' })
    return
  }
  if (formId === 'write') await call(base + 'write', { ...b, seq: l.seq })
  if (formId === 'help') {
    if (b.message === 'other' && !b.other.trim())
      throw Error('Mesajını yaz veya yukarıdan bir seçenek seç.')
    await call(base + 'help', { message: b.message === 'other' ? b.other.trim() : b.message })
    modal.close()
    say('Öğretmenin için özel yardım isteğin alındı.')
  }
  if (formId === 'answer') {
    if (!b.value?.trim()) throw Error('Bir yanıt gir.')
    const item = pending(b.value, true)
    try {
      await vault.put(s, item)
    } catch (err) {
      say(err.message)
    }
    try {
      await deliver()
    } catch (err) {
      render()
      throw Error('Gönderim bekliyor. ' + err.message)
    }
  }
  if (formId === 'support') {
    if (!data.getAll('targets').length) throw Error('Önce en az bir öğrenci seç.')
    if (!b.ok) throw Error('Metni okuyup onay kutusunu işaretle.')
    cancelAI()
    await call(base + 'support', {
      text: b.text,
      approved: true,
      targets: data.getAll('targets'),
      version: l.version,
      material: l.material,
    })
    ai = null
    page = 'live'
    say('Destek seçilen öğrencilere gönderildi.')
  }
  if (formId === 'draft') {
    await call('/reports', b)
    await sync(true)
    const first = $('form[id^="publish-"]')?.querySelector('input')
    if (first) first.focus()
    say(first ? 'Not kaydedildi. Şimdi veli seç.' : 'Not kaydedildi. Bu öğrenciye bağlı veli yok.')
    return
  }
  if (formId.startsWith('edit-')) {
    await call('/reports/' + key, { ...b, rev: Number(b.rev) }, 'PATCH')
    modal.close()
  }
  if (formId.startsWith('publish-')) {
    const r = s.reports.find((v) => v.id === key)
    if (!data.getAll('links').length) throw Error('Notu göndermek için önce veli seç.')
    await call('/reports/' + key + '/publish', { rev: r.rev, links: data.getAll('links') })
    say('Not seçtiğin velilere gönderildi.')
  }
  await sync(true)
}
async function run(fn) {
  if (busy) return
  busy = true
  epoch++
  try {
    await fn()
  } catch (err) {
    error(err)
  } finally {
    busy = false
  }
}
document.addEventListener('click', (ev) => {
  const b = ev.target.closest('button[data-do]')
  if (b) run(() => act(b.dataset.do))
})
document.addEventListener('submit', (ev) => {
  ev.preventDefault()
  if (ev.target.getAttribute('id') === 'ai') {
    if (!busy) requestSuggestion(ev.target).catch(error)
    return
  }
  run(() => submitForm(ev.target))
})
document.addEventListener('input', (ev) => {
  if (ev.target.name === 'other') $('#help [value=other]').checked = true
  if (ev.target.form?.id === 'support' && ev.target.name === 'text')
    $('#support [name=ok]').checked = false
  if (ev.target.form?.id === 'answer' && !vault.get()?.queued)
    vault.put(s, pending(ev.target.value)).catch(error)
})
async function tick() {
  if (busy || refreshing || locked || !s) return
  refreshing = true
  try {
    await sync()
  } catch (err) {
    error(err)
  } finally {
    refreshing = false
  }
}
render()
if (inSchool && localStorage.getItem('denk-lock')) location.replace('/')
else if (!localStorage.getItem('denk-lock')) {
  // Do not swallow a click while the initial session check is in flight.
  const initialEpoch = epoch
  sync(true).catch((err) => {
    if (epoch === initialEpoch && err.status !== 401) {
      error(err)
      if (inSchool) main.innerHTML = btn('again', 'Tekrar dene', 'refresh-cw')
    }
  })
}
setInterval(tick, 2500)
window.addEventListener('online', tick)
if ('serviceWorker' in navigator)
  navigator.serviceWorker
    .register('/sw.js')
    .catch(() => say('Çevrimdışı uygulama dosyaları hazırlanamadı.'))
