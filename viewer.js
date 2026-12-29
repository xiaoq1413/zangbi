'use strict';
let synced=false,resizeObs=null,hiddenPoints=false;
function releaseLocal(){if(localRef){URL.revokeObjectURL(localRef.img);localRef=null}}
function shut(){releaseLocal();if(resizeObs)resizeObs.disconnect();surface=[];current=null;compareId='';lens.innerHTML='';if(page==='home'&&group==='saved')collection();else $$('.fcount').forEach(e=>e.textContent=dataFor('saved').length)}
function closeViewer(){if(lens.open)lens.close();if(current)shut()}
lens.addEventListener('cancel',e=>{e.preventDefault();if(compareId)openWork(current.id);else closeViewer()});
function plane(item,points=false){
 return '<div class="plane"><div class="frame"><div class="canvas"><img alt="'+esc(item.title)+'" src="'+esc(item.img)+'" draggable="false">'+(points&&item.points?item.points.map(([x,y,title],i)=>btn('point',i+1,'spot',i,title).replace('class="spot"','class="spot" style="left:'+100*x+'%;top:'+100*y+'%"')).join(''):'')+'</div><div class="fallback">未能加载预览图 '+link(item.source,'查看原始记录')+'</div></div><div class="zoom">'+btn('zoom',icon('minus'),'','0.77','缩小')+'<output>100%</output>'+btn('zoom',icon('plus'),'','1.3','放大')+btn('reset',icon('reset'),'','','还原全图')+(points&&item.points?btn('togglePoints',icon('focus'),'','','标注开关'):'')+'</div></div>'
}
function attach(f){
 const holder=$('.canvas',f),im=$('img',f),pts=new Map(),state={x:.5,y:.5,z:1};
 let w=0,h=0,down=null,lastTap=null;
 function draw(){
 if(!w)return;
 const W=w*state.z,H=h*state.z;
 const left=f.clientWidth/2-W*state.x,top=f.clientHeight/2-H*state.y;
 holder.style.cssText='width:'+W+'px;height:'+H+'px;transform:translate3d('+left+'px,'+top+'px,0)';
 $('output',f.parentNode).textContent=Math.round(100*state.z)+'%';
 }
 function fit(){
 if(!im.naturalWidth)return;
 const k=Math.min((f.clientWidth-16)/im.naturalWidth,(f.clientHeight-16)/im.naturalHeight);
 w=k*im.naturalWidth;h=k*im.naturalHeight;draw()
 }
 function move(x,y,z,prop=true){
 z=Math.max(1,Math.min(12,z));
 const lim=v=>Math.max(0,Math.min(1,v));Object.assign(state,{x:z===1 ? .5 :lim(x),y:z===1 ? .5 :lim(y),z});draw();
 if(prop&&synced)surface.forEach(s=>{if(s.f!==f)s.move(state.x,state.y,state.z,false)})
 }
 function zoom(factor,cx=0,cy=0){
 if(!w)return;
 const z=Math.max(1,Math.min(12,state.z*factor)),delta=1/state.z-1/z;
 move(state.x+cx/w*delta,state.y+cy/h*delta,z);
 }
 const center=e=>{let r=f.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
 f.onwheel=e=>{e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.157),...center(e))};
 f.onpointerdown=e=>{if(!w||e.target.closest('button,a'))return;pts.set(e.pointerId,center(e));f.setPointerCapture(e.pointerId);down=pts.size===1?center(e):null};
 const pair=()=>{const [[x,y],[a,b]]=[...pts.values()];return [(x+a)/2,(y+b)/2,Math.hypot(x-a,y-b)]};
 f.onpointermove=e=>{
 if(!pts.has(e.pointerId))return;const old=pts.size>1?pair():pts.get(e.pointerId);pts.set(e.pointerId,center(e));const p=pts.size>1?pair():center(e);
 if(old[2]&&p[2])zoom(p[2]/old[2],old[0],old[1]);
 move(state.x-(p[0]-old[0])/w/state.z,state.y-(p[1]-old[1])/h/state.z,state.z)
 };
 f.onpointerup=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);const [x,y]=center(e);
 if(down&&Math.hypot(down[0]-x,down[1]-y)<6){
 if(lastTap&&performance.now()-lastTap[0]<310&&Math.hypot(x-lastTap[1],y-lastTap[2])<32){zoom(state.z>1?1/state.z:2.6,x,y);lastTap=null}
 else lastTap=[performance.now(),x,y]
 }down=null};
 f.onpointercancel=e=>{pts.delete(e.pointerId);down=null};
 im.onload=fit;fit();resizeObs.observe(f);
 return {move,zoom,f,fit,state}
}
function credits(x){
 return '<div class="credits">'+link(x.source,x.group==='index'?'在观藏查看原作':'查看馆藏与原图')+'<small>'+esc(x.author)+'　'+(x.license?link(x.licenseUrl,x.license):'外部预览')+'</small></div>'
}
function viewer(){
 if(resizeObs)resizeObs.disconnect();resizeObs=new ResizeObserver(()=>surface.forEach(s=>s.fit()));
 if(!lens.open)lens.showModal();
 hiddenPoints=false;guide=-1;
 const x=current,y=compareId==='localFile'?localRef:byId[compareId];
 const left=btn('back',icon('left',18)+(y?'退出对照':'返回'),'back');
 lens.className=y?'compare':'';
 lens.innerHTML='<div class="viewerTop">'+left+'<div class="vTitle">'+esc(y?'双图对照':x.title)+'</div><div class="actions">'+(y?btn('sync',synced?'联动已开':'联动缩放',synced?'on':'')+btn('choose','换一幅','soft'):btn('step',icon('left'),'','-1','前一件')+btn('step',icon('right'),'','1','后一件')+btn('hide',icon('full'),'','','沉浸看画'))+btn('closeLens',icon('close',22),'','','关闭看画')+'</div></div>';
 if(y)lens.innerHTML+='<div class="pair">'+[x,y].map(it=>'<div><div class="caption">'+(it===localRef?'<span class="privateLabel">本机图 · '+esc(it.title)+'</span>':btn('open',esc(it.title)+' '+icon('up',15),'',it.id)+heart(it.id))+'</div>'+plane(it)+'</div>').join('')+'</div>';
 else{
 const text=x.group==='museum'?'<p>'+esc(x.orig)+'</p><small>'+esc(x.technique)+'</small>':x.group==='index'?'<p>'+esc(x.kind)+'　'+esc(x.who)+'</p>'+(mila[x.id]?'<p class="milaMeta">'+mila[x.id].map(esc).join('<br>')+'<br><small>据观藏原记录，年代待考证</small></p>':'')+'<small>观藏索引 · 联网预览，原图与说明见原站。</small>':'<p>'+esc(x.intro)+'</p>';
 const p=DB.places.find(t=>norm(x.place).includes(norm(t.name)));
 lens.innerHTML+='<div class="reading">'+plane(x,true)+'<aside><div class="eyebrow">'+esc(x.id)+'　/　'+groupNames[x.group]+'</div><h2>'+esc(x.title)+'</h2>'+
 (p?btn('mapPlace',icon('pin',16)+esc(x.sub)+icon('right',14),'source',p.name):'<div class="muted">'+esc(x.sub)+'</div>')+text+
 '<div class="actions">'+btn('choose',icon('compare',17)+'双图对照','primary')+heart(x.id,'circle')+'</div>'+
 (x.points?'<div class="tour"><h4>局部导览</h4>'+x.points.map((a,i)=>btn('point','<strong>0'+(i+1)+'</strong><span>'+esc(a[2])+'<small>'+esc(a[3])+'</small></span>'+icon('right',15),'point',i)).join('')+'</div>':'')+
 (x.who&&figures.some(f=>f.name===x.who)?'<div class="chips">'+btn('figure',esc(x.who)+' · 人物档案 '+icon('right',13),'soft',figures.find(f=>f.name===x.who).id)+'</div>':'')+
 '<div class="note"><label for="note">看画笔记</label><textarea id="note" maxlength="2000" placeholder="随手记下细节，自动保存在本机…">'+esc(notes[x.id]||'')+'</textarea></div>'+credits(x)+'</aside></div>';
 $('#note').oninput=e=>{if(e.target.value.trim())notes[x.id]=e.target.value;else delete notes[x.id];persist()};
 }
 surface=$$('.frame',lens).map(attach);
 $('#lens').scrollTop=0;
}
function openWork(id){releaseLocal();current=byId[id];compareId='';synced=false;viewer()}
function step(d){let a=items.includes(current)?items:dataFor(current.group);let i=a.indexOf(current);if(i!==-1)openWork(a[(i+Number(d)+a.length)%a.length].id)}
function choose(){
 popup('<h2>选择对照作品</h2><input id="other" placeholder="搜索作品或编号" aria-label="搜索对照作品"><div class="options">'+btn('scope','本地图像','on','local')+btn('scope','观藏索引','','index')+btn('scope','我的收藏','','saved')+btn('privatePhoto',icon('plus',15)+'选本机图片','soft')+'</div><div id="photoStatus" class="hint">本机图仅用于本次比对，不上传、不保存。</div><div class="mini"></div>','pick');
 let mode='local',max=42;const ip=$('#other');
 function refresh(){let src=mode==='local'?[...order,...museum]:dataFor(mode);
 const hits=src.filter(x=>x.id!==current.id&&match(x,ip.value)),list=hits.slice(0,max);
 $('.mini').innerHTML=list.map(x=>btn('pair','<img loading="lazy" src="'+esc(x.img)+'" alt=""><span>'+esc(x.title)+'</span>','',x.id)).join('')||'<p>暂无可选作品</p>';if(hits.length>max)$('.mini').insertAdjacentHTML('beforeend',btn('nextSet','继续浏览 '+max+' / '+hits.length,'soft'))}
 actions.nextSet=()=>{const y=$('.mini').scrollTop;max+=42;refresh();$('.mini').scrollTop=y};
 actions.scope=(v,b)=>{mode=v;max=42;ip.value='';$$('.options button',box).forEach(el=>el.classList.toggle('on',b===el));refresh()};ip.oninput=()=>{max=42;refresh()};refresh();
}
Object.assign(actions,{
 choose,closeLens:closeViewer,back:()=>compareId?openWork(current.id):closeViewer(),step,hide:()=>lens.classList.toggle('fullscreen'),
 privatePhoto:()=>{
 const input=document.createElement('input');input.type='file';input.accept='image/jpeg,image/png,image/webp';
 const status=$('#photoStatus'),target=current;
 input.onchange=async()=>{
 const file=input.files[0];if(!file)return;
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>25*1024*1024){status.textContent='请选择 25 MB 以内的 JPG、PNG 或 WebP 图片。';return}
 const pic=new Image();pic.src=URL.createObjectURL(file);
 try{await pic.decode();if(!box.open||!status.isConnected||current!==target){URL.revokeObjectURL(pic.src);return}
 releaseLocal();localRef={id:'localFile',img:pic.src,title:file.name};box.close();compareId='localFile';viewer();
 }catch{URL.revokeObjectURL(pic.src);status.textContent='图片无法解码，请换一张。'}
 };input.click()
 },
 pair:id=>{releaseLocal();box.close();compareId=id;viewer()},
 sync:(_,b)=>{synced=!synced;b.textContent=synced?'联动已开':'联动缩放';b.classList.toggle('on',synced);if(synced)surface[0].zoom(1)},
 point:v=>{const [x,y]=current.points[v];guide=guide===+v?-1:+v;
 surface[0].move(x,y,guide===-1?1:2.8);
 $$('#lens [data-act="point"]').forEach(b=>b.classList.toggle('highlight',+b.dataset.v===guide));
 if(guide!==-1){const t=$('.point.highlight'),aside=$('aside',lens);if(t.offsetTop<aside.scrollTop||t.offsetTop+t.offsetHeight>aside.scrollTop+aside.clientHeight)aside.scrollTop=t.offsetTop-20}
 },
 zoom:(v,b)=>surface.find(s=>s.f.parentNode.contains(b)).zoom(+v),
 reset:(_,b)=>{surface.find(s=>s.f.parentNode.contains(b)).move(.5,.5,1);guide=-1;$$('.highlight',lens).forEach(x=>x.classList.remove('highlight'))},
 togglePoints:(_,b)=>{hiddenPoints=!hiddenPoints;$$('.spot',lens).forEach(s=>s.hidden=hiddenPoints);b.classList.toggle('off',hiddenPoints)}
});
