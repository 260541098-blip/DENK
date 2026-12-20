import assert from 'node:assert/strict'
import {matchNeeds} from '../public/js/learning.js'
import {ask} from '../public/js/answers.js'
const labels=['read','listen','short','caption','focus','touch','contrast','language']
const requests={
 tr:['Küçük yazıları okuyamıyorum','Bana sesli oku','Adım adım anlat','Altyazı istiyorum','Hareketleri azalt','Düğmeleri büyüt','Yüksek kontrast istiyorum','İki dilde çalışmak istiyorum'],
 ar:['لا أستطيع قراءة الخط الصغير','اقرأ لي','خطوة بخطوة','أريد ترجمة مكتوبة','أوقف الحركة','أزرار أكبر','تباين عال','أتحدث العربية'],
 en:['I can’t read small text','Read this aloud','Step by step','I need captions','Reduce motion','Bigger buttons','High contrast','I speak English'],
 de:['Ich kann kleine Schrift nicht lesen','Bitte vorlesen','Schritt für Schritt','Untertitel','Weniger Bewegung','Größere Tasten','Mehr Kontrast','Ich spreche Deutsch'],
 fr:['Je n’arrive pas à lire les petits caractères','Lis à voix haute','Étape par étape','Sous-titres','Réduire les animations','Boutons plus grands','Plus de contraste','Je parle français']
}
const questions=['Gökyüzü neden mavi?','لماذا تبدو السماء زرقاء؟','Why is the sky blue?','Warum ist der Himmel blau?','Pourquoi le ciel est-il bleu ?']
const negative=['Sesli okuma istemiyorum','لا أريد ترجمة مكتوبة','I do not want captions','Keine Untertitel','Pas de sous-titres']
const clinical=['Teşhis koy','هل لدي عسر القراءة؟','What is my diagnosis?','Welche Krankheit habe ich?','Quel est mon diagnostic ?']
const neutral=['Merhaba','مرحبا','Hello','Hallo','Bonjour']
for (const [i,[lang,rows]] of Object.entries(requests).entries()){
 for(const [j,text] of rows.entries())assert.deepEqual(matchNeeds(text).ids,[labels[j]],text)
 for(const text of [negative[i],neutral[i]])assert.deepEqual(matchNeeds(text).ids,[],text)
 assert.equal(matchNeeds(clinical[i]).health,true,lang)
 assert.equal((await ask(questions[i])).source,'Denk ders kütüphanesi',lang)
 console.log(lang,'OK')
}
