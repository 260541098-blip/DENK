(()=>{
  const el=id=>document.getElementById(id)
  const tour=el('tour')
  const pages=[
    ['Öğrenci olarak başla','Öğrenci kartına dokun ve listeden adını seç. Ödevlerim bölümünde bekleyen çalışmalarını bulabilirsin. Bir soruda takılırsan “Yardıma ihtiyacım var” düğmesine bas.'],
    ['Öğretmen olarak ders hazırla','Öğretmen panelinde “Ders hazırla” ile bir konu seç. Sınıfım bölümünden öğrencilerin çalışmalarını izle. Gelen kutusundan yardım isteklerini yanıtla.'],
    ['Veli olarak gelişimi izle','Veli kartından bir hesap seç. Tamamlanan ödevleri ve öğretmen notlarını incele. “Öğretmene mesaj” ile soru sorabilirsin.']
  ]
  let index=0
  function show(i){
    index=i
    el('step').textContent='Kısa tur · '+(i+1)+' / '+pages.length
    el('tour-title').textContent=pages[i][0]
    el('tour-text').textContent=pages[i][1]
    el('prev').disabled=!i
    el('next').textContent=i===pages.length-1?'Rol seç':'İleri →'
    if(!document.documentElement.classList.contains('calm')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
      el('tour-title').parentElement.animate([{opacity:0,transform:'translateX(14px)'},{opacity:1,transform:'none'}],{duration:230})
  }
  el('tour-start').onclick=()=>{tour.showModal();show(0)}
  el('next').onclick=()=>index===pages.length-1?tour.close():show(index+1)
  el('prev').onclick=()=>show(index-1)
})()
