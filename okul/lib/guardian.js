'use strict'
// Only the submitted conversation travels to the local model. No school records.
let busy = false
module.exports = async function guardian(body, res, json) {
  const q = body?.question
  if (typeof q !== 'string' || !q.trim() || q.length > 500) return json(res,400,{error:'question'})
  const {diagnosisRequest,redirectMessage}=await import('../public/js/learning.js')
  if (diagnosisRequest(q)) return json(res,200,{answer:redirectMessage,guided:true})
  if (busy) return json(res,429,{error:'busy'})
  busy = true
  const abort = new AbortController()
  res.once('close',()=>abort.abort())
  try {
    const messages = [{role:'system',content:'Sen Denk uygulamasında '+(body.assistant==='simsek'?'Şimşek':'Bronz Muhafız')+' adlı öğrenci dostu ders yardımcısısın. Öğrenciye veya başkasına teşhis koyma, hastalık, engel ya da yaşadığı güçlüğün tıbbi nedenini tahmin etme. Bu yönde bir talep gelirse yalnızca öğrencinin belirttiği öğrenme ihtiyacına yönelik erişilebilirlik seçeneklerini öner. Sağlık bilgisi isteme. Yalnızca eğitim, öğrenme ve genel kültür sorularına yaşa uygun Türkçe yanıt ver. Sade metinle en fazla üç kısa cümle yaz. Somut örnek ver. Ödevde ipucu ver. Kişisel bilgi isteme. Tehlikeli talimat verme. Emin değilsen öğretmene yönlendir. Okul kayıtlarına erişimin yok. Öğrenci Ödevlerim, Soru çöz, Deney yap ve Diğer sekmelerini kullanır. Öğretmen Ders hazırla ile başlar. Veli Öğretmen notları bölümünü kullanır.'}]
    if (typeof body.lastQ==='string' && typeof body.lastA==='string' && !diagnosisRequest(body.lastQ) && !diagnosisRequest(body.lastA))
      messages.push({role:'user',content:body.lastQ.slice(0,300)},{role:'assistant',content:body.lastA.slice(0,450)})
    messages.push({role:'user',content:q})
    const response=await fetch('http://127.0.0.1:11434/api/chat',{
      method:'POST',headers:{'Content-Type':'application/json'},
      signal:AbortSignal.any([abort.signal,AbortSignal.timeout(55000)]),
      body:JSON.stringify({model:process.env.GUARDIAN_MODEL||'qwen3.5:9b-q4_K_M',messages,stream:false,think:false,options:{num_ctx:2048,num_predict:180,temperature:0.25}})
    })
    if (!response.ok) throw Error()
    const data=await response.json()
    const answer=data.message?.content?.trim()
    if(!answer || data.done_reason==='length') throw Error()
    if (diagnosisRequest(answer)) return json(res,200,{answer:redirectMessage,guided:true})
    return json(res,200,{answer})
  } catch {
    if(!res.destroyed) return json(res,503,{error:'unavailable'})
  } finally { busy=false }
}
