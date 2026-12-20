'use strict'
const materials = {
  K1: {
    title: 'Eş parçalar',
    subject: 'Matematik',
    goal: 'Taralı kısmı kesirle göster.',
    source:
      'Bir bütün eş parçalara ayrıldığında payda toplam eş parça sayısını, pay seçilen parça sayısını gösterir.',
    questions: ['Taralı kısmı hangi kesir gösterir?', 'Yeni şekilde taralı kısmı hangi kesir gösterir?'],
    shapes: [
      [1, 1, 0, 1],
      [0, 1, 0, 1, 0],
    ],
    options: [
      ['1/4', '4/3', '3/4', '1/3'],
      ['3/5', '2/3', '5/2', '2/5'],
    ],
    answers: ['3/4', '2/5'],
    card: 'Soruda hangi bölümü göstermemiz isteniyor? İki eş parçadan birini seçtiğimizde 1/2 elde ederiz. Şimdi dört eş parçanın üçünü seçmeyi dene.',
  },
  F1: {
    title: 'Bitkinin bölümleri',
    subject: 'Fen Bilimleri',
    goal: 'Tarif edilen bölümü bul.',
    source: 'Bu örnekte kök toprağın içinde, gövde toprak üstünde yapraklara uzanıyor.',
    questions: ['Toprağın içindeki bölümün adını seç.', 'Yapraklara uzanan bölümün adını seç.'],
    options: [
      ['Yaprak', 'Kök', 'Gövde'],
      ['Kök', 'Yaprak', 'Gövde'],
    ],
    answers: ['Kök', 'Gövde'],
    card: 'Bir bitkide toprağın altındaki ve üstündeki bölümleri karşılaştır. Hangi bölüm bitkiyi toprağa bağlıyor?',
  },
  D1: {
    title: 'Ana fikir',
    subject: 'Türkçe',
    goal: 'Metnin ana düşüncesini kendi sözlerinle anlat.',
    source:
      'Ada kitabını bitirdi. Kitabı sınıf rafına bıraktı. Hafta boyunca üç arkadaşı da aynı kitabı okudu.',
    questions: ['Metnin ana düşüncesi nedir?', 'Yeni metnin ana düşüncesi nedir?'],
    passages: [
      'Ada kitabını bitirdi. Kitabı sınıf rafına bıraktı. Hafta boyunca üç arkadaşı da aynı kitabı okudu.',
      'Ali fazla tohumlarını komşularına verdi. Yazın sokaktaki birçok bahçede çiçekler açtı.',
    ],
    answers: ['Paylaşmak kitabı daha çok kişiye ulaştırır.', 'Paylaşmak başkalarına da fayda sağlar.'],
    card: 'Olayların ortak sonucunu düşün. Metnin başından sonuna kadar ne değişti?',
  },
}
for (const [id, m] of Object.entries(materials)) Object.assign(m, { id, version: 1 })
function task(m, i) {
  return {
    title: m.title,
    subject: m.subject,
    id: m.id,
    version: m.version,
    goal: m.goal,
    question: m.questions[i],
    shape: m.shapes?.[i],
    options: m.options?.[i],
    passage: m.passages?.[i],
  }
}
module.exports = { materials, task }
