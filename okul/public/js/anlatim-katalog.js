// Hazır animasyonlu konu anlatımları (videolar.zip, 19 Aralık 2026) ve bunlara bağlı 3B deneyler.
// Anlatım dosyaları: /anlatim/<id>.html (2B) ve /anlatim/3b/<id>.html (3B, yerel three.js).
// Senaryolar yapay zekâ ile hazırlandı; öğretmen sınıfta kullanmadan önce gözden geçirmeli.
// Sunucu tarafındaki izinli liste: lib/classroom.js → ANIM_IDS. İkisi birlikte güncellenmeli.
export const ANLATIMLAR = [
  {
    id: 'VID-ORT-FEN-5', lab: 'ay',
    title: 'Ay neden şekil değiştiriyor? Ay’ın evreleri',
    ders: 'Fen Bilimleri', sinif: 5, sure: '3 dk',
    kazanim: 'FB.5.1.2. · FB.5.1.3. Ay’ın hareketleri ve evreleri',
  },
  {
    id: 'VID-ILK-FEN-3', lab: 'madde',
    title: 'Katı mı, sıvı mı, gaz mı? Maddenin hâlleri',
    ders: 'Fen Bilimleri', sinif: 3, sure: '3 dk',
    kazanim: 'FB.3.4.1. · FB.3.4.2. Maddeleri hâllerine göre sınıflandırma, karışımları ayırma',
  },
  {
    id: 'VID-ORT-MAT-7', lab: 'terazi',
    title: 'Denklem bir terazidir: birinci dereceden denklem çözme',
    ders: 'Matematik', sinif: 7, sure: '3 dk',
    kazanim: 'MAT.7.2.2. Birinci dereceden bir bilinmeyenli denklem',
  },
  {
    id: 'VID-ILK-MAT-2', lab: 'carpma',
    title: 'Çarpma nedir? Aynı sayıyı tekrar tekrar toplamak',
    ders: 'Matematik', sinif: 2, sure: '3 dk',
    kazanim: 'MAT.2.2.4. · MAT.2.2.5. Çarpmayı tekrarlı toplamayla anlama',
  },
];
export const anlatimById = (id) => ANLATIMLAR.find((a) => a.id === id) || null;
export const anlatimSrc = (id, mode = '3b') => (anlatimById(id) ? (mode === '3b' ? `/anlatim/3b/${id}.html` : `/anlatim/${id}.html`) : null);
