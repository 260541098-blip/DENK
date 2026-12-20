// node sunum/yayin.mjs <boş-çıktı-klasörü> [ffmpeg-yolu]
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

if (!process.argv[2]) throw Error('Çıktı için yeni bir klasör belirtin.');
const out = resolve(process.argv[2]);
mkdirSync(out, {recursive:true});
if (readdirSync(out).length) throw Error('Çıktı klasörü boş olmalı.');
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const posters = 'MEKA-Genclik-Denk-Temalar/01-Gokyuzu';
for (const dir of ['videolar','slayt',posters]) mkdirSync(join(out,dir),{recursive:true});
for (const file of ['sunum.css','slayt/logo.svg','slayt/OFL.txt',
    'slayt/lexend-latin.woff2','slayt/lexend-latin-ext.woff2',
    ...Array.from({length:23},(_,i)=>'slayt/'+String(i+1).padStart(2,'0')+'.webp'),
    posters+'/01-Problemler-Gokyuzu-4K.png',posters+'/02-Cozumler-Gokyuzu-4K.png']) {
  copyFileSync(file,join(out,file));
}
const film = 'videolar/Denk-Tanitim-Filmi-Ayni-Ders-Herkes-Icin.mp4';
execFileSync(process.argv[3]||'ffmpeg',['-loglevel','error','-i',film,'-vf','scale=1280:-2,fps=20',
  '-c:v','libx264','-threads','6','-crf','25','-preset','medium','-pix_fmt','yuv420p',
  '-c:a','aac','-b:a','96k','-movflags','+faststart',join(out,film)]);

// Sunucu kısmi video isteğine de dosyanın tamamını döndürüyor.
// Filmi ilk seçimde bir kez indirerek zaman çubuğunda her noktayı erişilebilir yap.
function prepareFilm(path) {
  if (video.src) return;
  if (!prepareFilm.pending) {
    prepareFilm.pending = fetch(path).then(response=>{
      if (!response.ok) throw Error('HTTP '+response.status);
      return response.blob();
    }).then(blob=>{
      video.src=URL.createObjectURL(blob);
      if(!video.hidden) $('#warning').hidden=true;
    }).catch(()=>{
      prepareFilm.pending=null;
      if(!video.hidden) warn('Film yüklenemedi. Yeniden denemek için “Tanıtım filmi” düğmesine basın.');
    });
  }
  warn('Tanıtım filmi yükleniyor…');
}
for (const file of ['index.html','sunum.js']) {
  let source = readFileSync(file,'utf8').split('\n').filter(line=>!line.includes('soylesi')).join('\n');
  if(file==='sunum.js') {
    const load="if (video.getAttribute('src')!==path) video.src=path;";
    if (!source.includes(load)) throw Error('Film yükleyicisini kontrol edin.');
    source = source.replace(load,'prepareFilm(path);')+'\n'+prepareFilm.toString()+'\n';
  }
  if (/Ogretmen-Roportaji|röportaj/i.test(source)) throw Error('Ekip içeriği yayımlanamaz.');
  writeFileSync(join(out,file), source);
}
