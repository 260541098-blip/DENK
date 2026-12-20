// Hazır animasyonlu anlatımı gösterir: 2B (hafif) ve 3B (three.js) arasında geçiş,
// altında aynı konunun öğrencinin kendisinin yaptığı 3B deneye bağlantı.
import { esc, icon } from './common.js';
import { anlatimById, anlatimSrc } from './anlatim-katalog.js';

export function anlatimPlayer(id, { labLink = true } = {}) {
  const a = anlatimById(id);
  if (!a) return '';
  if(document.documentElement.dataset.saver==='on'){
    const summary={
      ay:['Ay kendi ışığını üretmez. Güneş’in aydınlattığı kısmın bize görünen bölümü Ay dolandıkça değişir.','Yeni ay → İlk dördün → Dolunay → Son dördün'],
      madde:['Katılar şeklini korur, sıvılar kabın şeklini alır, gazlar kabı doldurur. Isı alan buz önce erir, su da buharlaşabilir.','Buz → Su → Su buharı'],
      terazi:['Teraziyi dengede tutmak için iki tarafa aynı işlemi uygula. Bilinmeyen sayıya üç ekleyince sekiz oluyorsa iki taraftan üç çıkar.','x + 3 = 8 → x = 8 − 3 → x = 5'],
      carpma:['Eşit grupları çarparak sayabilirsin. Üç tabakta ikişer elma varsa ikiyi üç kez topla.','2 + 2 + 2 = 3 × 2 = 6']
    }[a.lab]
    if(summary)return `<section class="bp-card"><h3>${esc(a.title)}</h3><p>Düşük veri · Yazılı anlatım</p><p>${summary[0]}</p><strong>${summary[1]}</strong>${labLink?`<p><a class="btn btn-quiet" href="#deney/${esc(a.lab)}">Hafif deneyi aç</a></p>`:''}</section>`
  }
  const bench={ay:'ay-evreleri',madde:'hal-degisimi',carpma:'carpma-tabaklari',terazi:'denklem-terazisi'}[a.lab]
  return `<section class="anim-player"  data-anim="${esc(a.id)}" aria-label="Konu anlatımı: ${esc(a.title)}">
    <div class="anim-bar">
      <div class="anim-switch" role="group" aria-label="Anlatım görünümü">
        <button type="button" class="btn btn-primary" data-anim-mode="3b" aria-pressed="true">3B görünüm</button>
        <button type="button" class="btn btn-quiet" data-anim-mode="2b" aria-pressed="false">Düz çizim</button>
      </div>
      <span class="hint">Başlat’a bas. Boşluk tuşu durdurur, ok tuşları sahne değiştirir. Altyazı ve sesli betimleme anlatımın içinde.</span>
    </div>
    <iframe class="anim-frame" src="${esc(anlatimSrc(a.id))}" title="Konu anlatımı: ${esc(a.title)}" loading="lazy"></iframe>
    <p class="hint anim-note">${esc(a.kazanim)} · Anlatım yapay zekâ ile hazırlandı, öğretmen kontrolünden geçmeli.</p>
    ${labLink ? `<p class="anim-lab"><a class="btn btn-primary" href="/lab/deneyler/${bench}.html">${icon('play')}Deneyi kendin yap</a><span class="hint">Aynı konuyu 3B deneyde kendi ellerinle dene.</span></p>` : ''}
  </section>`;
}

export function wireAnlatim(root) {
  root.querySelectorAll('.anim-player').forEach((box) => {
    const id = box.dataset.anim;
    const frame = box.querySelector('.anim-frame');
    const model=box.querySelector('[data-anim-mode="3b"]')
    const flat=box.querySelector('[data-anim-mode="2b"]')
    frame.addEventListener('load',()=>{
      if(model.getAttribute('aria-pressed')!=='true')return
      const page=frame.contentDocument
      if(page?.URL==='about:blank'||(page&&page.location.pathname===anlatimSrc(id,'2b')))return
      if(page?.getElementById('sahne3d')&&frame.contentWindow.DUNYA){
        page.querySelector('#sahne3d canvas')?.addEventListener('webglcontextlost',()=>flat.click(),{once:true})
      }else if(box.isConnected){
        flat.click()
      }
    })
    box.querySelectorAll('[data-anim-mode]').forEach((b) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      box.querySelectorAll('[data-anim-mode]').forEach((x) => {
        x.setAttribute('aria-pressed',String(x===b))
        x.classList.toggle('btn-primary',x===b)
        x.classList.toggle('btn-quiet',x!==b)
      });
      frame.src = anlatimSrc(id, b.dataset.animMode);
    }));
  });
}
