// Depo kökünden: node belgeler/dogrula.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons} from '../web/public/lab/lessons.js';
import {calcFotosentez} from '../web/public/lab/physics.js';
import study from '../okul/lib/study.js';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const {setler} = json('../okul/data/mufredat/soru-bankasi.json');
const ids = setler.flatMap(set => set.sorular.map(q => q.id));
assert.deepEqual([...new Set(setler.map(set => Number(set.sinif)))].sort(), [1,2,3,4,5,6,7,8]);
assert.equal(new Set(setler.map(set => set.ders)).size, 46);
assert.equal(ids.length, 1795);
assert.equal(new Set(ids).size, ids.length);
assert.equal(Object.keys(lessons).length, 12);
assert.equal(json('../web/public/oer-data.json').length, 16);
console.log('İçerik doğrulandı. 8 sınıf, 46 ders adı, 1.795 ayrı soru, 12 deney, 16 açık kaynak.');

// Aynı öğrencinin A konusunda bir yanlışı ve bir boşu, B konusunda bir yanlışı var.
const attempts = [
  ['A.1','wrong'], ['A.2','blank'], ['B.1','wrong'], ['C.1','partial']
];
function plan() {
  const practiceLogs = attempts.map(([bankId,result],i) => ({
    studentNo:1, bankId, theme:bankId[0], result,
    at:new Date(Date.UTC(2026,0,1,i)).toISOString()
  }));
  const env = {
    db:{submissions:[],practiceLogs},
    mods:{curriculum:{loadBank:()=>({setler:[]})}}
  };
  return study.studyPlan(env,1).tasks.map(t => [t.theme,t.score]);
}
assert.deepEqual(plan(), [['A',5],['B',3],['C',1]]);
attempts.push(['A.1','correct']);
assert.deepEqual(plan(), [['B',3],['A',2],['C',1]]);
console.log('Mentör doğrulandı. A.1 düzeltilince A konusunun puanı 5’ten 2’ye indi ve B öne geçti.');

const rate = light => calcFotosentez({light,dist:20,temp:25,co2:2}).rate;
assert.deepEqual([rate(20),rate(70)], [13,43]);
console.log('Fotosentez doğrulandı. %20 ve %70 ışıkta sırasıyla 13 ve 43 kabarcık/dk.');
