// Sistem ve cihazlar: "Tabletleri bağla" (LAN adresi + QR) ve "Demo verisini sıfırla".
import { esc, toast, confirmBox } from './common.js';
import { get, getClass, ic, prefChips } from './t-store.js';
import qrcode from '../vendor/qrcode-generator/qrcode.mjs';

// QR'ı kendi SVG'mizle çiz (kütüphane yalnız modül matrisini üretir)
export function qrSvg(text, label) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const m = 4; // sessiz bölge
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m},${r + m}h1v1h-1z`;
  const s = n + m * 2;
  return `<svg class="qr-svg" role="img" aria-label="${esc(label)}" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges"><rect width="${s}" height="${s}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

const isLocalHost = (h) => /^(localhost|127\.0\.0\.1|\[?::1\]?)$/i.test(String(h || ''));

export async function openConnect() {
  const [r, cl] = await Promise.all([get('/api/teacher/connect'), getClass()]);
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  const lan = Array.isArray(r.data?.urls) ? r.data.urls : [];
  const urls = [];
  if (!isLocalHost(location.hostname)) urls.push(location.origin);
  for (const u of lan) if (u && !urls.includes(u)) urls.push(u);
  const list = urls.length ? urls : [r.data?.localUrl || location.origin];
  const studs = cl.ok && Array.isArray(cl.data) ? cl.data : [];
  const one = (u) => `<div class="qr-box">${qrSvg(u, `Giriş adresinin QR kodu: ${u}`)}<p class="qr-url">${esc(u)}</p></div>`;
  const stuTable = studs.length ? `<details class="q-details" style="margin-top:var(--s3)">
    <summary>Öğrenci numaraları, veli girişleri ve açık tercihler (${studs.length})</summary>
    <table class="dev-table data-table" style="margin-top:var(--s2)">
      <thead><tr><th scope="col">Öğrenci</th><th scope="col">No</th><th scope="col">Veli kullanıcı adı</th><th scope="col">Açık tercihler</th></tr></thead>
      <tbody>${studs.map((s) => `<tr><td class="first">${esc(s.name)}</td><td data-label="No">${esc(s.studentNo)}</td><td data-label="Veli">${s.parentUser ? esc(s.parentUser) : '<span class="muted">—</span>'}</td><td data-label="Tercihler">${prefChips(s.activePrefs, true) || '<span class="muted">Standart</span>'}</td></tr>`).join('')}</tbody>
    </table>
  </details>` : '';
  const body = `
    ${urls.length ? '' : `<div class="notice warn">${ic('alert')}<div class="notice-body"><strong>Tablet bağlantısı kapalı.</strong><span>Bu adres yalnızca öğretmen bilgisayarında çalışır. Tabletler için sunucuyu okul ağına açık (HOST=0.0.0.0) başlatın.</span></div></div>`}
    ${urls.length > 1 ? `<div class="field"><label for="qr-pick">Adres</label><select class="input" id="qr-pick">${urls.map((u, i) => `<option value="${i}">${esc(u)}</option>`).join('')}</select></div>` : ''}
    <div id="qr-slot" ${urls.length ? '' : 'hidden'}>${one(list[0])}</div>
    <ol class="steps qr-steps" ${urls.length ? '' : 'hidden'}>
      <li>Bu canlı demo internet üzerinden açılır. Çevrimdışı dersler için aşağıdaki Okul erişim noktasını kullanın.</li>
      <li>Tablet kamerasıyla QR kodu okutun ya da adresi tarayıcıya yazın.</li>
      <li>Öğrenci kendi profilini seçsin. Örnek ders kayıtları her tarayıcıda ayrı tutulur.</li>
    </ol>
    <button type="button" class="btn btn-secondary" data-school>Okul erişim noktası · Ders paketi paylaş</button>
    ${stuTable}`;
  await confirmBox({
    title: 'Tabletleri bağla', body, ok: 'Tamam', cancel: 'Kapat',
    onBuild(d) {
      d.classList.add('wide-dialog');
      d.querySelector('#qr-pick')?.addEventListener('change', (e) => { d.querySelector('#qr-slot').innerHTML = one(list[Number(e.target.value)]); });
    },
  });
}

export async function openReset() {
  let keep = true;
  const ok = await confirmBox({
    title: 'Demo verisi sıfırlansın mı?',
    body: `<p>Ödev, sınıf, mesaj ve sonuçlar örnek veriye döner. Açık canlı ders biter. Canlı ders geçmişi ve ders notları korunur. Bu geri alınamaz.</p>
      <fieldset class="target-set">
        <legend>Cihazlar ve oturumlar</legend>
        <label class="choice"><input type="radio" name="kd" value="1" checked><span>Koru <span class="muted">(tabletler bağlı kalır, kimse çıkış yapmaz)</span></span></label>
        <label class="choice"><input type="radio" name="kd" value="0"><span>Temizle <span class="muted">(tüm cihaz bağları silinir, siz de dahil herkes çıkış yapar)</span></span></label>
      </fieldset>`,
    ok: 'Sıfırla', danger: true,
    onBuild(d) { d.addEventListener('change', () => { keep = d.querySelector('input[name=kd]:checked').value === '1'; }); },
  });
  if (!ok) return;
  const r = await get('/api/teacher/reset', { method: 'POST', body: { keepDevices: keep } });
  if (r.redirected) return;
  if (!r.ok) { toast(r.msg); return; }
  if (r.data?.loggedOut) { location.replace('/?cikis=1'); return; }
  toast('Demo verisi sıfırlandı.');
  setTimeout(() => location.reload(), 800);
}
