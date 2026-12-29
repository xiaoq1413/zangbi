'use strict';
const heading=(t,s,n)=>'<div class="sectionTitle"><div class="eyebrow"><i></i> 藏壁图志　/　'+n+'</div><h1>'+t+'</h1><p>'+s+'</p></div>';
const where=s=>DB.places.find(x=>x.name===s);
const locBtn=t=>where(t)||all.some(x=>match(x,t))?btn(where(t)?'mapPlace':'query',icon(where(t)?'pin':'search',14)+esc(t),'soft',t):'<span class="nomatch">'+esc(t)+'</span>';
const traditionBtn=t=>DB.sects.some(x=>x.name===t)?btn('tradition',esc(t),'soft',t):link(source('sect',(DB.records['教派'].find(s=>s.name===t)||{}).id),t,'soft');
function related(x){return '<div class="chips">'+(x.places||[]).map(locBtn).join('')+(x.sects||[]).map(traditionBtn).join('')+'</div>'}
function people(){
 main.innerHTML='<section class="wrap">'+heading('神明与上师','从像名查找壁画和馆藏。人物分类、藏文名与联网配图来自观藏。','97 位')+'<div class="bar groups">'+['全部','佛','菩萨','本尊','女尊','护法','上师'].map((s,i)=>btn('people',s,!i?'on':'',s)).join('')+'<input id="who" type="search" placeholder="查找人物" aria-label="查找人物"></div><div class="persons"></div></section>';
 let val='全部';const filter=()=>{const list=figures.filter(x=>(val==='全部'||x.type===val)&&norm(x.name+x.tib).includes(norm($('#who').value)));
 $('.persons').innerHTML=list.map(x=>btn('figure','<figure><img loading="lazy" alt="'+esc(x.name)+'" src="'+esc(x.preview)+'"></figure><small>'+esc(x.type)+'　'+esc(x.id)+'</small><div>'+esc(x.name)+icon('arrow',17)+'</div><span lang="bo">'+esc(x.tib)+'</span>','',x.id)).join('')||'<p>没有匹配的人物</p>'};
 actions.people=(v,b)=>{val=v;$$('.groups button').forEach(t=>t.classList.toggle('on',b===t));filter()};$('#who').oninput=filter;filter()
}
function figure(id){
 const x=figures.find(x=>x.id===id),hits=all.filter(y=>match(y,x.name));
 popup('<div class="eyebrow">'+x.type+' · '+x.id+'</div><h2>'+esc(x.name)+'</h2><p lang="bo">'+esc(x.tib)+'</p>'+link(source('deity',x.id),'观藏人物档案')+'<h4>名称与别名匹配 · '+hits.length+' 件</h4>'+hits.slice(0,7).map(y=>btn('open','<span>'+esc(y.title)+'</span><small>'+esc(y.place)+'</small>','row',y.id)).join('')+(hits.length?btn('query','浏览全部匹配作品 '+icon('arrow'),'primary',x.name):'<p>目前未找到相关图目，可查看观藏人物档案。</p>'));
}
function places(s){
 const list=DB.places,start=Math.max(0,list.findIndex(x=>x.name===s));
 main.innerHTML='<section class="wrap">'+heading('寺庙与遗址','沿山脉与河谷，查看七地市的 20 处地标。地形与位置仅供导览。','地理图谱')+'<div class="geo"><div id="map"></div><div id="placeInfo"></div></div><div class="locations">'+[...new Set(list.map(x=>x.region))].map(r=>'<div><h4>'+esc(r)+'</h4>'+list.filter(x=>x.region===r).map(x=>btn('place',esc(x.name),'',list.indexOf(x))).join('')+'</div>').join('')+'</div><details class="siteIndex"><summary>按目录地点找画　·　'+new Set(index.map(x=>x.place).filter(n=>n!=='地点待考')).size+' 处</summary><div class="chips">'+[...new Set(index.map(x=>x.place))].sort((a,b)=>a.localeCompare(b,'zh')).map(t=>btn('siteFilter',esc(t)+' '+index.filter(x=>x.place===t).length,'soft',t)).join('')+'</div></details></section>';
 function change(i){
 activeAnchor=list[i].name;$('#placeInfo').scrollTop=0;
 let p=list[i],entries=all.filter(x=>match(x,p.name)),events=DB.history.filter(h=>h.places.includes(p.name));
 $('#placeInfo').innerHTML='<div class="eyebrow">'+esc(p.region)+'　/　'+esc(p.county)+'</div><h2>'+esc(p.name)+'</h2><small>'+esc(p.era)+'　·　'+esc(p.alt)+'</small><p>'+esc(p.desc)+'</p><div class="artstrip">'+entries.filter(x=>x.group==='local').slice(0,4).map(x=>btn('open','<img alt="'+esc(x.title)+'" src="'+x.img+'">','',x.id,x.title)).join('')+'</div>'+related(p)+'<div class="chips">'+(entries.length?btn('query','相关作品 '+entries.length+icon('arrow',17),'primary',p.name):'<small>暂无匹配作品</small>')+(events.length?btn('time','历史节点 '+events.length,'soft',p.name):'')+'</div>'+link(p.source,p.sourceTitle);
 $$('[data-act="place"]').forEach(b=>b.classList.toggle('on',+b.dataset.v===i))
 }
 const mapEl=$('#map');
 atlas=window.mountAtlas(mapEl,list,change,start);change(start);
 if(!window.RELIEF){
  const script=document.createElement('script');script.src='relief.js';
  script.onload=()=>{if(!mapEl.isConnected)return;const selected=list.findIndex(p=>p.name===activeAnchor);atlas.destroy();atlas=window.mountAtlas(mapEl,list,change,selected<0?start:selected);};
  document.head.append(script)
 }actions.place=v=>{atlas.select(+v);change(+v);activeAnchor=list[+v].name;if($('#map').getBoundingClientRect().bottom<80)$('#map').scrollIntoView()}
}
function sects(s){
 main.innerHTML='<section class="wrap">'+heading('教派与传承','六条传承导读，循人物、寺庙及文献继续探索。地标只标注历史关联。','传承谱系')+'<div class="traditions">'+DB.sects.map((x,i)=>'<article id="s'+i+'"><div class="eyebrow">0'+(i+1)+'　/　'+esc(x.era)+'</div><h2>'+x.name+'</h2><p>'+esc(x.desc)+'</p><small>相关人物</small>'+'<div class="chips">'+x.founders.split('、').map(n=>{let f=figures.find(v=>norm(v.name)===norm(n));return f?btn('figure',esc(n),'soft',f.id):all.some(v=>match(v,n))?btn('query',esc(n),'soft',n):'<span class="nomatch">'+esc(n)+'</span>'}).join('')+'</div>'+related(x)+'<div class="bar">'+link(x.source,x.sourceTitle)+btn('time','关联历史 '+icon('arrow',16),'',x.name)+'</div></article>').join('')+'</div><h2>观藏 · 传承索引</h2><div class="chips">'+DB.records['教派'].map(x=>link(source('sect',x.id),x.name,'soft')).join('')+'</div></section>';
 const i=DB.sects.findIndex(x=>x.name===s);if(i>=0){let elt=$('#s'+i);elt.classList.add('accent');requestAnimationFrame(()=>elt.scrollIntoView({block:'center'}))}
}
function timeline(s){
 let list=DB.history.filter(x=>!s||[...x.places,...x.sects].includes(s));
 main.innerHTML='<section class="wrap">'+heading('壁画年代记','从七世纪的大昭寺，到古格五殿的保护。年代对应这段历史，画作的绘制时间可能更晚。','历史')+'<div class="bar groups">'+btn('time','图志导读　22','on')+btn('extHistory','观藏事件　33')+(s?btn('time',esc(s)+' '+icon('close',14),'soft'):'')+'</div><section class="timeline">'+(list.length?list.map(x=>'<article><div class="period">'+esc(x.period)+'</div><div><h2>'+esc(x.title)+'</h2><p>'+esc(x.desc)+'</p>'+related(x)+link(x.source,x.sourceTitle)+'</div></article>').join(''):'<p>这条传承还没有独立的历史节点。</p>'+btn('time','查看所有节点','primary'))+'</section></section>'
}
function about(){
 popup('<div class="eyebrow">西藏壁画与喜马拉雅艺术</div><h2>关于藏壁图志</h2><p>这是一部独立制作的看画手册。18 张壁画和现场图片来自维基共享资源，另有 18 件克利夫兰艺术博物馆开放藏品。每件的详情底部可查作者、原图与许可。导览文字依据图像撰写。</p><p>观藏目录收录本次可见的 1,544 条作品索引、97 位神明与上师、19 条传承及 33 条事件。保留原站的名称与归类，未逐件鉴定。联网预览由原站提供，可能变更或失效，图像权利归原权利人。这里不代表观藏或馆方。</p><p>收藏与笔记只存在当前浏览器，移动文件或清理缓存前请先导出。按 / 搜索，方向键换画，Esc 返回。手机双指缩放。</p><h4>产品参考与资料</h4>'+
 [['https://guanzang.com/','观藏 · 壁画及人物索引'],['https://cave17.e-dunhuang.com/','数字敦煌 · 专题导览'],['https://rubinmuseum.org/projecthimalayanart/','鲁宾博物馆 · 地图与历史'],['https://www.himalayanart.org/','喜马拉雅艺术资源 · 分类检索'],['https://artsandculture.google.com/story/tAWxiq4aJtXv5w','Google 艺术与文化 · 局部阅读'],['https://iiif.io/get-started/iiif-viewers/','Mirador · 并排比对'],['https://whav.univie.ac.at/','维也纳大学 · 西喜马拉雅档案'],['https://www.clevelandart.org/open-access','克利夫兰艺术博物馆 · 开放计划'],['https://registry.opendata.aws/terrain-tiles/','Mapzen Terrain Tiles · 地形数据'],['https://github.com/tilezen/joerd/blob/master/docs/attribution.md','地形署名 · USGS、NOAA'],['https://www.openstreetmap.org/copyright','© OpenStreetMap 贡献者'],['https://whc.unesco.org/en/list/707/maps/','联合国教科文组织 · 地图']].map(([u,t])=>link(u,t,'row')).join('')+'<h4>图像署名与许可</h4>'+[...murals,...museum].map(x=>'<p>'+esc(x.title)+'</p>'+credits(x)).join(''))
}
Object.assign(actions,{siteFilter:v=>{route('home','index');showFilter=true;place=v;collection()},figure,mapPlace:v=>route('places','local','',v),tradition:v=>route('sects','local','',v),time:v=>route('history','local','',v),extHistory:()=>{
 $('.groups').innerHTML=btn('time','图志导读　22')+btn('extHistory','观藏事件　33','on');
 $('.timeline').innerHTML=DB.records['历史'].map(x=>link(source('history',x.id),x.time+'　'+x.name,'row')).join('')
}});



