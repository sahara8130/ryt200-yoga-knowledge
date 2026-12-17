  const types=["全部","站立","平衡","前屈","后弯","扭转","髋部打开","倒立与支撑","恢复与休息"];
  let active="全部",query="",current=null;
  const $=s=>document.querySelector(s), grid=$("#grid"),filters=$("#filters"),dialog=$("#detail");
  const esc=s=>s.replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function renderFilters(){filters.innerHTML=types.map(t=>`<button class="chip ${t===active?'active':''}" data-type="${t}">${t}</button>`).join('')}
  function visible(){const q=query.trim().toLowerCase();return poses.filter(p=>(!onlySaved||stars.has(p.id))&&(active==="全部"||p.type===active)&&(!q||[p.name,p.en,p.type,...p.logic,...p.effects,...p.contra,...p.adjustments,...p.details,...p.corrections,...p.variants,...p.cues.prep,...p.cues.enter,...p.cues.hold,...p.cues.exit].join(' ').toLowerCase().includes(q)))}
  function render(){const list=visible();$("#sectionTitle").textContent=active==="全部"?"全部体式":active;$("#resultCount").textContent=`显示 ${list.length} / ${poses.length} 个体式`;grid.innerHTML=list.length?list.map(p=>`<article class="card" tabindex="0" data-id="${p.id}" aria-label="查看${p.name}详情"><div class="picture">${illustration(p)}</div><span class="num">${String(p.id).padStart(2,'0')}</span><div class="card-actions"><button class="icon-btn star" aria-label="收藏${p.name}" aria-pressed="${stars.has(p.id)}">${stars.has(p.id)?"♥":"♡"}</button><button class="icon-btn export-card" data-id="${p.id}" aria-label="导出${p.name}">↓</button></div><h3>${esc(p.name)}</h3><div class="type">${esc(p.type)}</div><div class="hint">${p.en} ↗</div></article>`).join(''):`<div class="empty">${onlySaved?"当前筛选下没有收藏。点卡片上的 ♡ 收藏体式。":"没有找到匹配体式，试试其他关键词。"}</div>`}
  function markdown(list){const phase=(name,items)=>`  - ${name}\n${items.map(x=>`    - ${x}`).join('\n')}`;return list.map(p=>`# ${p.name}（${p.en}）\n\n- 体式名称\n  - ${p.name}\n  - ${p.en}\n- 体式类型\n  - ${p.type}\n- 运动逻辑\n${p.logic.map(x=>`  - ${x}`).join('\n')}\n- 体式作用\n${p.effects.map(x=>`  - ${x}`).join('\n')}\n- 体式禁忌\n${p.contra.map(x=>`  - ${x}`).join('\n')}\n- 调整方案\n${p.adjustments.map(x=>`  - ${x}`).join('\n')}\n- 体式细节\n${p.details.map(x=>`  - ${x}`).join('\n')}\n- 常见问题与纠正\n${p.corrections.map(x=>`  - ${x}`).join('\n')}\n- 变体与辅助\n${p.variants.map(x=>`  - ${x}`).join('\n')}\n- 体式口令\n${phase('预备',p.cues.prep)}\n${phase('进入',p.cues.enter)}\n${phase('保持',p.cues.hold)}\n${phase('退出',p.cues.exit)}`).join('\n\n---\n\n')}
  markdown=function(list){const phase=(name,items)=>`  - ${name}\n${items.map(x=>`    - ${x}`).join('\n')}`;return list.map(p=>`# ${p.name}\n\n- 体式名称\n  - ${p.name}\n- 体式类型\n  - ${p.type}\n- 运动逻辑\n${p.logic.map(x=>`  - ${x}`).join('\n')}\n- 体式作用\n${p.effects.map(x=>`  - ${x}`).join('\n')}\n- 体式禁忌\n${p.contra.map(x=>`  - ${x}`).join('\n')}\n- 调整方案\n${p.adjustments.map(x=>`  - ${x}`).join('\n')}\n- 体式细节\n${p.details.map(x=>`  - ${x}`).join('\n')}\n- 常见问题与纠正\n${p.corrections.map(x=>`  - ${x}`).join('\n')}\n- 变体与辅助\n${p.variants.map(x=>`  - ${x}`).join('\n')}\n- 体式口令\n${phase('预备',p.cues.prep)}\n${phase('进入',p.cues.enter)}\n${phase('保持',p.cues.hold)}\n${phase('退出',p.cues.exit)}`).join('\n\n---\n\n')};
  function download(list,name){const blob=new Blob([markdown(list)],{type:'text/markdown;charset=utf-8'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);toast(`已导出 ${list.length} 个体式`)}
  async function copy(list){try{await navigator.clipboard.writeText(markdown(list));toast(`已复制 ${list.length} 个体式的大纲`)}catch(e){const ta=document.createElement('textarea');ta.value=markdown(list);document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();toast('大纲已复制') }}
  function saveCanvas(canvas,name){const a=document.createElement('a');a.download=name;a.href=canvas.toDataURL('image/png');a.click();toast('思维导图 PNG 已导出')}
  function wrapText(ctx,text,maxWidth){const lines=[];let line='';for(const ch of text){if(ctx.measureText(line+ch).width>maxWidth&&line){lines.push(line);line=ch}else line+=ch}if(line)lines.push(line);return lines}
  function outlineImagePNG(p){
    const nodes=[],add=(level,text,bold=false)=>nodes.push({level,text,bold});
    add(0,p.name,true);add(1,'体式名称',true);add(2,p.name);add(1,'体式类型',true);add(2,p.type);
    const section=(title,items)=>{add(1,title,true);items.forEach(x=>add(2,x))};
    section('运动逻辑',p.logic);section('体式作用',p.effects);section('体式禁忌',p.contra);section('调整方案',p.adjustments);section('体式细节',p.details);section('常见问题与纠正',p.corrections);section('变体与辅助',p.variants);
    add(1,'体式口令',true);[['预备',p.cues.prep],['进入',p.cues.enter],['保持',p.cues.hold],['退出',p.cues.exit]].forEach(([name,items])=>{add(2,name,true);items.forEach(x=>add(3,x))});
    const c=document.createElement('canvas'),ctx=c.getContext('2d'),W=1240,pad=62,lineH=48,gap=14,indent=70;c.width=W;ctx.font='28px "Microsoft YaHei","微软雅黑",sans-serif';
    const measured=nodes.map(n=>{ctx.font=`${n.bold?'600':'400'} ${n.level===0?38:28}px "Microsoft YaHei","微软雅黑",sans-serif`;const lines=wrapText(ctx,n.text,W-pad*2-n.level*indent-48);return{...n,lines,h:lines.length*lineH+gap}});const H=measured.reduce((s,n)=>s+n.h,0)+190;c.height=H;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);ctx.textBaseline='top';
    let y=54;const guideStart=measured[0].h+54,guideEnd=H-110;ctx.strokeStyle='#e3e5e7';ctx.lineWidth=2;for(let l=1;l<=3;l++){const gx=pad+(l-1)*indent+10;ctx.beginPath();ctx.moveTo(gx,guideStart);ctx.lineTo(gx,guideEnd);ctx.stroke()}
    measured.forEach((n,idx)=>{const x=pad+n.level*indent;if(n.level>0){ctx.fillStyle='#454b50';ctx.beginPath();ctx.arc(x-18,y+15,n.bold?5:4,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#202326';ctx.font=`${n.bold?'600':'400'} ${n.level===0?38:28}px "Microsoft YaHei","微软雅黑",sans-serif`;n.lines.forEach((line,j)=>ctx.fillText(line,x,y+j*lineH));y+=n.h});
    const a=document.createElement('a');a.download=`${p.name}-幕布大纲长图.png`;a.href=c.toDataURL('image/png');a.click();toast('幕布样式长图已导出')
  }
  function mindmapPNG(p){
    const branches=[
      ['体式名称',[p.name]],['体式类型',[p.type]],['运动逻辑',p.logic],['体式作用',p.effects],['体式禁忌',p.contra],['调整方案',p.adjustments],['体式细节',p.details],['问题纠正',p.corrections],['变体辅助',p.variants],
      ['体式口令',[...p.cues.prep.map(x=>'预备：'+x),...p.cues.enter.map(x=>'进入：'+x),...p.cues.hold.map(x=>'保持：'+x),...p.cues.exit.map(x=>'退出：'+x)]]
    ];
    const c=document.createElement('canvas'),ctx=c.getContext('2d'),W=2400;ctx.font='30px "Microsoft YaHei","微软雅黑",sans-serif';
    const contentW=1320;let total=120;const measured=branches.map(([label,items])=>{let n=0;items.forEach(x=>n+=wrapText(ctx,'· '+x,contentW-80).length);const h=Math.max(108,n*44+48);total+=h+24;return{label,items,h}});c.width=W;c.height=Math.max(1500,total+100);ctx.fillStyle='#f3f1e9';ctx.fillRect(0,0,c.width,c.height);ctx.lineCap='round';
    const rootX=70,rootW=360,rootH=120,rootY=(c.height-rootH)/2;ctx.fillStyle='#245e50';ctx.fillRect(rootX,rootY,rootW,rootH);ctx.fillStyle='#fff';ctx.font='bold 38px "Microsoft YaHei","微软雅黑",sans-serif';ctx.fillText(p.name,rootX+30,rootY+72);
    let y=90;measured.forEach((b,i)=>{const cy=y+b.h/2;ctx.strokeStyle=i===2?'#a83c2f':'#7d988f';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(rootX+rootW,rootY+rootH/2);ctx.bezierCurveTo(490,rootY+rootH/2,440,cy,570,cy);ctx.lineTo(690,cy);ctx.stroke();ctx.fillStyle=i===2?'#a83c2f':'#245e50';ctx.fillRect(500,cy-37,190,74);ctx.fillStyle='#fff';ctx.font='bold 28px "Microsoft YaHei","微软雅黑",sans-serif';ctx.textAlign='center';ctx.fillText(b.label,595,cy+10);ctx.textAlign='left';ctx.fillStyle='#fbfaf5';ctx.strokeStyle='#d7d7ca';ctx.lineWidth=2;ctx.fillRect(750,y,contentW,b.h);ctx.strokeRect(750,y,contentW,b.h);ctx.fillStyle='#173c34';ctx.font='28px "Microsoft YaHei","微软雅黑",sans-serif';let ty=y+46;b.items.forEach(item=>{wrapText(ctx,'· '+item,contentW-80).forEach(line=>{ctx.fillText(line,790,ty);ty+=44})});y+=b.h+24});saveCanvas(c,`${p.name}-思维导图.png`)
  }
  function overviewPNG(){
    const groups=types.slice(1).map(t=>[t,poses.filter(p=>p.type===t).map(p=>p.name)]),c=document.createElement('canvas'),ctx=c.getContext('2d');c.width=2200;c.height=1600;ctx.fillStyle='#f3f1e9';ctx.fillRect(0,0,c.width,c.height);const rootX=60,rootY=650;ctx.fillStyle='#a83c2f';ctx.fillRect(rootX,rootY,330,180);ctx.fillStyle='#fff';ctx.font='bold 42px "Microsoft YaHei","微软雅黑",sans-serif';ctx.fillText('RYT200',rootX+70,rootY+70);ctx.font='30px "Microsoft YaHei","微软雅黑",sans-serif';ctx.fillText('核心体式总览',rootX+55,rootY+125);groups.forEach(([name,items],i)=>{const y=100+i*185,cy=y+70;ctx.strokeStyle='#7d988f';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(390,rootY+90);ctx.bezierCurveTo(500,rootY+90,500,cy,650,cy);ctx.lineTo(750,cy);ctx.stroke();ctx.fillStyle='#245e50';ctx.fillRect(580,cy-38,220,76);ctx.fillStyle='#fff';ctx.font='bold 27px "Microsoft YaHei","微软雅黑",sans-serif';ctx.textAlign='center';ctx.fillText(name,690,cy+10);ctx.textAlign='left';ctx.fillStyle='#fbfaf5';ctx.strokeStyle='#d7d7ca';ctx.fillRect(860,y,1240,140);ctx.strokeRect(860,y,1240,140);ctx.fillStyle='#173c34';ctx.font='27px "Microsoft YaHei","微软雅黑",sans-serif';const lines=wrapText(ctx,items.join('　·　'),1160);lines.slice(0,3).forEach((line,j)=>ctx.fillText(line,900,y+45+j*38))});saveCanvas(c,'RYT200-全部体式总览思维导图.png')
  }
  function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add('show');clearTimeout(t.timer);t.timer=setTimeout(()=>t.classList.remove('show'),2200)}
  function openPose(p){current=p;$("#modalName").textContent=p.name;$("#modalEn").textContent=p.en;const field=(label,content,warning='')=>`<div class="field"><div class="field-label">${label}</div><div class="${warning}">${content}</div></div>`,phase=(name,items)=>`<div class="cue-phase"><div class="phase-name">${name}</div><ul>${items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;$("#modalFields").innerHTML=field('体式名称',`<p>${esc(p.name)} · ${esc(p.en)}</p>`)+field('体式类型',`<p>${esc(p.type)}</p>`)+field('运动逻辑',`<ul>${p.logic.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('体式作用',`<ul>${p.effects.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('体式禁忌',`<ul>${p.contra.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,'warning')+field('调整方案',`<ul>${p.adjustments.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('体式细节',`<ul>${p.details.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('常见问题与纠正',`<ul>${p.corrections.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('变体与辅助',`<ul>${p.variants.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`)+field('体式口令',`<div class="cue-flow">${phase('预备',p.cues.prep)}${phase('进入',p.cues.enter)}${phase('保持',p.cues.hold)}${phase('退出',p.cues.exit)}</div>`);dialog.showModal();$("#close").focus()}
  const openPoseBase=openPose;
const stars=new Set(JSON.parse(localStorage.getItem('asana-stars')||'[]'))
let onlySaved=false
function toggleStar(id){
 if(stars.has(id))stars.delete(id);else stars.add(id)
 localStorage.setItem('asana-stars',JSON.stringify([...stars]))
 render()
}
$('#saved').onclick=()=>{
 onlySaved=!onlySaved
 $('#saved').textContent=onlySaved?'♥ 返回全部':'♡ 我的收藏'
 active='全部';query=$('#search').value='';renderFilters();render()
}
$('#feature').innerHTML=illustration(poses[4])+'<span>战士二式　↗</span>'
$('#feature').onclick=()=>openPose(poses[4])
const extra=$('#extra')
function popup(title,body){
 extra.innerHTML=`<div class="modal-top"><b>${title}</b><button class="close" aria-label="关闭">×</button></div>${body}`
 extra.querySelector('.close').onclick=()=>extra.close()
 if(!extra.open)extra.showModal()
}
let last
$('#quiz').onclick=()=>{
 let pool=visible()
 if(!pool.length)return toast('请先选择有体式的分类')
 if(pool.length>1)pool=pool.filter(x=>x!==last)
 const p=last=pool[Math.floor(Math.random()*pool.length)]
 popup('看图抽考 · 当前筛选范围',`<div class="picture">${illustration(p).replace(p.name,'')}</div><p>这是什么体式？试着说出进入和保持的口令。</p><details><summary>查看答案</summary><h2>${p.name}</h2>${[...p.cues.enter,...p.cues.hold].map(x=>'<p>'+esc(x)+'</p>').join('')}<button class="btn" id="learn">查看教学卡</button></details><div class="modes"><button id="review" class="btn">${stars.has(p.id)?'已收藏':'收藏复习'}</button><button class="btn primary" id="again">再抽一次</button></div>`)
 $('#again').onclick=$('#quiz').onclick
 $('#learn').onclick=()=>{extra.close();openPose(p)}
 $('#review').onclick=()=>{if(!stars.has(p.id))toggleStar(p.id);$('#review').textContent='已收藏'}
}
const sequences={'站立基础':[1,3,1,5,7,1,25,32],'平衡练习':[1,3,2,1,6,1,25,32],'坐姿舒展':[1,25,24,23,28,29,32]}
$('#plan').onclick=()=>{
 popup('编排课程',`<label>主题 <select id="theme">${Object.keys(sequences).map(x=>'<option>'+x+'</option>').join('')}</select></label> <label>时长 <select id="minutes"><option>15</option><option>20</option><option>30</option></select> 分钟</label><p>备课参考 · 时段含讲解、换侧、休息和过渡，并非持续保持时间。按学员情况调整。</p><div id="course"></div><button class="btn" id="savePlan">导出课表</button>`)
 function arrange(){
 const ids=sequences[$('#theme').value],mins=+$('#minutes').value
 const lines=ids.map((id,i)=>Math.floor(i*mins/ids.length)+'–'+Math.floor((i+1)*mins/ids.length)+' 分钟　'+poses[id-1].name)
 $('#course').innerHTML=lines.map((line,i)=>`<button class="step" data-n="${ids[i]}">${line}　↗</button>`).join('')
 $('#course').onclick=e=>{if(e.target.dataset.n)openPose(poses[e.target.dataset.n-1])}
 $('#savePlan').onclick=()=>{let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent($('#theme').value+' · 含换侧、休息及过渡\n'+lines.join('\n'));a.download='瑜伽课表.txt';a.click()}
 }
 $('#theme').onchange=$('#minutes').onchange=arrange;arrange()
}
function stopVoice(){window.speechSynthesis?.cancel();if($('#speak'))$('#speak').textContent='朗读口令'}
dialog.addEventListener('close',stopVoice)
openPose=function(p){
 stopVoice()
 dialog.classList.remove("marked")
 openPoseBase(p)
 const body=$('#modalFields'), fields=Array.from(body.children)
 const art=`<button class="picture enlarge" aria-label="放大动作图">${illustration(p,true)}</button><div class="legend"><button class="pins">显示对位</button><button class="enlarge">放大查看 ↗</button></div>`
 $('.modal-side').innerHTML=art+'<h2 id="modalName">'+p.name+'</h2><p id="modalEn">'+p.en+'</p><p>图示仅供辨认动作，左右侧可镜像练习。</p>'
 $('.modal-top .eyebrow').textContent=p.name+' · '+p.type
 body.innerHTML=`<div class="mobileArt">${art}</div><div class="modes tabs"><button class="btn primary">学习</button><button class="btn">教学口令</button><button class="btn">纠错与变体</button></div><div id="panel"></div>`
 const tabs=[...body.querySelectorAll('.tabs button')]
 function show(i){
 stopVoice()
 tabs.forEach((b,j)=>b.classList.toggle('primary',i===j))
 const box=$('#panel')
 box.replaceChildren()
 if(i===0){
 const points=alignment[p.id-1]
 box.innerHTML='<h3>对位要点 · '+['','基础','进阶','挑战'][+points[5]]+'</h3>'+points.slice(0,3).map((x,j)=>'<p>'+['① 脚部　','② 骨盆　','③ 肩部　'][j]+esc(x)+'</p>').join('')+'<div class="muscle"><p>主要发力　'+points[3]+'</p><p>伸展感受　'+points[4]+'</p></div>'
 box.append(fields[4],fields[5],fields[2],fields[3],fields[6])
 }else if(i===1){
 box.innerHTML='<button class="btn" id="speak">朗读口令</button><p class="note">授课口令预听，练习时请自行调整节奏。</p>'
 box.append(fields[9])
 $('#speak').onclick=()=>{
 if(!window.speechSynthesis)return $('#speak').textContent='浏览器不支持朗读'
 if(speechSynthesis.speaking)return stopVoice()
 const u=new SpeechSynthesisUtterance(['预备',...p.cues.prep,'进入',...p.cues.enter,'保持',...p.cues.hold,'退出',...p.cues.exit].join('。'))
 u.lang='zh-CN';u.rate=.8
 const btn=$('#speak');btn.textContent='停止朗读'
 u.onend=()=>btn.textContent='朗读口令'
 u.onerror=()=>{if(btn.textContent==='停止朗读')btn.textContent='朗读失败，点击重试'}
 speechSynthesis.speak(u)
 }
 }else{
 box.innerHTML='<h3>常见问题与纠正</h3>'+p.corrections.map(x=>{const [a,...b]=x.split('：');return '<div class="pair"><b>'+esc(a)+'</b><span>'+esc(b.join('：'))+'</span></div>'}).join('')
 box.append(fields[8],fields[5])
 }
 }
 tabs.forEach((b,i)=>b.onclick=()=>show(i));show(0)
 $('.modal-body').scrollTop=0
}

  renderFilters();render();
  filters.addEventListener('click',e=>{if(e.target.dataset.type){active=e.target.dataset.type;renderFilters();render()}});$("#search").addEventListener('input',e=>{query=e.target.value;render()});
  grid.addEventListener('click',e=>{if(e.target.closest(".star")){toggleStar(+e.target.closest(".card").dataset.id);return}const exp=e.target.closest('.export-card');if(exp){e.stopPropagation();const p=poses.find(x=>x.id==exp.dataset.id);download([p],`${p.name}-幕布大纲.md`);return}const card=e.target.closest('.card');if(card)openPose(poses.find(x=>x.id==card.dataset.id))});grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('card'))openPose(poses.find(x=>x.id==e.target.dataset.id))});
  $("#close").onclick=()=>dialog.close();dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});$("#exportAll").onclick=()=>download(poses,'RYT200-全部体式-幕布大纲.md');$("#copyAll").onclick=()=>copy(poses);$("#mindmapAll").onclick=overviewPNG;$("#exportOne").onclick=()=>download([current],`${current.name}-幕布大纲.md`);$("#copyOne").onclick=()=>copy([current]);$("#mindmapOne").onclick=()=>mindmapPNG(current);$("#outlineImageOne").onclick=()=>outlineImagePNG(current);
  

dialog.addEventListener('click',e=>{
 if(e.target.closest('.pins')){
 const on=dialog.classList.toggle('marked')
 dialog.querySelectorAll('.pins').forEach(el=>el.textContent=on?'隐藏对位':'显示对位')
 }
 if(e.target.closest('.enlarge')){
 const zoom=$('#zoom')
 zoom.innerHTML=`<div class="modal-top"><b>${current.name}</b><button class="close" aria-label="关闭大图">×</button></div>${illustration(current,true)}<button class="btn pins">显示对位</button><p>${alignment[current.id-1].slice(0,3).map((x,j)=>['① ','② ','③ '][j]+x).join('　')}</p>`
 zoom.classList.remove('marked')
 zoom.querySelector('.pins').onclick=e=>e.target.textContent=zoom.classList.toggle('marked')?'隐藏对位':'显示对位'
 zoom.querySelector('.close').onclick=()=>zoom.close()
 zoom.onclick=e=>{if(e.target===zoom)zoom.close()}
 zoom.showModal()
 }
})
