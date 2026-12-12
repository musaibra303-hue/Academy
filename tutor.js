import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2'
env.allowLocalModels=false
env.backends.onnx.wasm.numThreads=1
let model
self.onmessage=async({data:{question,context}})=>{
 try{
 model??=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{device:'wasm',dtype:'q4',progress_callback:e=>{
 if(e.status==='progress'&&e.total>20000000)postMessage({progress:'تحميل النموذج المحلي '+Math.round(e.progress)+'٪'})
 }})
 postMessage({progress:'أعدّ الشرح على جهازك…'})
 const messages=[{role:'system',content:'أنت معلم للصف الثاني المتوسط. أجب بالعربية عن السؤال التعليمي باختصار مع خطوات ومثال من الدرس. إن لم تعرف قل لا أعرف. الدرس:\n'+context},{role:'user',content:question}]
 const out=await model(messages,{max_new_tokens:230,do_sample:false})
 const response=out[0].generated_text
 postMessage({answer:'جواب آلي قابل للخطأ — '+(typeof response==='string'?response:response.at(-1).content)})
 }catch{postMessage({answer:'تعذّر تشغيل النموذج. تحقق من الاتصال والمساحة المتوفرة أو استخدم المثال المشروح.'})}
}