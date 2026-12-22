// Runs with Node.js from repository root. Uses a simulated DOM and Firebase, not a browser.
const fs=require('fs'),vm=require('vm'),assert=require('assert')
class El{
 constructor(){this.value="";this.parts={};this.children=[];this.parentElement={}}
 get firstChild(){return this.children[0]}
 append(...x){this.children.push(...x)}
 prepend(...x){this.append(...x)}
 replaceChildren(){this.children=[];this.parentElement={}}
 focus(){}
 after(){}
 setAttribute(){}
 pause(){}
 scrollIntoView(){}
 querySelector(k){return this.parts[k]??=new El()}
 click(){if(!this.disabled)return this.onclick()}
}
async function test(role){
 let els={},writes=[],document={body:new El(),getElementById:id=>els[id]??=new El(),createElement:()=>new El(),querySelector:()=>new El(),querySelectorAll:()=>[]}
 const get=id=>document.getElementById(id)
 const auth={getAuth:()=>({}),setPersistence:async()=>{},signInWithPopup:async()=>({user:{uid:role}}),GoogleAuthProvider:class{},signOut:async()=>{}}
 const db={getFirestore:()=>1,doc:()=>1,getDocFromServer:async()=>{if(role!=='parent')throw {code:'permission-denied'}},collection:()=>1,limit:()=>1,orderBy:()=>1,query:()=>1,getDocsFromServer:async()=>{if(role==='other')throw Error();return {docs:[]}},onSnapshot:(q,cb)=>cb({docs:[]}),addDoc:async(r,x)=>writes.push(x),serverTimestamp:()=>1}
 let code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0].replace(/const pack=Promise.all[^\n]+/,'const pack=Promise.resolve([{initializeApp:()=>1},auth,db])')
 let ctx=vm.createContext({document,db,auth,assert,writes,window:{addEventListener(){}},alert:()=>{}})
 vm.runInContext(code,ctx)
 await get('login').click()

 if(role!=='other'){
 vm.runInContext(`
 assert.equal(curriculum.length,93)
 assert.equal(lessonReasons.length,93)
 assert.equal(baseReasons.length,33)
 for(const row of [...curriculum,...basics]){
 const panel=document.createElement('div'),v=document.createElement('video')
 mountTeacher(panel,row,v)
 const g=k=>panel.querySelector('.'+k)
 g('begin').click()
 assert.equal(g('idea').textContent,row.lines[0])
 assert.equal(g('problem').textContent,row.lines[1])
 assert.equal(g('ledger').children.length,0)
 for(let j=1;j<=3;j++){
 g('advance').click()
 assert.equal(g('ledger').children.length,j)
 assert.equal(g('ledger').children[0].children[1].textContent,row.lines[2])
 }
 g('simplify').click()
 assert(g('history').textContent.length>35,row.id)
 assert(!g('whyBox').hidden)
 g('advance').click()
 const [prompt,good,bad,hint]=checkpoint(row)
 assert.equal(g('message').textContent,prompt)
 assert(!g('checkBlock').hidden)
 g('choices').children.find(x=>x.textContent===bad).click()
 assert(g('history').textContent.includes(hint))
 assert(g('advance').hidden)
 g('choices').children.find(x=>x.textContent===good).click()
 assert.equal(g('reflection').hidden,false)
 g('compare').click()
 assert(g('compareReply').textContent.includes('اكتب سببك'))
 g('reflectText').value='فسرت النتيجة من المعطيات'
 g('compare').click()
 assert(g('compareReply').textContent.includes(hint))
 g('finishClass').click()
 assert(g('live').hidden)
 }
 assert.equal(classResults.size,viewer?0:126)
 const area=document.createElement('div')
 areaModel(area)
 area.querySelector('.cols').click()
 assert.equal(area.querySelector('.areaGrid').children.filter(c=>c.className==='selectedCol').length,10)
 area.querySelector('.rows').click()
 assert.equal(area.querySelector('.areaGrid').children.filter(c=>c.className==='overlap').length,6)
 area.querySelector('.resetGrid').click()
 assert.equal(area.querySelector('.areaGrid').children.filter(c=>c.className).length,0)
 const row=curriculum[2],out=document.createElement('div')
 classroom(out,row)
 assert(!out.innerHTML.includes('<video'))
 assert(!out.innerHTML.includes('تشغيل بصوت'))
 assert(out.querySelector('.fullExample').children.length===5)
 for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++)if(b)for(let c=-3;c<=3;c++)for(let d=-3;d<=3;d++)if(d){
 for(const op of ['×','+','-','÷']){
 const r=fractionCalculation('('+a+'/'+b+') '+op+' ('+c+'/'+d+')')
 if(op==='÷'&&!c){assert(r.error);continue}
 const n=op==='×'?a*c:op==='+'?a*d+c*b:op==='-'?a*d-c*b:a*d
 const den=op==='÷'?b*c:b*d
 assert(r.num*den===n*r.den)
 assert(r.den>0)
 }
 }
 assert(fractionCalculation('-2/3 × 3/5').result==='-2/5')
 assert(fractionCalculation('-2/3 × -3/5').result==='2/5')
 assert(fractionCalculation('1/0 × 1/2').error)
 assert(solve('3س=18').includes('6'))
 assert(solve('0س=2').includes('غير ممكنة'))
 assert.equal(explain(curriculum[0],'من بنى هذا الجهاز؟'),'')
 assert.equal(writes.length,0)
 `,ctx)
 }
 else assert(get('status').textContent.includes('تعذر'))
 console.log(role,'OK')
}
Promise.all(['student','parent','other'].map(test)).catch(e=>{console.error(e);process.exitCode=1})