const paths=[
 ['弥勒的三种面貌','白居寺的墙、藏地铜像、丝线绣像','A2 C154788 C119786','先看江孜壁画中，脸与肩怎样从青黑底色里显出来。对照铜像的坐姿，再找找绣像中谁围绕着主像。试着只看双手，三幅作品用什么方式把注意力引到画面中央？'],
 ['米拉日巴的五幅壁画','布达拉宫、坚耶寺、日美拉康、森布日寺','M1352 M123 M236 M337 M338','从布达拉宫的修行图出发，比较独处与多人同框。最后打开北壁东西对照，左图为森布日寺修行室北壁西侧，右图为同一面墙的东侧。画面有剥落、人物难辨时，请查看原记录，勿凭残片判断故事。'],
 ['托林寺的水与人','同一座寺的两种水纹','A3 A5 A12 A8 A15','先看东北塔里断开的船身，再看红殿中层层叠起的细线。遮掉人物，只留下水面，哪一边更急？然后再回到供养人的眉眼，找一条同样流畅的轮廓线。'],
 ['从古格到江孜','先看殿堂，再看墙上的故事','A1 A13 A17 A9 A2','从古格红殿树下的立像，转到札布让的莲座，再沿江孜回廊看木柱怎样划分画面。对比主像身旁较小的人物，看看视线怎样被引向中心。'],
 ['观音的手与眼','象牙、黄铜、布本、泥塑和木雕','C143894 C148827 C150723 C154818 C141756','从立像的手势开始，在布本画中寻找层层展开的手臂，最后回看体量更小的两件作品。边框和环形构图，怎样在有限的空间里排下这么多形象？']
];
function tours(which=''){
 const i=Number(which)||0,x=paths[i];activeTour=i;items=x[2].split(' ').map(k=>byId[k]);
 main.innerHTML='<section class="wrap">'+heading('看画路线','从一幅画走向另一幅。每条路线都能直接对照前两件，再自由换画。','专题')+'<div class="routes">'+paths.map((r,j)=>btn('tour','<span>0'+(j+1)+'</span>'+r[0],i===j?'on':'',j)).join('')+'</div><section class="routeInfo"><div class="eyebrow">'+esc(x[1])+'</div><h2>'+x[0]+'</h2><p>'+x[3]+'</p><div class="chips">'+btn('firstTwo',icon('compare',17)+'并排细看','primary')+btn('open','从第一件开始 '+icon('arrow',16),'soft',items[0].id)+(i===1?btn('milaPair','北壁东西对照','soft')+btn('figure','米拉日巴档案','soft','P044'):'')+'</div></section><div class="cards">'+items.map(card).join('')+'</div>'+(i===1?'<p class="hint" style="margin-top:22px">观藏预览需联网。五幅作品按本次题名与人物标注选取。</p>':'')+'</section>'
}
Object.assign(actions,{milaPair:()=>{current=byId.M337;compareId='M338';synced=false;viewer()},tour:v=>tours(v),firstTwo:()=>{current=items[0];compareId=items[1].id;synced=false;viewer()}});
function start(){
 const s=location.hash.slice(1);
 if(/^tour[1-5]$/.test(s))route('tours','local','',+s.slice(-1)-1);
 else if(Object.hasOwn(navs,s))route(s);
 else{route('home');if(/^([ACM]\d+)$/.test(s)&&byId[s])openWork(s)}
}



