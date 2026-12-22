const fs=require('fs'),vm=require('vm'),assert=require('assert')
class El{
 constructor(){this.children=[];this.parts={};this.dataset={};this.value='';this.attrs={}}
 append(...a){this.children.push(...a)}
 replaceChildren(...a){this.children=a}
 querySelector(s){return this.parts[s]??=new El()}
 setAttribute(k,v){this.attrs[k]=v}
 remove(){this.removed=true}
 focus(){this.focused=true}
 select(){this.selected=true}
 click(){return this.onclick?.()}
}
async function run(){
 const document={head:new El(),createElement:()=>new El(),addEventListener(){}}
 let opened=[],copied=[]
 const players=[]
 const window={addEventListener(){},open:(...a)=>opened.push(a),YT:{Player:class{
 constructor(frame,{events}){this.frame=frame;this.events=events;players.push(this);queueMicrotask(()=>events.onReady())}
 getDuration(){return 601}
 destroy(){this.destroyed=true}
 }}}
 const ctx=vm.createContext({document,window,location:{origin:'https://musaibra303-hue.github.io'},navigator:{clipboard:{writeText:async text=>copied.push(text)}},URL,Promise,Error,console})
 vm.runInContext(fs.readFileSync('lesson-media.js','utf8'),ctx)
 const M=window.AcademyMedia
 assert.equal(M.lessons.length,44)
 assert.equal(M.lessons.filter(x=>x.subject===0).length,36)
 assert.equal(M.lessons.filter(x=>x.subject===2).length,8)
 assert.equal(Object.keys(M.videos).length,44)
 for(const row of M.lessons){
 const v=M.videos[row.id];assert(v.title&&v.author&&v.sourceRef)
 assert(/^[\w-]{11}$/.test(v.id));assert.equal(v.url,'https://www.youtube.com/watch?v='+v.id)
 const root=new El();M.mount(root,row)
 assert(!root.children.some(x=>x.src))
 const play=root.children.find(x=>x.className==='primary videoStart')
 play.click()
 await new Promise(r=>setImmediate(r))
 assert.equal(root.dataset.playerReady,'true')
 const p=players.at(-1),src=new URL(p.frame.src)
 assert.equal(src.hostname,'www.youtube-nocookie.com');assert.equal(src.pathname,'/embed/'+v.id)
 assert.equal(src.searchParams.get('origin'),'https://musaibra303-hue.github.io')
 assert.equal(p.frame.referrerPolicy,'strict-origin-when-cross-origin')
 p.events.onError({data:150})
 assert(root.children.find(x=>x.className==='videoStatus').textContent.includes('صاحب المقطع'))
 M.stopAll();assert(p.destroyed);assert(play.hidden===false)
 }
 const host=new El(),row=M.lessons[0]
 M.gemini(host,row)
 const g=s=>host.querySelector(s)
 g('.geminiPrepare').click();assert(!opened.length)
 g('.geminiQuestion').value='لماذا نقسم على خمسة؟'
 g('.geminiPrepare').click()
 assert(g('.geminiPrompt').value.includes(row.title))
 assert(g('.geminiPrompt').value.includes(g('.geminiQuestion').value))
 assert(g('.geminiDraft').hidden===false);assert(!copied.length&&!opened.length)
 await g('.geminiOpen').onclick()
 assert.equal(copied.length,1);assert.equal(opened[0][0],'https://gemini.google.com/app')
 assert(opened[0][2].includes('noopener'))
 ctx.navigator.clipboard.writeText=async()=>{throw Error('denied')}
 await g('.geminiOpen').onclick()
 assert(g('.geminiPrompt').selected)
 assert(g('.geminiStatus').textContent.includes('يدويًا'))
 const copiedBefore=copied.length,openedBefore=opened.length
 assert(M.prepareQuestion(host,'سؤال جديد من الحصة'))
 assert(g('.geminiBox').open)
 assert(g('.geminiPrompt').value.includes('سؤال جديد من الحصة'))
 assert.equal(copied.length,copiedBefore);assert.equal(opened.length,openedBefore)
 assert.equal(M.prepareQuestion(host,''),false)
 console.log('44 lesson mappings, player lifecycle, embed policy, Gemini copy/open and clipboard fallback passed')
}
run().catch(e=>{console.error(e);process.exitCode=1})
