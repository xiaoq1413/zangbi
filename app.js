'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)], main=$('#main'), lens=$('#lens'),box=$('#box');
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sym={
search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
fav:'<path d="M20.6 5.5a5.2 5.2 0 0 0-7.4 0L12 6.8l-1.2-1.3a5.2 5.2 0 0 0-7.4 7.4L12 21l8.6-8.1a5.2 5.2 0 0 0 0-7.4Z"/>',
left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',up:'<path d="M6 18 18 6M6 6h12v12"/>',
focus:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/><circle cx="12" cy="12" r="3"/>',
filter:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',
grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>',
list:'<path d="M3 5h3m4 0h11M3 12h3m4 0h11M3 19h3m4 0h11"/>',
close:'<path d="m5 5 14 14M19 5 5 19"/>',plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
compare:'<path d="M10 4H3v16h7zM14 4h7v16h-7z"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.35"/>',
pin:'<path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
reset:'<path d="M3 4v6h6M4 9a8 8 0 1 1 .5 7"/>',full:'<path d="M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6"/>'
};
const icon=(n,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">'+sym[n]+'</svg>';
const seal='<svg class="seal" viewBox="0 0 60 60" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+i*45+' 30 30)" d="M30 3Q18 14 30 24Q42 14 30 3ZM30 8V17M20 7Q19 16 23 21"/>').join('')+'<circle cx="30" cy="30" r="5"/><circle cx="30" cy="30" r="1" fill="currentColor"/></svg>';
const btn=(a,t,cls='',v='',label='')=>'<button type="button" class="'+cls+'" data-act="'+a+'" data-v="'+esc(v)+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+'>'+t+'</button>';
const link=(url,name,cls='source')=>'<a class="'+cls+'" href="'+esc(url)+'" rel="noreferrer noopener" target="_blank">'+esc(name)+icon('up',14)+'</a>';
const source=(kind,id)=>'https://guanzang.com/#/'+kind+'/'+id;
const num=n=>n.toLocaleString('en-US');
const art=path=>(window.ART||{})[path]||path;
const defs=[
['绿度母','唐卡'],['噶举派双师像','布本 · 帕木竹巴'],['观世音菩萨','象牙雕'],['帕木竹巴','鎏金铜像'],['持莲观音','黄铜镶金银'],['毗卢遮那佛呈金刚萨埵相','布本 · 大日如来'],['金刚亥母','鎏金铜像'],['十一面千手观音','布本'],['弥勒佛坐像','铜像'],['释迦牟尼说法图','灌顶卡 · 托林寺'],['六字观音像','高岭土'],['金刚手与大鹏鸟','绢画'],['文殊菩萨','棉布墨绘'],['宗喀巴大师','棉布金彩'],['弥勒与众菩萨','刺绣'],['曼荼罗','布面设色'],['金刚总持与无我母等','布本金彩'],['六字观音坛城','木雕']
];
const murals=DB.local.map((x,i)=>({...x,...DB.guides[i],id:'A'+(i+1),group:'local',img:art('assets/commons/'+x.file),sub:x.region+' · '+x.place,kind:i>=16?'建筑现场':'壁画',focus:[40,3,50,9,53,12,29,24,25,50,36,32,27,37,49,35,50,49][i]}));
for(const x of window.COMPARANDA)defs.push([x.label,x.caption]);
const museum=DB.museum.concat(window.COMPARANDA).map((x,i)=>({...x,orig:x.title,title:defs[i][0],sub:defs[i][1]+' · '+x.creation_date,kind:defs[i][1].split(' · ')[0],place:'克利夫兰艺术博物馆',group:'museum',id:'C'+x.id,source:x.url,img:art('assets/museum/'+x.id+'.jpg'),license:'CC0',licenseUrl:'https://www.clevelandart.org/open-access',author:'The Cleveland Museum of Art · '+x.accession_number}));
museum.push({group:'museum',id:'C5508',title:'明人画准提菩萨',sub:'描金 · 明代',place:'台北故宫博物院',kind:'古画',orig:'明人畫準提菩薩　軸',technique:'明代 · 故畫001375',source:'https://digitalarchive.npm.gov.tw/Collection/Detail/5508?dep=P',img:art('assets/museum/cundi.jpg'),author:'佚名 · 维基共享资源',license:'公版图源',licenseUrl:'https://commons.wikimedia.org/wiki/File:明人畫_準提佛母像.jpg',figureId:'F001'});
museum.push(...window.OLDWORKS);
const mila={M1352:['1645—1648年','西日光殿','勉唐派'],M123:['15世纪','集会大殿经堂西壁南端'],M236:['15世纪以后','主殿北壁'],M337:['年代不详','释迦室利修行室北壁西侧'],M338:['年代不详','释迦室利修行室北壁东侧']};
const index=DB.records['壁画'].map(x=>{
 const [kind,who]=Object.entries(x.meta).find(([k])=>k!=='存放寺庙')||['未分类',''];
 let place=x.meta['存放寺庙'];if(!place||place==='—')place='地点待考';
 return {group:'index',id:x.id,title:x.name,kind,who,place,sub:place+' · '+(who||x.id),source:source('mural',x.id),img:x.preview,author:'观藏 · 壁画 '+x.id};
});
const figures=DB.records['神明'].map((x,i)=>({...x,type:i<14?'佛':i<25?'菩萨':i<34?'本尊':i<49?'女尊':i<69?'护法':'上师'})).concat([{id:'F001',name:'准提佛母',type:'女尊',tib:'',preview:''}]);
const order=[1,2,3,5,0,6,8,4,9,10,11,7,12,15,13,14,16,17].map(i=>murals[i]);
const all=[...order,...museum,...index], byId=all.reduce((r,x)=>{r[x.id]=x;return r},Object.create(null));
const norm=t=>String(t).toLowerCase().replace(/[\s·，。、]/g,'').replaceAll('古格王国遗址','古格').replaceAll('古格王宫遗址','古格').replaceAll('昌都强巴林寺','强巴林寺').replaceAll('密勒日巴','米拉日巴').replaceAll('观世音菩萨','观音').replaceAll('释迦牟尼佛','释迦牟尼').replaceAll('弥勒菩萨','弥勒').replaceAll('弥勒佛','弥勒').replaceAll('宗喀巴大师','宗喀巴').replaceAll('莲花生大士','莲花生').replaceAll('大日如来','毗卢遮那佛').replaceAll('曼荼罗','坛城');
for(const x of all)x.lookup=norm([x.id,x.title,x.sub,x.kind,x.orig,x.accession_number,x.place,x.author,x.intro,...(mila[x.id]||[])].join(' '));
const match=(x,q)=>q.trim().split(/\s+/).every(s=>x.lookup.includes(norm(s)));
const groupNames={local:'精选壁画',index:'观藏索引',museum:'跨馆参照',saved:'我的收藏'};
const navs={home:'壁画',people:'神明',sects:'教派',places:'寺庙',history:'历史',tours:'专题'};
let favorites=[],notes={},memoryOK=true;
try{const stored=JSON.parse(localStorage.getItem('zbt.1')||'{}');favorites=(stored.favorites||[]).filter(id=>byId[id]);notes=stored.notes||{}}catch{memoryOK=false}
let tmr;
function toast(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(tmr);tmr=setTimeout(()=>$('#toast').classList.remove('show'),2300)}
function persist(){try{localStorage.setItem('zbt.1',JSON.stringify({favorites,notes}));memoryOK=true}catch{memoryOK=false;toast('浏览器未允许保存，本次浏览可用，请导出笔记')}}
function heart(id,cls=''){return btn('fav',icon('fav'),cls+(favorites.includes(id)?' chosen':''),id,favorites.includes(id)?'取消收藏':'收藏')}
function toggleFav(id){
 const adding=!favorites.includes(id);favorites=adding?[id,...favorites]:favorites.filter(v=>v!==id);persist();
 $$('button[data-act="fav"]').filter(b=>b.dataset.v===id).forEach(b=>{b.classList.toggle('chosen',adding);b.title=adding?'取消收藏':'收藏';b.setAttribute('aria-label',b.title)});
 $$('.fcount').forEach(e=>e.textContent=dataFor('saved').length);
 if(memoryOK)toast(adding?'已加入我的收藏':'已取消收藏');
 if(group==='saved'&&page==='home'&&!lens.open)collection();
}
let page='home',group='local',q='',place='',kind='',dense=false,showFilter=false,limit=30,slide=0,atlas=null,items=[],prevFocus,returnY=0;
let activeTour=0,localRef=null;
let current=null,compareId='',surface=[],guide=-1;
function nav(){
 $('#top').innerHTML=btn('nav',seal+'<span>藏壁图志</span>','brand','home')+'<nav>'+Object.entries(navs).map(([k,v])=>btn('nav',v,k===page?'on':'',k)).join('')+'</nav><div class="tools">'+btn('search',icon('search')+'<span>搜索壁画、寺庙</span><kbd>/</kbd>','find','','搜索')+btn('saved',icon('fav')+'<span>收藏</span>','saveNav','','我的收藏')+btn('about',icon('info',21),'about','','图源与说明')+'</div>';
}
const slides=[
 [0,'耶舍出家','古格王国遗址 · 红殿','从树下的一袭红衣，读起一整面墙上的故事。'],
 [2,'风浪中的渔人','托林寺 · 东北塔','沿着浪尖的白线，寻找人、鱼和小舟的去向。'],
 [5,'宝生佛','夏鲁寺','一圈圈光环之外，画师还留了哪些细节？']
];
function hero(){
 const [i,title,place,copy]=slides[slide], x=murals[i];
 $('#hero').innerHTML='<div class="scene s'+slide+'"><img alt="'+title+'" src="'+x.img+'"></div><div class="shade"></div><div class="heroCopy"><div class="eyebrow"><i></i> 本期导览　/　0'+(slide+1)+'</div><h1>'+title+'</h1><div class="loc">'+icon('pin',16)+x.region+'　·　'+place+'</div><p>'+copy+'</p><div class="actions">'+btn('open',icon('focus')+'入画细看','primary',x.id)+heart(x.id,'circle')+'</div></div><div class="switcher">'+btn('slide',icon('left'),'circle',-1,'上一幅')+'<div class="plate">0'+(slide+1)+'<i></i><span>03</span></div>'+btn('slide',icon('right'),'circle',1,'下一幅')+'</div>';
}
function home(h=true){
 main.innerHTML=(h?'<section id="hero"></section>'+readingEntry():'')+'<section class="wrap" id="library"></section>';if(h)hero();collection();
}
function dataFor(g){return g==='saved'?[...new Set([...favorites,...Object.keys(notes).filter(k=>notes[k]&&byId[k])])].map(id=>byId[id]):g==='index'?index:g==='museum'?museum:g==='all'?all:order}
function museumThumb(url){return /^assets\/museum\/[^/]+\.(jpg|webp)$/.test(url)?url.replace('museum/','museum/thumb/').replace(/\.jpg$/,'.webp'):url}
function card(x){return '<article class="card"><button class="artBtn" data-act="open" data-v="'+x.id+'"><div class="thumb '+x.group+'"><span class="missing">'+esc(x.id)+' · 前往原站查看 ↗</span><img loading="lazy" decoding="async" style="object-position:50% '+(x.focus||45)+'%" src="'+esc(museumThumb(x.img))+'" alt="'+esc(x.title)+'"></div><h3 title="'+esc(x.title)+'">'+esc(x.title)+'</h3><p>'+esc(x.sub)+'</p></button>'+heart(x.id,'cardFav')+'</article>'}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){e.target.hidden=true;e.target.parentNode.classList.add('noart')}},true);
function options(arr,chosen,first){return '<option value="">'+first+'</option>'+[...new Set(arr)].sort((a,b)=>a.localeCompare(b,'zh')).map(s=>'<option '+(s===chosen?'selected':'')+' value="'+esc(s)+'">'+esc(s)+'</option>').join('')}

