import test from 'node:test';
import assert from 'node:assert/strict';
import { matchNeeds, needs } from '../public/js/learning.js';

test('Beyan edilen tercihleri tanır, çelişen veya belirsiz cümlede önermez',()=>{
  for(const [text,ids] of [
    ['Okurken satırları kaçırıyorum ve dikkatim dağılıyor',['read','focus']],
    ['Küçük yazıları okuyamıyorum',['read']], ['Geniş aralık istemiyorum',[]],
    ['Arapça konuşuyorum',['language']],['Türkçem yeterli değil',['language']],
    ['Sesleri duyamıyorum',['caption']],['Sesli okuma istemiyorum ve yazıyı büyüt',['read']],
    ['Daha küçük yazı istiyorum',[]],['Matematikte zorlanıyorum',[]],['',[]],
    ['Düğmeler çok küçük',['touch']],['Renkleri ayırt edemiyorum',['contrast']],
    ['Adım adım anlat',['short']],['Soruları sesli oku',['listen']]
  ])assert.deepEqual(matchNeeds(text).ids,ids,text);
  assert.equal(matchNeeds('Arapça konuşuyorum').lang,'ar');
  assert.equal(needs.length,8);
});
test('Klinik ifadelerden destek veya tanı çıkarmaz',()=>{
  for(const text of ['Bende disleksi var mı?','DEHB miyim?', 'Bana teşhis koy', 'Otizm olabilir mi?', 'Ne hastalığım var?', 'What is my diagnosis?']){
    assert.deepEqual(matchNeeds(text),{ids:[],health:true},text);
  }
});
