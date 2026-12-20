// The sketch and its plain-language equivalent always travel together.
const diagrams=[
 ['3 kırmızı ve 2 yeşil elma. Toplam 5 elma.','ثلاث تفاحات حمراء وتفاحتان خضراوان، أي خمس تفاحات.','3 + 2 = 5'],
 ['Üç saksının her birinde dört tohum, toplam on iki tohum.','في كل من ثلاثة أصص أربع بذور. المجموع اثنتا عشرة.','4 + 4 + 4 = 12'],
 ['Sekiz kutunun ilk ikisi boyalı.','مربعان ملونان من أصل ثمانية.','2 / 8'],
 ['25 kitabın 6 tanesi, 100 kitabın 24 tanesi ile aynı oranda.','ستة من 25 تعادل 24 من 100.','6 / 25 = 24 / 100'],
 ['Islak tahta üzerindeki su tanecikleri yukarıda havaya karışıyor.','يتصاعد بخار الماء من سطح اللوح إلى الهواء.','Su → Su buharı'],
 ['Bir daire içindeki iğne kuzey ve güney doğrultusunda.','إبرة البوصلة تتجه نحو الشمال والجنوب.','Kuzey ↕ Güney'],
 ['Hilalden dolunaya doğru Ay’ın daha geniş bir bölümü aydınlık görünüyor.','يزداد الجزء المضيء الذي نراه من الهلال إلى البدر.','Hilal → Dolunay'],
 ['Güneş ışığı yapraklara düşüyor. Bitki ışık enerjisiyle besin üretiyor.','تصل أشعة الشمس إلى الورق فيصنع النبات غذاءه.','Işık + Su + Karbondioksit'],
 ['Elma sözcüğünün ilk ve son harfi ünlü.','الحرف الأول والأخير من elma حرفا علة.','E · l · m · a'],
 ['Kelebek üç parçada okunuyor.','تُقرأ الكلمة في ثلاثة مقاطع.','Ke · le · bek'],
 ['İki farklı sözcük aynı rengi gösteriyor.','كلمتان للون نفسه.','Al = Kırmızı'],
 ['Açık ve kapalı karşıt anlamlı iki sözcük.','كلمتان متعاكستان في المعنى.','Açık ↔ Kapalı'],
 ['Havalara uçmak, çok sevinmek anlamına geliyor.','يدلّ التعبير على شدة الفرح.','Havalara uçmak → Sevinmek'],
 ['Mavi kelimesi çantanın rengini anlatıyor.','تصف كلمة mavi لون الحقيبة.','Mavi + Çanta'],
 ['Sessizce sözcüğü nasıl sorusuna yanıt veriyor.','تجيب كلمة sessizce عن سؤال كيف.','Nasıl? → Sessizce'],
 ['Sıcak çorba gerçek, sıcak karşılama mecaz anlam taşıyor.','حرارة الحساء حقيقية ودفء الترحيب مجازي.','Çorba ≠ Karşılama']
]
export const describe=(c,ar=false)=>c.visual||diagrams[c.figure][ar?1:0]
const symbols=['✦','×','⅛','%','◯','✥','☽','❧','Ee','Ke','Aa','↔','!','Aa','?','Aa']
export function cover(c){
 const n=c.figure
 const color=['#ffbc58','#71d7c1','#a7b3ff','#ff9e91'][n%4]||'#71d7c1'
 const glyph=escFirst(symbols[n]||c.subject)
 return `<svg aria-hidden="true" width="60" height="70" viewBox="0 0 60 70"><g transform="rotate(-6 30 35)" stroke="#20345b" stroke-width="2" stroke-linejoin="round"><rect x="7" y="6" width="45" height="56" rx="6" fill="${color}"/><path d="M15 6v48" opacity=".5"/><path fill="#fff" d="M52 54H13q-7 4 0 8h39Z"/><path d="M37 58v10l5-3 5 3V58" fill="#f57b65"/><path d="M21 16h22M21 45h14" opacity=".42" stroke-linecap="round"/></g><text x="31" y="37" text-anchor="middle" font-weight="700" fill="#20345b" font-size="19">${glyph}</text></svg>`
}
function escFirst(s){return s.replace(/[^\p{L}✦×⅛%◯✥☽❧↔!?]/gu,'').slice(0,2)}
export function picture(c,ar,esc){
 const n=c.figure,rep=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('')
 const sun='<circle cx="60" cy="33" r="21" fill="#ffc345"/>'
 const images=[
  rep(5,i=>`<g transform="translate(${40+i*55} 49)"><path d="M0-14v-9l8-6"/><path d="M0-13C-28-24-26 19-8 20H8C26 19 28-24 0-13Z" fill="${i<3?'#ff847a':'#78ca82'}"/></g>`),
  rep(3,i=>`<g transform="translate(${63+i*94} 27)"><path d="M-28 13h56l-6 35h-44Z" fill="#fa9e65"/>${rep(4,k=>`<ellipse fill="#dba346" rx="4" ry="6" cx="${13*k-19}"/>`)}</g>`),
  rep(8,i=>`<rect x="${18+36*i}" y="20" width="32" height="45" rx="4" fill="${i<2?'#4bc8a7':'#fff'}"/>`),
  rep(25,i=>`<rect x="${12+12*i}" width="9" y="18" height="51" rx="2" fill="${i<6?'#fd9669':'#b0c7ed'}"/>`),
  '<path fill="#5fa992" d="M20 60h280v17H20Z"/>'+rep(5,i=>`<path d="M${60+50*i} 51q-8-6 0-16t0-17m-7 10 7-10 10 7" stroke="#307bb5" stroke-width="4"/>`),
  '<circle cx="160" cy="44" r="39" fill="#ffdc85"/><circle cx="160" cy="44" r="32" fill="#fff"/><path fill="#ee7777" d="M160 14l-9 30h18Z"/><path fill="#77acce" d="M160 74l-9-30h18Z"/>',
  rep(4,i=>`<g transform="translate(${46+75*i} 42)"><circle r="27" fill="#233457"/><path fill="#ffdf84" d="M0-27A27 27 0 0 1 0 27A${[16,0,13,27][i]} 27 0 0 ${i>1?1:0} 0-27"/></g>`),
  sun+'<path fill="#6bcc8b" d="M160 65Q105 64 105 13q55 0 55 52M160 56q7-48 62-46-10 45-62 46"/><path d="M160 82V54l29-25m-29 34-29-29M82 28l21 8m-8-9 8 9-12 3"/>'
 ]
 if(!Number.isInteger(n))return `<figure><div class="ol-drawing ol-concept" dir="ltr" aria-hidden="true"><b>${esc(c.tr[0])}</b>↓<strong>${esc(c.tr[5])}</strong></div><figcaption dir="auto">${esc(describe(c,ar))}</figcaption></figure>`
 const text=diagrams[n]?.[2]||c.tr[5]
 const drawing=images[n]?`<svg viewBox="0 0 320 86" width="320" aria-hidden="true" stroke="#24355b" stroke-width="2" stroke-linejoin="round" fill="none">${images[n]}</svg>`:''
 return `<figure><div class="ol-drawing" dir="ltr" aria-hidden="true">${drawing}<strong>${esc(text)}</strong></div><figcaption>${esc(describe(c,ar))}</figcaption></figure>`
}