function collection(){
 const src=dataFor(group);
 items=src.filter(x=>(!place||x.place===place)&&(!kind||x.kind===kind)&&match(x,q));
 const tools=btn('filter',icon('filter',18)+'筛选',showFilter||place||kind?'on':'')+'<b class="sep"></b>'+btn('layout',icon('grid',18),!dense?'on':'','grid','网格视图')+btn('layout',icon('list',19),dense?'on':'','list','列表视图');
 const searchMode=group==='all';
 $('#library').innerHTML='<div class="line"><div class="tabs">'+(searchMode?btn('tab','全部结果 <small>'+items.length+'</small>','on','all'):'')+Object.keys(groupNames).map(g=>btn('tab',groupNames[g]+' <small class="'+(g==='saved'?'fcount':'')+'">'+num(dataFor(g).length)+'</small>',g===group?'on':'',g)).join('')+'</div><div class="viewtools">'+tools+'</div></div>'+
 (q?'<div class="bar">'+btn('search',icon('search',17)+'“'+esc(q)+'”')+'<span>找到 '+items.length+' 件</span>'+btn('clear','清除搜索 '+icon('close',14))+'</div>':'')+
 (showFilter?'<div class="bar"><select aria-label="地点" id="region">'+options(src.map(x=>x.place),place,'全部地点')+'</select><select aria-label="类别" id="kind">'+options(src.map(x=>x.kind),kind,'全部类别')+'</select>'+btn('resetFilter','重置')+'<span>'+num(items.length)+' 件</span></div>':'')+
 (group==='saved'?'<div class="bar"><span>本机收藏和有笔记的作品</span>'+btn('export','导出笔记与链接')+btn('import','导入收藏')+'</div>':'')+
 (group==='museum'?'<p class="hint">从台北故宫、克利夫兰、大都会等馆藏中选取唐卡、造像与古画，供壁画图像比较。</p>':group==='index'||(searchMode&&items.some(x=>x.group==='index'))?'<p class="hint">观藏公开目录快照 · 预览图由原站联网载入，点击作品可查出处。包括西藏及周边地区。</p>':'')+
 '<div id="cards" class="cards '+(dense?'dense':'')+'">'+(items.length?items.slice(0,limit).map(card).join(''):'<div class="empty">'+(group==='saved'&&!src.length?'点画作旁的心形，就能在这里重看。':'没有符合条件的画作')+btn('clear','浏览所有作品','soft')+'</div>')+'</div><div id="more"></div>';
 more();
}
function more(){$('#more').innerHTML=items.length>limit?btn('more','继续浏览　'+num(limit)+' / '+num(items.length),'soft'):''}
function popup(content,style=''){
 box.className=style;box.innerHTML=btn('closeBox',icon('close',22),'x','','关闭')+content;if(!box.open)box.showModal();box.scrollTop=0;
}
function search(){
 popup('<div class="eyebrow">查找作品与地点</div><form id="query">'+icon('search',23)+'<input type="search" maxlength="100" autofocus autocomplete="off" placeholder="作品名、人物、地点或编号" aria-label="搜索内容" value="'+esc(q)+'"><button class="primary">搜索</button></form><div id="suggest"></div>','searchBox');
 let ip=$('#query input');ip.focus();ip.select();
 $('#query').onsubmit=e=>{e.preventDefault();const name=ip.value.trim(),m=figures.find(x=>norm(x.name)===norm(name)||(x.name==='准提佛母'&&name==='准提'));if(m)figure(m.id);else goQuery(name);remember(true)};
 ip.oninput=()=>{
 const term=ip.value.trim(),res=all.filter(x=>match(x,term)),ps=figures.filter(x=>norm(x.name+x.tib).includes(norm(term))),loc=DB.places.find(x=>x.name===term);
 $('#suggest').innerHTML=!term?'<p class="hint">从这里开始</p>'+btn('figure','准提佛母 · 一面镜子的故事','source','F001')+chips(['米拉日巴','古格','托林寺','弥勒','观音','布达拉宫','坛城']):'<div class="bar"><span>'+res.length+' 件作品</span>'+(loc?btn('mapPlace',icon('pin',15)+'查看地标','soft',loc.name):'')+ps.slice(0,2).map(p=>btn('figure',esc(p.name)+' · 故事','soft',p.id)).join('')+'</div>'+res.slice(0,6).map(x=>btn('open','<span>'+esc(x.title)+'</span><small>'+esc(x.place)+'</small>','row',x.id)).join('')+(res.length?btn('query','查看全部 '+res.length+' 件 '+icon('arrow'),'source',term):ps.length?'':'<p class="hint">换个写法，或减少搜索词再试。</p>');
 };ip.oninput()
}
function chips(words){return '<div class="chips">'+words.map(s=>btn('query',esc(s),'soft',s)).join('')+'</div>'}
function goQuery(t){route('home','all',t.trim())}
function closeOverlays(){if(box.open)box.close();closeViewer()}
let activeAnchor='';
function route(p,g='local',term='',anchor=''){
 activeAnchor=anchor;items=[];
 closeOverlays();if(atlas)atlas.destroy();atlas=null;page=p;group=g;q=term;place=kind='';showFilter=false;limit=30;nav();
 if(p==='home')home(g==='local'&&!term);
 else if(p==='people')people();
 else if(p==='places')places(anchor);
 else if(p==='sects')sects(anchor);
 else if(p==='tours') tours(anchor);else timeline(anchor);
 scrollTo(0,0);
}
const actions={
 nav:v=>route(v),saved:()=>route('home','saved'),about:()=>about(),search,query:goQuery,closeBox:()=>box.close(),fav:toggleFav,
 slide:v=>{slide=(slide+Number(v)+slides.length)%slides.length;hero()},
 open:id=>{if(box.open)box.close();openWork(id)},tab:v=>{if(group===v)return;route('home',v);if(v==='local')$('#library').scrollIntoView()},
 filter:()=>{showFilter=!showFilter;if(!showFilter)place=kind='';collection()},
 resetFilter:()=>{kind=place='';limit=30;collection()},clear:()=>route('home'),layout:v=>{dense=v==='list';collection()},
 more:()=>{const n=limit;limit+=30;$('#cards').insertAdjacentHTML('beforeend',items.slice(n,limit).map(card).join(''));more()},
 export:()=>{
 let a=document.createElement('a');let ob={title:'藏壁图志',version:1,favorites,notes,items:dataFor('saved').map(x=>({id:x.id,title:x.title,source:x.source}))};
 a.href=URL.createObjectURL(new Blob([JSON.stringify(ob,null,2)],{type:'application/json'}));a.download='藏壁图志-收藏.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 },
 import:()=>{
 const i=document.createElement('input');i.type='file';i.accept='.json';
 i.onchange=async()=>{try{const f=i.files[0];if(f.size>7e6)throw Error();const o=JSON.parse(await f.text());if(o.title!=='藏壁图志'||!Array.isArray(o.favorites)||!o.notes)throw Error();
 favorites=[...new Set([...favorites,...o.favorites.filter(id=>typeof id==='string'&&Object.hasOwn(byId,id))])];
 for(const [id,t] of Object.entries(o.notes))if(Object.hasOwn(byId,id)&&typeof t==='string'&&!notes[id])notes[id]=t.slice(0,2000);
 persist();collection();if(memoryOK)toast('已合并收藏，保留本机原有笔记')}catch{toast('请选择本图志导出的 JSON 文件')}};i.click()
 }
};
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(b&&actions[b.dataset.act])actions[b.dataset.act](b.dataset.v,b)});
document.addEventListener('change',e=>{if(e.target.id==='region'||e.target.id==='kind'){if(e.target.id==='region')place=e.target.value;else kind=e.target.value;limit=30;collection()}});
document.addEventListener('keydown',e=>{
 if(e.target.matches('textarea,input,select')||box.open)return;
 if(e.key==='/'&&!lens.open){e.preventDefault();search()}
 if(lens.open&&!compareId&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1);
});
box.addEventListener('click',e=>{if(e.target===box){const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close()}});