// Store only reading position and catalogue keys. Private comparison files stay in memory.
function snapshot(){
 return {v:1,page,group,q,place,kind,dense,showFilter,limit,slide,activeAnchor,activeTour,id:(current&&current.id)||'',pair:compareId==='localFile'?'':compareId,y:scrollY}
}
function remember(push){
 const h=snapshot(),part=h.id|| (page==='tours'?'tour'+(activeTour+1):page);
 try{history[push?'pushState':'replaceState'](h,'','#'+part)}catch{}
}
function restore(h){
 if(!h||h.v!==1||!Object.hasOwn(navs,h.page)){start();return}
 slide=h.slide;dense=h.dense;route(h.page,h.group,h.q,h.page==='tours'?h.activeTour:h.activeAnchor);
 if(page==='home'){place=h.place;kind=h.kind;showFilter=h.showFilter;limit=h.limit;collection()}
 if(h.id&&byId[h.id]){current=byId[h.id];compareId=byId[h.pair]?h.pair:'';synced=false;viewer()}
 requestAnimationFrame(()=>scrollTo(0,h.y))
}
history.scrollRestoration='manual';
restore(history.state);
window.addEventListener('popstate',e=>restore(e.state));
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');
 if(b&&actions[b.dataset.act]&&!box.open)remember(false)
},true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||!actions[b.dataset.act])return;
 const a=b.dataset.act;
 if(['nav','saved','tab','query','mapPlace','tradition','time','tour','siteFilter','open','firstTwo','milaPair','clear'].includes(a))remember(true);
 else if(['layout','slide','step','more','filter','resetFilter','place','closeLens','back','pair'].includes(a))remember(false)
});
document.addEventListener('change',e=>{if(['region','kind'].includes(e.target.id))remember(false)});
window.addEventListener('pagehide',()=>remember(false));
lens.addEventListener('cancel',()=>remember(false));
