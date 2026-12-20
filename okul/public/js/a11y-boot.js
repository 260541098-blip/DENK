// Okuma ayarlarını ilk boyamadan önce uygular (head içinde, senkron). Kaynak: es_a11y önbelleği
// (öğrencide girişten sonra sunucudaki /api/me/prefs ile tazelenir).
(function () {
  try {
    const saved=localStorage.getItem('denk.saver');
    document.documentElement.dataset.saver=saved==='on'||(saved==null&&navigator.connection?.saveData)?'on':'off';
    var s = JSON.parse(localStorage.getItem('es_a11y') || '{}');
    var theme = localStorage.getItem('denk-theme');
    if (theme) s.dark = theme === 'dark';
    var h = document.documentElement;
    // Start loading the selected language alongside the role page, before its first render.
    const entry = /^\/(?:index(?:\.html)?)?$/.test(location.pathname);
    if (entry || /^\/(?:veli|ogretmen|ogrenci)(?:\.html)?$/.test(location.pathname)) {
      const lang = entry ? sessionStorage.getItem('denk.entry.pending') || localStorage.getItem('denk.entry.locale')
                         : sessionStorage.getItem('denk.ui.lang') || s.lang;
      if (['ar','en','de','fr'].includes(lang)) {
        for (const file of ['i18n-packs','i18n-student','i18n-lab','i18n-ku','bridge-ar']) {
          const link = document.createElement('link');
          link.rel = 'modulepreload';
          link.href = '/js/' + file + '.js';
          document.head.append(link);
        }
      }
    }
    if (s.text === 2 || s.text === 3 || s.text === 4) h.setAttribute('data-text', String(s.text));
    if (s.font === 'standard') h.classList.add('font-std');
    ['hc', 'spacing', 'calm', 'dark', 'line', 'big', 'pattern', 'tts', 'simple',
      'audioDesc', 'captions', 'transcript', 'stepByStep', 'visualAlerts'].forEach(function (k) {
      if (s[k]) h.classList.add(k);
    });
  } catch (e) { /* localStorage kapalı olabilir */ }
})();
