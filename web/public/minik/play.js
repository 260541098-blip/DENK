export const games=[
 ['pati','Pati','Renkler','red','Birlikte aynı renkte iki şey bulup yan yana koyun. Renkleri ayırt etmek zorsa üzerlerindeki işaretleri karşılaştırın.'],
 ['pof','Pof','Sayılar','apple','Sofrada birlikte üç kaşık sayın. Bir kaşık daha getirince kaç tane olduğunu parmaklarınızla gösterin.'],
 ['bilge','Bilge','Hayvanlar','cat','Biriniz bir hayvanın hareketini taklit etsin. Diğeriniz tahmin etsin. Sonra rolleri değişin.'],
 ['tosbi','Tosbi','Şekiller','triangle','Evinizde daireye ve dikdörtgene benzeyen eşyalar arayın. Kenarlarını parmağınızla havada çizin.'],
 ['buz','Buz','Sesler','music','Birlikte bir hayvan sesi çıkarın. Sırayla hangi hayvan olduğunu hareketlerle anlatın.'],
 ['bal','Bal','Duygular','heart','Bugün sizi sevindiren bir anı anlatın. Çocuğunuz isterse kendi duygusunu yüzüyle göstersin.']
].map(([id,name,title,token,family])=>({id,name,title,token,family}))
export const colors={
 red:['Kırmızı','kalp','apple'],blue:['Mavi','yıldız','ball'],yellow:['Sarı','güneş','sun'],
 green:['Yeşil','yaprak','tree'],purple:['Mor','ay','moon'],orange:['Turuncu','çiçek','flower']
}
export const animals={
 cat:['Kedi','Miyav','Bıyıklarım var. Yumuşak patilerimle yürür, miyavlarım. Ben kimim?','Sivri kulaklı, bıyıklı dostumuza bak.'],
 dog:['Köpek','Hav hav','Kuyruğumu sallarım. Havlayarak selam veririm. Ben kimim?','Hav hav diyen dostumuzu bul.'],
 sheep:['Koyun','Mee','Kıvırcık yünlerim var. Çayırda otlarım. Ben kimim?','Yünü bulut gibi görünen dostumuza bak.'],
 cow:['İnek','Möö','Çiftlikte yaşarım. Süt veririm ve möö derim. Ben kimim?','Benekleri olan büyük dostumuzu ara.'],
 bird:['Kuş','Cik cik','İki kanadım ve küçük bir gagam var. Dallarda öterim. Ben kimim?','Kanatlarıyla dalda duran minik dostu bul.']
}
export const shapes={
 circle:['Daire','Hiç köşem yok, yuvarlağım.'],
 square:['Kare','Dört kenarım var. Hepsi aynı uzunlukta.'],
 triangle:['Üçgen','Üç köşem ve üç düz kenarım var.'],
 star:['Yıldız','Beş sivri ucum var.'],
 heart:['Kalp','Üstümde iki yuvarlak çıkıntı, altta tek bir uç var.'],
 rectangle:['Dikdörtgen','İki uzun, iki kısa kenarım var.']
}
export const feelings={happy:'Mutlu',sad:'Üzgün',surprised:'Şaşkın',angry:'Kızgın',scared:'Korkmuş',calm:'Sakin'}
export const stories=[
 [
 ['ball','happy','Bal, çok sevdiği topu buldu. Gülümseyip zıpladı. Bal nasıl hissediyor?','Kocaman bir gülümseme ara.','Bal sevinçle topunu arkadaşına gösterdi.'],
 ['tree','sad','Top çalılara kaçtı. Bal’ın gözleri doldu. Şimdi nasıl hissediyor?','Gözlerinde yaş olan yüze bak.','Bal üzüldüğünü söyledi. Arkadaşı onu dinledi.'],
 ['butterfly','surprised','Topu birlikte buldular. Üstünde bir kelebek vardı! Bal’ın gözleri kocaman açıldı. Nasıl hissetti?','Kaşları yukarı kalkmış, ağzı açık yüzü ara.','Bal şaşırdı. Kelebeğin uçuşunu birlikte izlediler.']
 ],[
 ['box','angry','Bal’ın kutulardan yaptığı kule yıkıldı. Kaşlarını çattı. “Kızdım!” dedi. Hangi yüz onu anlatıyor?','Kaşlarını çatmış yüze bak.','Kızmak da doğal. Bal biraz durup dinlendi.'],
 ['cloud','scared','Birden gök gürledi. Bal ürküp annesine sarıldı. Hangi yüz onu anlatıyor?','Ürkmüş görünen yüzü bul.','Bal korktuğunu anlattı. Annesi yanında kaldı.'],
 ['flower','calm','Yağmur dindi. Bal çiçeğini kokladı. Gözlerini kapatıp rahatladı. Şimdi nasıl hissediyor?','Gözlerini kapatmış, rahat görünen yüzü bul.','Bal sakinleşti. Annesiyle yeniden kule kurdu.']
 ]]
export const words=['Sıfır','Bir','İki','Üç','Dört','Beş']
export const common={
 hello:'Minik Denk’e hoş geldin! Bir arkadaşına dokun. Birlikte oynayın.',
 intro:'Pati ile renkler. Pof ile sayılar. Bilge ile hayvanlar. Tosbi ile şekiller. Buz ile sesler. Bal ile duygular.',
 again:'Bir daha bakalım.',listen:'Sesi dinle. Hangi hayvanı duydun?',
 finish:'Üç yıldız topladın! Şimdi biraz hareket zamanı.',
 color:'Aynı renkteki balonu bul.',shape:'Aynı şekli bul.',
 count:'Birlikte sayalım. Kaç elma var?',next:'Devam etmek için yıldızına dokun.',
 pair:'İki seçenek kaldı. Birlikte deneyelim.',match:'İkisi aynı!',yes:'Buldun!',sound:'Sesi bir daha dinle.',
}
export const label=(id,k)=>({pati:colors[k]?.[0],pof:words[k],bilge:animals[k]?.[0],tosbi:shapes[k]?.[0],buz:animals[k]?.[0],bal:feelings[k]})[id]
export const colorHint=k=>'Üzerinde '+colors[k][1]+' olan balonu bul.'
export const sayColor=k=>colors[k][0]+' balon nerede?'
export const numberHint=k=>words.slice(1,+k+1).join('. ')+'.'
export const sayShape=k=>shapes[k][0]+' nerede?'
export const complete=(id,k)=>label(id,k)+'.'
export function audioLines(){
 const list=[...Object.values(common),...games.flatMap(g=>[g.family,g.name+'. '+g.title+'.'])]
 for(const k in colors)list.push(colorHint(k),sayColor(k),complete('pati',k))
 for(const k in shapes)list.push(shapes[k][1],sayShape(k),complete('tosbi',k))
 for(const k in animals)list.push(animals[k][2],animals[k][3],complete('bilge',k))
 for(let i=1;i<=5;i++)list.push(numberHint(i),complete('pof',i))
 for(const s of stories.flat())list.push(...s.slice(2),complete('bal',s[1]))
 return [...new Set(list)]
}
