(() => {
'use strict';
const $ = s => document.querySelector(s);
const mast = $('#mast'), main = $('#main');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A = window.DAO;
if (!A || !A.people || !A.places || !A.art) {
  main.innerHTML = '<div class="wrap blank"><h1>道境图志</h1><p>图录未能打开，请检查网络并重新加载。</p><a class="solid" href="./">重新加载</a></div>';
  return;
}
const art = A.art.map(a => ({...a, id:String(a.id)}));
const people = Object.keys(A.people).map(id => ({...A.people[id], id}));
const places = A.places.map((p,i) => ({...p, id:String(p.id || ('P' + String(i+1).padStart(2,'0')))}));
const groups = {art, people, places};
const headings = {art:'古画', people:'神谱', places:'宫观', saved:'收藏'};
const title = a => a.title || a.name;
const kind = a => a.kind === '器物' ? '器物' : '古画';
const known = (a,id) => (a.people || []).includes(id);
const artworks = id => art.filter(a => known(a,id)).sort((a,b) =>
  (a.people.length - b.people.length) || (Number(kind(a)==='器物') - Number(kind(b)==='器物')));
const links = (items, ids) => (ids || []).map(id => items.find(x=>x.id===id)).filter(Boolean);
const painting = art.find(a=>a.id==='160137');
const encode = encodeURIComponent;
const path = (k,id) => k + (id ? '/' + encode(id) : '');
const meta = (...v) => v.filter(Boolean).map(x=>esc(x)).join('<span aria-hidden="true"> · </span>');
const ext = (label,url) => /^https?:\/\//i.test(url) ?
  `<a target="_blank" rel="noreferrer noopener" href="${esc(url)}">${esc(label)} ${icon('out')}</a>` : esc(label);
const icons = {
  art:'M6 4h13v16H6a2 2 0 0 1 0-4h13M4 18V5a2 2 0 0 1 4 0v8M10 12l2.5-3 1.6 1.6L16 8l3 4',
  people:'M12 2.4c-1.7 0-2 1.3-1.7 2.3m3.4 0c.3-1-.1-2.3-1.7-2.3M8 9c0-3 1.7-4.5 4-4.5S16 6 16 9s-2.3 5-4 5-4-2-4-5Zm0 6c-3 1-4.5 2.8-5.5 5h19c-1-2.2-2.5-4-5.5-5M8 15l5 5m3-5-4 4',
  places:'M3 20h18M5 17h14M6 17v-6m4 6v-6m4 6v-6m4 6v-6M12 2v2c-2 3-6 4-10 4l2 3h16l2-3c-4 0-8-1-10-4',
  saved:'M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1Z',
  search:'M17 17l4 4M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  close:'M5 5l14 14M19 5 5 19', back:'M20 12H4m7-7-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',
  out:'M6 18 18 6H7m11 0v11', expand:'M3 9V4h6M15 4h6v5M3 15v5h6m6 0h6v-5',
  plus:'M5 12h14M12 5v14', minus:'M5 12h14', fit:'M3 5h18v14H3zM8 12h8',
  link:'M10 14l4-4m-2-3 2-2a4 4 0 0 1 6 6l-3 3a4 4 0 0 1-5 0M12 17l-2 2a4 4 0 0 1-6-6l3-3a4 4 0 0 1 5 0',
  view:'M2 12c6-10 14-10 20 0-6 10-14 10-20 0ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0'
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
const cloud = `<svg class="cloud" viewBox="0 0 132 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
  <path d="M1 24h43c8 0 7-8 0-8h-7c-5 0-5-6 0-6h12c7-11 24-11 32 1 6-10 25-5 23 6h27M9 20h18m-9-4h12M61 27h22c6 0 6-6 0-6h-8c-8 0-7-10-14-10s-7 5-12 5M89 21h26m4 0h7M55 6c10-6 19 2 21 9m8 0c4-7 14-5 15 2"/>
</svg>`;
const key = 'daojing.saved.1';
let saved = new Set(), noticeTimer;
try {
  const data = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(data)) saved = new Set(data);
} catch (_) {}
function notify(msg) {
  const el = $('#notice');
  clearTimeout(noticeTimer);
  el.textContent = msg;
  el.classList.add('show');
  noticeTimer = setTimeout(()=>el.classList.remove('show'), 2200);
}
function save(k,id) {
  const token = path(k,id), on = saved.has(token);
  return `<button class="save" aria-pressed="${on}" data-save="${token}">${icon('saved')}<span>${on ? '已收藏':'收藏'}</span></button>`;
}
const tools = (k,id) => `<div class="tools">${save(k,id)}<button data-share>${icon('link')}复制链接</button></div>`;
const refList = a => !a.refs || !a.refs.length ? '' :
  `<section class="sources"><h2>出典与参考</h2>${a.refs.map(([t,url])=>ext(t,url)).join('')}</section>`;
function masthead(k,home) {
  const active = k==='viewer' ? 'art':k;
  mast.innerHTML = `<div class="wrap bar">
    ${home?`<a class="headlink" href="../index.html">${icon('back')}三家图志</a>`:`<a class="brand" href="#home">道境图志</a>`}
    <nav aria-label="主导航">${Object.keys(headings).map(tab =>
      `<a href="#${tab}" ${active===tab?'aria-current="page"':''}>${icon(tab)}${headings[tab]}</a>`).join('')}</nav>
    <a class="lookup" href="#search" aria-label="搜索">${icon('search')}搜索</a></div>`;
}
function hero(a) {
  if (!a) return '';
  return `<section class="intro">
    <img src="${esc(a.img)}" loading="eager" fetchpriority="high" alt="${esc(a.title)}局部">
    <div class="wrap">${cloud}<h1>道境图志</h1>
      <p>从古画识神仙，循故事访宫观</p>
      <div class="doors"><a class="enter" href="#people">查神仙谱系 ${icon('next')}</a><a class="enter" href="#viewer/${a.id}">${icon('expand')}展开长卷</a></div>
      <a class="caption" href="#art/${a.id}">${esc(a.era)}《${esc(a.title)}》局部 ${icon('next')}</a>
    </div></section>`;
}
function picture(a,full=false) {
  const many=(a.people||[]).length>1;
  return `<div class="picture${a.side?' leaf '+a.side:''}${many?' group-picture':''}"><img loading="lazy" decoding="async" src="${esc(full?a.img:'art/thumb/'+a.id+'.webp')}" alt="${esc(a.title)}">
    <span>${many?'古画群像':kind(a)+'局部'}</span></div>`;
}
function portrait(p,a,full=false) {
  if(a&&a.id.match(/^B00[1-7]$/)){
    const pos={B001:[81,63,39,21,4],B002:[73,56,38,19,5],B003:[72,42,16],B004:[81,65,49,35,19],B005:[86,75,60,45,29,12],B006:[75,54,40,23],B007:[86,66,50,25,9]};
    const center=pos[a.id][a.people.indexOf(p.id)];
    const left=Math.max(-365,Math.min(0,50-4.65*center));
    return `<div class="picture detailcut"><img src="${esc(a.img)}" loading="lazy" decoding="async" style="left:${left}%" alt="${esc(p.name)}，${esc(a.title)}局部"><span>手卷局部</span></div>`;
  }
  if(a&&a.id==='B010')return `<div class="picture detailcut officers"><img src="${esc(a.img)}" loading="lazy" decoding="async" style="transform:translateY(-${[23,49,77][a.people.indexOf(p.id)]}%)" alt="${esc(p.name)}，三官群像局部"><span>群像局部</span></div>`;
  if(!a&&!/^D\d\d$/.test(p.id))return `<div class="picture signature"><strong>${esc(p.name)}</strong></div>`;
  const no = Number(p.id.slice(1))-1, cell = no%9;
  return a ? picture(a,full) :
    `<div class="picture painted" role="img" aria-label="${esc(p.name)}，AI 创作示意" style="background-image:url(${no<9?'divine':'sages'}.webp);background-position:${cell%3*50}% ${Math.floor(cell/3)*50}%"><span>AI 创作</span></div>`;
}
function figure(p,a,ai) {
  if(!a&&p.group==='北斗七元与辅弼'){
    const group=art.find(x=>x.id==='B008');
    return '<a href="#viewer/B008">'+picture(group,true)+'</a><figcaption><a href="#art/B008">明代北斗群像 · 各星未逐一题名 ↗</a></figcaption>';
  }
  if (!a&&!/^D\d\d$/.test(p.id))return '<figcaption class="unknown">本尊独立图像待考，先读传记与出处。</figcaption>';
  const original = !!a && !ai;
  return (original ? `<a href="#viewer/${a.id}" aria-label="放大查看${esc(a.title)}">${portrait(p,a,true)}</a>` : portrait(p,null))
    + `<figcaption>${original ? `<a href="#art/${a.id}">${a.title.startsWith("《") ? esc(a.title) : "《"+esc(a.title)+"》"}${icon('next')}</a>` : 'AI 重彩示意，非馆藏原作'}</figcaption>`
    + (a && /^D\d\d$/.test(p.id) ? `<button data-portrait="${p.id}" aria-pressed="${ai}">${icon('view')}${original?'查看 AI 重彩示意':'切回原图'}</button>` : '');
}
function card(k,a) {
  const name = esc(title(a)), href = '#' + path(k,a.id);
  if (k==='places') return `<a class="place" href="${href}">
    <small>${esc(a.region)}</small><h3>${name}</h3>
    <p>${esc(a.story)}</p>${icon('next')}</a>`;
  const person = k==='people';
  return `<a class="tile${!person&&kind(a)==='器物'?' object':''}" href="${href}">
    ${person ? portrait(a,artworks(a.id)[0]) : picture(a)}
    <div class="tileinfo"><h3>${name}</h3>
    <small>${person?esc(a.group):meta(a.era,/第.+叶$/.test(a.medium)?a.medium.split(' · ').pop():a.author||a.museum)}</small></div></a>`;
}
function grid(k,items) {
  return `<div class="grid ${k}">${items.map(x=>card(k,x)).join('')}</div>`;
}
function section(k,list,h) {
  return list.length ? `<section class="related"><h2>${esc(h||headings[k])}</h2>${grid(k,list)}</section>` : '';
}
const empty = (h,p,href,label) => `<div class="blank"><h2>${esc(h)}</h2><p>${esc(p)}</p>
  <a href="${href}" class="solid">${esc(label)}</a></div>`;
const order = ['唐','宋','元','明','清'];
const label = (k, x) => k==='art' ? (x.era.includes("刊本年代未详")?"刊年待考":order.find(t=>String(x.era).includes(t))||x.era) : k==='people' ? x.group : x.region.split(/[·・]/)[0];
function treeNav(params) {
  const code=params.get('branch'), flat=code==='all';
  const cur=A.trees.find(g=>g.id===code)||A.trees[0];
  const names=['三清四御','日月星斗','四灵诸宿','雷部护法','山海祠祀','道脉祖师','八仙仙传','人间百业','冥司十王'];
  const sectionTitle=flat?'全部条目':cur.title;
  return `<div class="wrap catalogue families">
    <div class="family-head"><h1>神仙谱系</h1><a href="#people?branch=all" ${flat?'aria-current="true"':''}>全部 ${people.length} 篇 ${icon('next')}</a></div>
    <div class="branchbar" aria-label="选择谱系">${A.trees.map((t,i)=>`<a href="#people?branch=${t.id}" ${!flat&&t===cur?'aria-current="page"':''}>${esc(names[i]||t.title)}</a>`).join('')}</div>
    <p class="preface">${flat?'按人物与群像条目收录。故事、图像、课诵均附出处，部分人物尚未找到题名明确的古画。':esc(cur.lead)}</p>
    ${flat?grid('people',people):`<div class="branches" aria-label="${esc(sectionTitle)}">${cur.groups.map((v,i)=>`<section class="branch"><div><span>第${'一二三四五六七八九十'[i]}组</span><h2>${esc(v.title)}</h2><p>${esc(v.desc)}</p></div><div class="twig">${links(people,v.ids).map(p=>`<a href="#people/${p.id}">${portrait(p,artworks(p.id)[0])}<h3>${esc(p.name)}</h3></a>`).join('')}</div></section>`).join('')}</div>
    <div class="sources">${cur.ref?ext(...cur.ref):''}</div>`}
    <p class="hint">按宫观、师承与传说分组，同一人可见于多处。各派奉祀有异。古籍中的仪式、功效与神异故事依原书语境阅读。</p>
    </div>`;
}
function kinship(x) {
 const rows=[];
 for(const t of A.trees) for(const v of t.groups) if(v.ids.includes(x.id)){
   rows.push(`<section class="pathline"><a class="pathlink" href="#people?branch=${t.id}">${esc(t.title)}　/　${esc(v.title)} ${icon('next')}</a><p>${esc(v.desc)}</p>
    <div>${links(people,v.ids).map(y=>y.id===x.id?`<b>${esc(y.name)}</b>`:`<a href="#people/${y.id}">${esc(y.name)}</a>`).join('')}</div></section>`);
 }
 return rows.join('');
}
function recite(key,title,scope) {
 const [text,name,url]=A.readings[key];
 return `<details class="script"><summary>${esc(title)}<span>${esc(key)}${key==='北斗咒'?'节选':''}</span></summary>
   <p>${esc(scope)}</p><blockquote>${esc(text)}</blockquote>${ext('《'+name+'》',url)}</details>`;
}
function daily(x) {
 const cross=x.group.includes('十王图');
 const ode=x.ode?recite(x.ode,/(三官|三茅|雷霆)/.test(x.ode)?'合诰':'宝诰','诰文从皈命礼、功德叙述到末尾尊号，可以分段对读。不同课本存有异文。'):'';
 const key=x.chant;
 const scope=key==='北斗咒'?'本节选止于「紫微帝君」，用于对照星名。全文见原经。':key==='土地咒'?'早课所载启请文字，保留原文括注，供文献对读。':'出自道门公共课本，多位人物共用。只选自己明白的句子默读，不必与本篇引文连成一段。';
 const challenge=cross?'佛画与经文':'在家修习';
 const label=cross?'佛教十王图专题 · 诵读和观画分开进行。':'编者整理的日课，可只做其中一步。念诵自然换气，不追求遍数。';
 const plain=x.type.includes('咒文')?'仪式中的节文在此供校读，不接入通用咒，也不据此自行行法。':/诗|小说|史传|敕封|神传|名号|封号|牌文|古籍|民俗|古谣|口称|民间|圣号|神号|祖师语/.test(x.type)?'这段引文按标注体裁读。名号、诗文和史传各有来处，均不能当作专咒。':'引文可独立默读。请以所引经本为准，保留不同版本的读法。';
 return `<section class="day" tabindex="-1">
 <h2>${challenge}</h2><p>${label}</p>
 <section class="verse"><h2>${esc(x.type)} · 本篇选读</h2>
 <blockquote>${esc(x.mantra)}</blockquote><p>${esc(x.related)}</p></section>
 <p>${plain}</p>
 ${ode}
 ${recite(key,cross?'跨传统对读':key==='北斗咒'?'斗部经咒':key==='土地咒'?'课本原文':'通用课诵',cross?'下列为道教晚课开经文字，用以比较两种传统。与南宋十王佛画和上引佛经分读，不能当作十王咒。':scope)}
 ${x.id==='Y01'?'<details class="script"><summary>按序查阅<span>六十干支</span></summary><blockquote>'+esc(x.aliases.split(' ').slice(3).join(' '))+'</blockquote></details>':''}
 <ol class="routine">
 <li><h3>静心</h3><p>${cross?'先看画上的榜题，再读引文。记下画与经中的称号，把不同的字留在原处。':x.ode?'平坐，放松肩背，静听片刻。展开《'+esc(x.ode)+'》，慢读第一行，找到所礼敬的尊号再往下读。':'端身坐稳，双足放松，任呼吸自然。先看清「'+esc(x.name)+'」的名号和出处，心散时重新读一遍题名。'}</p></li>
 <li><h3>分句细读</h3><p>${esc(x.reading)}</p></li>
 <li><h3>静观与体会</h3><p>${esc(x.focus)}</p></li>
 <li><h3>在生活里试一次</h3><p>${esc(x.practice)}</p></li>
 </ol>
 <p class="closing">读毕静坐片刻，晚上再想一想，今天哪一刻用上了这句话？有不明之处，先查原文。正式科仪与法诀须依所学传承。</p></section>`;
}

function collection(k,params,home) {
  if(k==='people'&&!params.has('group'))return treeNav(params);
  const items = groups[k], vals = [...new Set(items.map(x=>label(k,x)).filter(Boolean))];
  if(k==='art') vals.sort((a,b)=>(order.indexOf(a)<0?9:order.indexOf(a))-(order.indexOf(b)<0?9:order.indexOf(b)));
  const filters = k==='art' && items.some(x=>x.kind==='器物') ? vals.concat(['器物']) : vals;
  const selected = filters.includes(params.get('group')) ? params.get('group') : '';
  const list = items.filter(x=>!selected || label(k,x)===selected || (k==='art'&&kind(x)===selected));
  if(home && list[0]===painting)list.push(list.shift());
  const intro = k==='art'&&home, h = k==='art'?'古画与器物':k==='people'?'神仙与圣贤':'宫观寻访';
  const level = intro?'h2':'h1';
  const tabs = [''].concat(filters).map(v=>`<a href="#${k}${v?'?group='+encode(v):''}" ${v===selected?'aria-current="true"':''}>${esc(v||'全部')}</a>`).join('');
  return (intro ? hero(painting) : '') + `<div class="wrap catalogue">
    <div class="sectionbar"><${level}>${h}</${level}><div class="filters" aria-label="分类">${tabs}</div></div>
    ${grid(k,list)}</div>`;
}

function multi(filter) {
  return Object.keys(groups).map(k=>section(k,groups[k].filter(x=>filter(x,k)))).join('');
}
function favorites() {
  const cards = multi((x,k)=>saved.has(path(k,x.id)));
  return `<div class="wrap catalogue"><h1>我的收藏</h1><p class="hint">收藏保存在当前浏览器，可在详情页取消。</p>
    ${cards||empty('还没有收藏','在喜欢的作品、人物或宫观页，轻点「收藏」即可留存。','#art','浏览古画')}</div>`;
}
function matches(query) {
  const q = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!q.length) return `<div class="suggest"><h2>试试搜索</h2>${['仙山图','八仙','真武','太上老君','永乐宫'].map(w=>`<a href="#search?q=${encode(w)}">${w}</a>`).join('')}</div>`;
  return multi((x,k)=>{
    const source = [x.name,x.title,x.icon,x.author,x.region,x.era,x.medium,x.museum,x.group,x.ask,x.mantra,x.type,x.place,x.story,x.desc,x.related,x.practice,x.see,x.aliases,x.reading,x.ode,x.chant,k==='people'?A.trees.flatMap(t=>t.groups.filter(g=>g.ids.includes(x.id)).map(g=>g.title+' '+t.title)).join(' '):'',
      k==='art'?kind(x):headings[k],...links(people,x.people).map(p=>p.name)].join(' ').toLowerCase();
    return q.every(s=>source.includes(s));
  })||empty('没有找到相关条目','试试简短的人名、画名、宫观或朝代。','#search','清空搜索');
}
function search(q) {
  return `<div class="wrap catalogue"><h1>搜索图志</h1>
    <label class="find">${icon('search')}<input id="term" value="${esc(q)}" type="search" autocomplete="off" maxlength="80" aria-label="搜索图志" placeholder="搜索画名、神仙、宫观或经文"></label>
    <div id="results">${matches(q)}</div></div>`;
}
function dossier(k,x) {
  const a = k==='art', person = k==='people';
  const mainArt = person ? artworks(x.id)[0] : null;
  const series = a && x.title.includes(' · ') ? x.title.split(' · ')[0]+' · ' : null;
  const related = a ? section('people',links(people,x.people), x.kind==='器物'?'造像人物':'画中人物')
    + section('people',links(people,x.related).filter(p=>!known(x,p.id)),'延伸阅读')
    + section('art',series?art.filter(b=>b.id!==x.id && b.title.startsWith(series)):[],'同题赏读') :
    person ? section('art',artworks(x.id),'古画与器物中的形象')
      + section('places',places.filter(p=>known(p,x.id)),'相关宫观')
      + section('art',art.filter(b=>(b.related||[]).includes(x.id)&&!known(b,x.id)),'延伸赏读') :
    section('people',links(people,x.people),'相关人物');
  const lead = `<div class="lead">
    <small>${a?meta(kind(x),x.era,x.author,x.medium):esc(person?x.group:x.region)}</small>
    <h1>${esc(title(x))}</h1>
    ${a?`<p class="holding">${esc(x.museum)}</p>
      <div class="origin">${ext('查看原作',x.url)}</div>`:''}
    ${tools(k,x.id)}${person?'<div class="subjump"><button data-jump=".day">直达修习 ↓</button><button data-jump=".pathline">查看谱系 ↓</button></div>':''}
  </div>`;
  const visual = a ?
    `<a class="original" href="#viewer/${x.id}"><img src="${esc(x.img)}" alt="${esc(x.title)}全图"><span>${icon('expand')}放大看全图</span></a>`
    : person ? `<figure class="portrait">${figure(x,mainArt,false)}</figure>` : '';
  const body = a ? `<h2>作品赏读</h2><p>${esc(x.desc)}</p>
    <div class="sources"><h2>图像出处</h2>${ext(x.museum+' · '+x.title,x.url)}
      ${x.license?ext('图像许可 · '+x.license,x.licenseUrl):''}</div>` :
    person ? `<h2>${esc(x.ask)}</h2><p>${esc(x.story)}</p>
    <h2>识像与来历</h2><p>${esc(x.icon)}</p>
    ${daily(x)}<a class="joinRead" href="../index.html#read/${({D18:2,L019:5,D08:4,D03:7,D09:6,D10:3})[x.id]||1}">延伸阅读　·　同一件事，三家怎样看 ↗</a><h2>在谱系中</h2>${kinship(x)}
    <h2>相关地点</h2><p>${esc(x.place)}</p>` :
    `<h2>宫观故事</h2><p>${esc(x.story)}</p><h2>到此看什么</h2><p>${esc(x.see)}</p>`;
  return `<article class="wrap dossier ${k}entry">
    <div class="crumb"><button data-back="${k}">${icon('back')}返回</button>
    <a href="#${k}">${headings[k]}目录</a></div>
    <div class="detail">${visual}<div class="reading">${lead}${body}${refList(x)}</div></div>
    ${related}
    </article>`;
}
function viewer(x) {
  return `<div class="loupe">
    <div class="lensbar">
    <button data-back="art/${x.id}" aria-label="关闭看画">${icon('close')}</button>
    <h1>${esc(x.title)}</h1><a href="#art/${x.id}">作品资料</a></div>
    <div id="stage" tabindex="0" aria-label="放大后拖动查看，支持方向键和加减键">
    <img draggable="false" alt="${esc(x.title)}全图" src="${esc(x.img)}"></div>
    <div class="lensfoot"><p>双击或双指缩放，拖动查看细节</p><div>
    <button data-zoom="minus" aria-label="缩小">${icon('minus')}</button>
    <output id="scale" aria-label="缩放比例">100%</output>
    <button data-zoom="plus" aria-label="放大">${icon('plus')}</button>
    <button data-zoom="fit" aria-label="还原全图">${icon('fit')}全图</button>
    ${x.id==='160137'?'<button data-zoom="scroll" aria-label="从右侧卷首放大细读">卷首</button>':''}
    ${save('art',x.id)}</div></div>
  </div>`;
}
function startViewer() {
  const stage = $('#stage'), image = $('#stage img'), pct = $('#scale');
  let w=0,h=0,bw=0,bh=0, scale=1, dx=0,dy=0, max=12;
  const pointers = new Map();
  let tap=null,last=null;
  const bound = (value,lim) => Math.max(-lim,Math.min(value,lim));
  function paint() {
    dx=bound(dx, Math.max(0,(bw*scale-w)/2));
    dy=bound(dy, Math.max(0,(bh*scale-h)/2));
    image.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${scale})`;
    pct.value=Math.round(scale*100)+'%';
    stage.classList.toggle('canpan',scale>1);
  }
  function resize() {
    if(!image.naturalWidth) return;
    w=stage.clientWidth; h=stage.clientHeight;
    const fit=Math.min(w/image.naturalWidth,h/image.naturalHeight);
    max=Math.max(8,Math.min(36,4/fit));
    bw=image.naturalWidth*fit; bh=image.naturalHeight*fit;
    image.style.width=bw+'px';image.style.height=bh+'px';image.style.left=(w-bw)/2+'px';image.style.top=(h-bh)/2+'px';
    paint();
  }
  function zoom(next, x=0, y=0) {
    const s = Math.min(max,Math.max(1,next));
    dx = x-(x-dx)*s/scale; dy = y-(y-dy)*s/scale;
    scale=s;paint();
  }
  const point = ev=> {
    const r=stage.getBoundingClientRect();
    return {x:ev.clientX-r.left-w/2,y:ev.clientY-r.top-h/2};
  };
  const distance = (a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const pair = () => {
    const [a,b] = Array.from(pointers.values());
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,distance(a,b))};
  };
  stage.addEventListener('pointerdown', ev=>{
    if(ev.button!==0 || pointers.size>=2) return;
    stage.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId,point(ev));
    tap=pointers.size===1 ? {...point(ev),time:Date.now()} : null;
    if(!tap) last=null;
  });
  stage.addEventListener('pointermove', ev=>{
    const prev=pointers.get(ev.pointerId);
    if(!prev) return;
    const p=point(ev), before=pointers.size===2 ? pair():null;
    pointers.set(ev.pointerId,p);
    if(tap && distance(tap,p)>7) tap=null;
    if(before) {
      const next=pair();
      dx+=next.x-before.x;dy+=next.y-before.y;
      zoom(scale*next.d/before.d,next.x,next.y);
    } else { dx+=p.x-prev.x;dy+=p.y-prev.y;paint(); }
  });
  const end = ev=>{
    if(!pointers.delete(ev.pointerId)) return;
    const now=Date.now();
    if(ev.type==='pointerup' && tap && now-tap.time<350) {
      if(last && now-last.time<360 && distance(last,tap)<38) {
        zoom(scale>1.05 ? 1:Math.max(2.5,Math.min(6,h/bh)),tap.x,tap.y);
        last=null;
      } else last=tap;
    }
    tap=null;
  };
  ['pointerup','pointercancel','lostpointercapture'].forEach(e=>stage.addEventListener(e,end));
  stage.addEventListener('wheel',ev=>{
    ev.preventDefault();const p=point(ev);zoom(scale*Math.exp(-ev.deltaY*.002),p.x,p.y);
  },{passive:false});
  $('.lensfoot').addEventListener('click',e=>{
    const btn=e.target.closest('[data-zoom]');if(!btn) return;
    if(btn.dataset.zoom==='scroll' && bh){
      scale=Math.min(max,Math.max(2,h/bh));
      dx=-(bw*scale-w)*.36;dy=0;paint();
      return;
    }
    zoom(btn.dataset.zoom==='fit'?1:scale*(btn.dataset.zoom==='plus'?1.6:1/1.6));
  });
  function keys(ev) {
    if(ev.key==='Escape'){ $('[data-back]').click();return; }
    if(['=','+','-','0'].includes(ev.key)) zoom(ev.key==='0'?1:scale*(ev.key==='-'?1/1.6:1.6));
    else if(ev.key.startsWith('Arrow')) {
      dx+=ev.key==='ArrowLeft'?65:ev.key==='ArrowRight'?-65:0;
      dy+=ev.key==='ArrowUp'?65:ev.key==='ArrowDown'?-65:0;
      paint();
    } else return;
    ev.preventDefault();
  }
  image.onload=resize;
  image.onerror=()=>{ $('.lensfoot p').textContent='图片未加载，请返回作品资料查看馆藏原页。'; };
  if(image.complete) image.naturalWidth?resize():image.onerror();
  window.addEventListener('resize',resize);document.addEventListener('keydown',keys);
  return ()=>{window.removeEventListener('resize',resize);document.removeEventListener('keydown',keys);};
}

let stopViewer=null, shown='', route='';
if ('scrollRestoration' in history) history.scrollRestoration='manual';
function remember() {
  history.replaceState({...history.state,top:window.scrollY},'',location.href);
}
function go(hash) {
  if(hash===location.hash){window.scrollTo(0,0);return;}
  remember();
  history.pushState({from:location.hash || '#home'},'',hash);
  render();
}
function render() {
  if(stopViewer){stopViewer();stopViewer=null;}
  shown=location.href;
  const [page,query] = location.hash.slice(1).split('?');
  const [k,id] = page.split('/'), params=new URLSearchParams(query||'');
  const home = !k || k==='home';
  route=home ? 'art':k;
  const cat=route==='viewer'?'art':route;
  const dataset=Object.prototype.hasOwnProperty.call(groups,cat) ? groups[cat] : null;
  const item=dataset && dataset.find(x=>encode(x.id)===id);
  const zoom=route==='viewer'&&item;
  document.body.classList.toggle('immersive',Boolean(zoom));
  document.body.classList.toggle('home',home);
  masthead(route,home);
  const q=params.get('q')||'';
  main.innerHTML = zoom?viewer(item):item?dossier(cat,item):
    route==='saved'?favorites():route==='search'?search(q):
    (!id&&dataset&&route!=='viewer')?collection(cat,params,home):
    empty('这里没有收录的条目','请从图志首页重新选取。','#home','返回首页');
  const pageTitle=item?title(item):route==='search'?'搜索':headings[cat];
  document.title=home?'道境图志 · 古画、神仙与宫观':(pageTitle? pageTitle+' · ':'')+'道境图志';
  if(zoom) stopViewer=startViewer();
  const y=(history.state&&history.state.top)||0;
  window.scrollTo(0,y);
  if(zoom) $('#stage').focus({preventScroll:true});
  else if(route==='search' && !q) $('#term').focus({preventScroll:true});
  else main.focus({preventScroll:true});
  requestAnimationFrame(()=>{if(y)window.scrollTo(0,y);});
}
function copyLink() {
  const text=location.href;
  function fallback(){
    const ta=document.createElement('textarea');
    ta.value=text;ta.readOnly=true;ta.style.cssText='position:fixed;left:0;top:0;opacity:0';
    document.body.appendChild(ta);ta.focus();ta.select();ta.setSelectionRange(0,text.length);
    let ok=false;
    try {ok=document.execCommand('copy');} catch(_){}
    ta.remove();if(ok) notify('链接已复制');else window.prompt('复制本页链接',text);
  }
  if(navigator.clipboard && navigator.clipboard.writeText)
    navigator.clipboard.writeText(text).then(()=>notify('链接已复制'),fallback);
  else fallback();
}
document.addEventListener('click',ev=>{
  const el=ev.target.closest('a,button');
  if(!el||ev.defaultPrevented||ev.button>0||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey)return;
  if(el.dataset.jump) {
    const dest=main.querySelector(el.dataset.jump);
    if(dest){dest.tabIndex=-1;dest.focus({preventScroll:true});dest.scrollIntoView({block:'start'});}
  } else if(el.dataset.back) {
    if(history.state && history.state.from) history.back();
    else {history.replaceState(null,'','#'+el.dataset.back);render();}
  } else if(el.dataset.portrait) {
    const id=el.dataset.portrait,p=people.find(x=>x.id===id);
    $('.portrait').innerHTML=figure(p,artworks(id)[0],el.getAttribute('aria-pressed')!=='true');
    $('[data-portrait]').focus({preventScroll:true});
  } else if(el.dataset.save){
    const code=el.dataset.save,on=!saved.has(code);
    if(on)saved.add(code);else saved.delete(code);
    el.setAttribute('aria-pressed',String(on));el.querySelector('span').textContent=on?'已收藏':'收藏';
    try{
      localStorage.setItem(key,JSON.stringify([...saved]));
      notify(on?'已加入我的收藏':'已取消收藏');
    }catch(_){notify('当前浏览器仅能临时保存收藏');}
  } else if(el.hasAttribute('data-share')) copyLink();
  else if(el.tagName==='A') {
    const href=el.getAttribute('href');
    if(href==='#main'){ev.preventDefault();main.focus();return;}
    if(href && href.startsWith('#')){
      ev.preventDefault();
      if(route==='viewer' && history.state && history.state.from===href)history.back();
      else go(href);
    }
  }
});
document.addEventListener('input',ev=>{
  if(ev.target.id!=='term')return;
  const q=ev.target.value;
  $('#results').innerHTML=matches(q);
  history.replaceState({...history.state,top:0},'','#search'+(q?'?q='+encode(q):''));
  shown=location.href;
});
window.addEventListener('popstate', render);
window.addEventListener('hashchange',()=>{ if(shown!==location.href)render(); });
window.addEventListener('storage',ev=>{
  if(ev.key!==key)return;
  try {
    saved=new Set(JSON.parse(ev.newValue)||[]);
    if(route==='saved'||$('.save')){remember();render();}
  }catch(_){}
});
render();
})();

