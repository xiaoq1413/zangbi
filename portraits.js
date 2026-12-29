'use strict';
const coverIds=figures.slice(0,18).map(x=>x.id).concat('P039 P027 P038 P005 P023 P205 P003 P004 P044'.split(' '));
const personById=Object.fromEntries(figures.map(x=>[x.id,x]));
const tied={A2:'P007',A4:'P033',A6:'P192',A8:'P205',A10:'P047',C144961:'P005',C153618:'P076',C143894:'P002',C157009:'P076',C148827:'P002',C154338:'P012',C151002:'P018',C150723:'P027',C154788:'P007',C161703:'P001',C154818:'P002',C154391:'P019',C160048:'P006',C150468:'P003',C119786:'P007',C136332:'P020',C141756:'P002'};
for(const w of all) {
 const fid=w.figureId||tied[w.id]||((figures.find(p=>p.name===w.who)||{}).id);
 if(fid){w.figureId=fid;w.lookup+=' '+norm(personById[fid].name)}
}
const associations={P197:['C154391'],P022:['C154338'],P011:['C119786'],P002:['C150723','C150493']};
const worksFor=id=>all.filter(w=>w.figureId===id||(associations[id]||[]).includes(w.id));
const profileWorks=Object.fromEntries(figures.map(p=>[p.id,worksFor(p.id)]));
function personOnWork(w){
 let ps=figures.filter(p=>profileWorks[p.id].includes(w));
 return ps.length?'<div class="chips">'+ps.map(p=>btn('figure',esc(p.name)+' · 读故事 '+icon('right',13),'soft',p.id)).join('')+'</div>':''
}
const artPick=['F001','P044','P023','P004','P012','P001','P010','P008','P210','P036','P005','P003','P076','P020','P027'];
const coverWork=p=>profileWorks[p.id].find(w=>w.id.startsWith('C99')&&w.id.length===6)||profileWorks[p.id].find(w=>w.id==='C155774')||profileWorks[p.id].find(w=>w.group==='museum')||profileWorks[p.id].find(w=>w.group==='local')||profileWorks[p.id].find(w=>w.title.includes(p.name))||profileWorks[p.id][0];
function illustration(p,mode='colour',thumb=false){
 const pos=coverIds.indexOf(p.id),w=coverWork(p);
 if(mode==='colour'&&pos!==-1)return ['<span class="painted" role="img" aria-label="'+esc(p.name)+'重彩创作" style="background-image:url(assets/newar-0'+(1+Math.floor(pos/9))+'.webp);background-position:'+((pos%3)*50)+'% '+(Math.floor(pos/3)%3*50)+'%"></span>','尼泊尔风格重彩 · AI 示意'];
 if(p.id==='F001')return ['<img src="'+(thumb?'assets/museum/thumb/cundi.webp':'assets/museum/cundi.jpg')+'" alt="明人画准提菩萨">','明人画准提菩萨 · 台北故宫'];
 const src=mode==='bronze'?null:w;
 const img=src?(thumb?museumThumb(src.img):src.img):p.preview;
 return ['<span class="ghost">'+seal+'</span><img loading="lazy" alt="'+esc(src?src.title:p.name)+'" src="'+esc(img)+'">',src?(src.group==='index'?'观藏 · 壁画':src.group==='local'?'壁画实景':src.sub.split(' · ').slice(0,2).join(' · ')):'观藏 · 造像']
}
function readingEntry(){
 return '<section class="shelf">'+btn('figure','<img src="assets/museum/thumb/cundi.webp" alt=""><span><small>主尊故事　/　准提佛母</small><strong>一面镜子，如何成为一座坛？</strong></span>'+icon('arrow',22),'','F001')+btn('nav','浏览 98 篇 '+icon('right',14),'','people')+'</section>'
}
let personGroup='全部',personMode='colour',personQuery='';
function people(){
 main.innerHTML='<section class="wrap reliquary"><div class="pHead"><div><div class="eyebrow"><i></i> 主尊图谱　/　98 篇 <a class="daoLink" href="dao/index.html">道境图志 ↗</a></div><h1>神明与上师</h1></div><div class="modes">'+[['colour','重彩造像'],['works','古画与馆藏'],['bronze','原图']].map(([v,l])=>btn('showStyle',l,personMode===v?'on':'',v)).join('')+'</div></div><div class="bar groups">'+['全部','佛','菩萨','本尊','女尊','护法','上师'].map(s=>btn('people',s,personGroup===s?'on':'',s)).join('')+'<input id="who" type="search" placeholder="搜主尊、故事或经名" aria-label="查找人物" value="'+esc(personQuery)+'"></div><div class="subNote"></div><div class="persons"></div></section>';
 const filter=()=>{
 const term=norm(personQuery);
 const list=figures.filter(p=>(personGroup==='全部'||p.type===personGroup)&&norm([p.id,p.name,p.tib,READINGS[p.id].ask,READINGS[p.id].story,...READINGS[p.id].refs.map(r=>r[0])].join(' ')).includes(term));
 if(term)list.sort((a,b)=>Number(norm(b.name).includes(term))-Number(norm(a.name).includes(term)));
 if(personMode==='works'&&!term)list.sort((a,b)=>{let score=p=>artPick.includes(p.id)?artPick.indexOf(p.id):profileWorks[p.id].some(w=>w.group!=='index')?15:profileWorks[p.id].length?20:25;return score(a)-score(b)});
 $('.subNote').innerHTML='<small>'+(personMode==='colour'?'27 幅尼泊尔风格 AI 重彩示意':personMode==='works'?'从同一尊像看不同的画派与材质。部分图录需联网。':'人物原图来自观藏，另附准提特别篇。')+'</small>'+btn('figure','读准提篇 '+icon('right',13),'source','F001');
 $('.persons').innerHTML=list.map(p=>{let [pic,caption]=illustration(p,personMode,true);
 return btn('figure','<figure>'+pic+'</figure><small>'+esc(caption)+'</small><div>'+esc(p.name)+icon('arrow',17)+'</div><span class="ask">'+esc(READINGS[p.id].ask)+'</span>','',p.id)}).join('')||'<p>没有匹配的人物。'+btn('clearPeople','重置筛选','source')+'</p>'
 };
 actions.clearPeople=()=>{personGroup='全部';personQuery='';people()};
 actions.people=(v,b)=>{personGroup=v;$$('.groups button').forEach(t=>t.classList.toggle('on',b===t));filter()};
 actions.showStyle=(v,b)=>{personMode=v;$$('.modes button').forEach(t=>t.classList.toggle('on',b===t));filter()};
 $('#who').oninput=e=>{personQuery=e.target.value;filter()};filter()
}
function detailArt(id){
 const p=personById[id],works=profileWorks[id].filter(w=>w.group!=='index').slice(0,8);
 const modes=[];
 if(coverIds.includes(id))modes.push(['colour','重彩示意']);
 if(p.preview)modes.push(['bronze','观藏原图']);
 const first=coverWork(p);if(first)modes.push(['works','原作']);
 if(!modes.length)modes.push(['colour','镜坛']);
 const sel=personMode==='works'&&first?'works':personMode==='bronze'&&p.preview?'bronze':modes[0][0];
 const pack=illustration(p,sel);
 return '<div class="folio"><figure>'+pack[0]+(first&&sel==='works'?btn('open','看全图','fullFolio',first.id):'')+'</figure><small>'+esc(pack[1])+'</small><div class="pToggle">'+(modes.length>1?modes.map(([v,l])=>btn('switchPortrait',l,sel===v?'on':'',v)).join(''):'')+'</div></div>'
}
const kinds={名号:'礼敬名号',待核:'文献待核',真言:'真言',陀罗尼:'陀罗尼',经文:'经文',祈请文:'祈请文'};
function figure(id){
 const p=personById[id],r=READINGS[id];if(!p||!r)return;
 const list=profileWorks[id],arts=list.filter(w=>w.group!=='index'),other=list.filter(w=>w.group==='index');
 const next=figures[(figures.indexOf(p)+1)%figures.length];
 const blocks=(r.extra||[]).map(([h,t],i)=>'<details class="extra"><summary>'+esc(h)+'</summary><p>'+esc(t)+'</p></details>').join('');
 const labels=r.type==='名号'?'礼敬用语，未列专属咒文。':r.type==='待核'?'身份或文本未能唯一对应，暂留空缺。':id==='F001'?'地婆诃罗本 T1077 · 依原文分七句。':'对应版本见文末出处。';
 popup('<article data-portrait="'+id+'"><div class="readTop">'+detailArt(id)+'<div class="portraitName"><small>'+esc(id==='F001'?'特别篇 · 汉译经本':p.type+'　/　'+p.id)+'</small><h2>'+esc(p.name)+'</h2><span lang="bo">'+esc(p.tib)+'</span><p>'+esc(r.ask)+'</p>'+btn('readStudy','直达修习 ↓','jumpStudy')+btn('saveProfile',keeperHas(id)?'已收藏':'收藏人物','soft',id)+'</div></div><div class="paper"><h4>故事</h4><p>'+esc(r.story)+'</p>'+blocks+'<h4>'+esc(kinds[r.type]||r.type)+'</h4><div class="verse">'+esc(r.mantra)+'</div><small>'+labels+'</small>'+studyGuide(p,r)+'<a class="joinRead" href="index.html#read/'+(({P006:2,P022:3,P002:4,F001:5,P039:6,P001:7})[id]||1)+'">延伸阅读　·　同一件事，三家怎样看 ↗</a>'+
 (arts.length?'<h4>看原作 · '+arts.length+' 件</h4><div class="artLine">'+arts.map(w=>btn('open','<img loading="lazy" src="'+esc(museumThumb(w.img))+'" alt=""><span>'+esc(w.title)+'<small>'+esc(w.sub)+'</small></span>','',w.id)).join('')+'</div>'+(arts.length>1?btn('materialCompare','并排比较前两件 '+icon('compare',16),'soft',id):''):'')+
 (other.length?'<details class="extra"><summary>相关壁画 · '+other.length+' 件</summary>'+other.map(y=>btn('open','<span>'+esc(y.title)+'</span>'+icon('arrow',14),'row',y.id)).join('')+'</details>':'')+
 '<details class="extra"><summary>原典与图源</summary><div class="refList">'+r.refs.map(([title,url])=>link(url,title)).join('')+(p.preview?link(source('deity',p.id),'观藏原始人物图录'):'')+(coverIds.includes(id)?link('https://rubinmuseum.org/projecthimalayanart/glossary/paubha/','艺术背景 · 纽瓦尔绘画（鲁宾博物馆）'):'')+'</div></details>'+
 '<div class="tailBtns">'+btn('nav','人物目录','soft','people')+btn('copyPortrait','复制链接','soft',id)+btn('figure',esc(next.name)+icon('right',13),'source',next.id)+'</div></div></article>','book');
}
actions.materialCompare=id=>{const [a,b]=profileWorks[id].filter(w=>w.group!=='index');if(!b)return;box.close();current=a;compareId=b.id;synced=false;viewer()};
actions.switchPortrait=(v,b)=>{const k=$('[data-portrait]',box).dataset.portrait,pack=illustration(personById[k],v);$('.folio figure').className='';$('.folio figure').innerHTML=pack[0]+(v==='works'&&coverWork(personById[k])?btn('open','看全图','fullFolio',coverWork(personById[k]).id):'');$('.folio small').textContent=pack[1];$$('.pToggle button').forEach(t=>t.classList.toggle('on',t===b))};
actions.copyPortrait=async(id,b)=>{const url='https://xiaoq1413.github.io/zangbi/?figure='+id;try{await navigator.clipboard.writeText(url);b.textContent='已复制'}catch{let el=$('.copyLink',box);if(!el){el=document.createElement('input');el.className='copyLink';el.readOnly=true;$('.paper').appendChild(el)}el.value=url;el.focus();el.select();b.textContent='长按复制'}};

function keeperHas(id){try{return JSON.parse(localStorage.getItem('three.saved')||'[]').includes('f:'+id)}catch{return false}}
actions.saveProfile=(id,b)=>{try{const s=new Set(JSON.parse(localStorage.getItem('three.saved')||'[]')),k='f:'+id;if(s.has(k))s.delete(k);else s.add(k);localStorage.setItem('three.saved',JSON.stringify([...s]));b.textContent=s.has(k)?'已收藏':'收藏人物'}catch{b.textContent='此处不能保存'}};