'use strict';
const {ru,art,items}=catalogue,main=document.getElementById('page'),esc=x=>String(x??'').replace(/[&<>"']/g,z=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[z])),find=(a,id)=>a.find(v=>v.id===id),pic=(id,large=false)=>'ru/'+id+(large?'':'-sm')+'.webp',mk=(href,label,cls='')=>'<a class="'+cls+'" href="'+esc(href)+'">'+esc(label)+'</a>',ext=(url,l)=>/^https:\/\//.test(url)?'<a class="ref" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(l)+' ↗</a>':'',sec=(h,l='')=>'<div class="line section"><h2>'+esc(h)+'</h2>'+l+'</div>',sp=(s,cl='quiet')=>'<p class="'+cl+'">'+esc(s)+'</p>',button=(k,label)=>'<button class="outline" data-keep="'+esc(k)+'">'+esc(label)+'</button>';
const get=(k,d=[])=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}},own=()=>get('three.saved'),done=()=>get('three.week'),names=['儒','释','道'],letter='rfd',nb=i=>'一二三四五六七'[i],saved=(k)=>button(k,own().includes(k)?'已收藏':'收藏'),qurl=(q,t='')=>'#find?'+new URLSearchParams({q,t});
function url(k){const [t,id]=k.split(':');return ({r:'#ru/',a:'#art/',d:'dao/index.html#',b:'fo.html#',f:'fo.html#figure-',w:'#read/'})[t]+id}
function side(k){return ({r:'儒',a:'儒',d:'道',b:'释',f:'释',w:'对读'})[k[0]]}
function list(rows){return '<div class="cols">'+rows.map(([k,n,c,s,img])=>'<a href="'+esc(url(k))+'" class="item">'+(img?'<img loading="lazy" src="'+esc(img)+'" alt="">':'<div class="symbol">'+side(k)+'</div>')+'<div><b>'+esc(n)+'</b><small>'+esc(c)+'</small></div></a>').join('')+'</div>'}
const entries=ru.map(x=>['r:'+x.id,x.name,x.ask,[x.aliases,x.book,x.group,x.quote,x.story,x.practice].join(' '),x.imgs.length&&x.imgs[0]!=='R033'?pic(x.imgs[x.imgs.length-1]):'']);
const index=[...entries,...art.map(x=>['a:'+x.id,x.title,x.collection,[x.names.join(' '),x.date,x.author,x.medium,x.note].join(' '),x.id==='R033'?'':pic(x.id)]),...week.map((x,i)=>['w:'+(i+1),x[1],x[0],x.flat().join(' ')]),...items],map=new Map(index.map(x=>[x[0],x]));
const search=(v='')=>'<form class="query" role="search"><input type="search" aria-label="搜三家" maxlength="60" name="q" value="'+esc(v)+'" placeholder="搜人名、古画、寺观、原典"><button>搜索</button></form>';
function artSet(ar){return '<div class="strip">'+ar.map(x=>'<a href="#art/'+x.id+'">'+(x.id==='R033'?'<div class="symbol">书影 ↗</div>':'<img loading="lazy" src="'+pic(x.id)+'" alt="">')+'<b>'+esc(x.title)+'</b><small>'+esc(x.collection)+'</small></a>').join('')+'</div>'}
const lines=week.map((x,i)=>'<a href="#read/'+(i+1)+'" class="piece"><span>'+nb(i)+'　'+x[0]+'</span>'+x[1]+'</a>');
function landing(){
 let t=new Date(),i=Math.floor(Date.UTC(t.getFullYear(),t.getMonth(),t.getDate())/86400000)%7,x=week[i];
 return '<div class="line intro"><h1>一卷儒释道</h1>'+search()+'</div><div class="doors">'+[['#ru','ru/R001.webp','儒','先贤图志','孔门问答 · 历代传习'],['fo.html','assets/commons/guge-01.jpg','释','藏壁图志','壁画 · 主尊与上师'],['dao/index.html','dao/art/160137.webp','道','道境图志','古画 · 神谱与宫观']].map(([u,img,k,n,d])=>'<a class="hero" href="'+u+'"><img alt="" src="'+img+'"><div><b>'+k+'</b><span>'+n+'</span><small>'+d+'</small><i>↗</i></div></a>').join('')+'</div><section class="feature"><div><div class="k">今日对读　/　'+x[0]+'</div><h2>'+x[1]+'</h2>'+mk('#read/'+(i+1),'读三家的回答　→','go')+'</div><div>'+x.slice(4).map((z,j)=>mk('#read/'+(i+1)+'?s='+j,names[j]+'　'+z[0],'piece')).join('')+'</div></section>'+sec('从一幅画入门',mk('#about','画作出处 ↗','label'))+'<div class="cols">'+[['#art/R001','孔子与曾参','儒 · 宋人《孝经图》',pic('R001')],['fo.html#A1','耶舍出家','释 · 古格红殿','assets/commons/guge-01.jpg'],['dao/index.html#art/160137','仙山图','道 · 同看山中人物','dao/art/160137.webp']].map(([u,n,l,p])=>'<a class="item" href="'+u+'"><img alt="" loading="lazy" src="'+p+'"><div><b>'+n+'</b><small>'+l+'</small></div></a>').join('')+'</div>'+sec('七日共读',mk('#desk','查看进度','label'))+'<div>'+lines.join('')+'</div>'
}
function hall(filter){
 const options=['全部','孔门','先秦','汉唐','宋元','明清','古画书影'];
 const group=options.includes(filter)?filter:'全部';
 return '<div class="line">'+mk('#top','← 三家图志')+mk('#find?t=儒','检索儒家馆 ↗','label')+'</div><a class="banner cover" style="display:block" href="#art/R001"><img src="ru/R001.webp" alt="宋人孝经图"><div><h1>先贤图志</h1>孔子身前的人，为何离席而起？　读画 ↗</div></a>'+sec('从一场问答开始')+sp(ru.length+' 位人物与学者，循孔门、先秦诸子及历代传习分读。古画为后人追绘，书影另标。')+'<div class="filter">'+options.map(g=>mk('#ru?g='+encodeURIComponent(g),g,group===g?'on':'')).join('')+'</div>'+(group==='古画书影'?artSet(art):list(entries.filter((x,i)=>group==='全部'||ru[i].group===group)))
}
function master(x){
 let a=x.imgs.map(id=>find(art,id)).find(z=>z.id!=='R001')||find(art,x.imgs[0]),i=ru.indexOf(x),n=ru[(i+1)%ru.length],t=week.findIndex(w=>w[4][1]===x.name);
 return '<article class="essay"><div class="line">'+mk('#ru','← 先贤图志')+saved('r:'+x.id)+'</div><div class="k">'+x.group+'　/　'+x.id+'</div><h1>'+x.name+'</h1>'+sp(x.aliases)+(a?.id==='R033'?ext(a.source,'王夫之书影 · 原件第 3 帧'):a?'<figure><a href="#art/'+a.id+'"><img src="'+pic(a.id,true)+'" alt="'+esc(a.title)+'"><figcaption>'+esc(a.title)+'　·　图源与大图 ↗</figcaption></a></figure>':'')+'<h2>'+esc(x.ask)+'</h2><p>'+esc(x.story)+'</p><div class="quote">'+esc(x.quote)+'<small>'+esc(x.book)+'</small></div><p>'+esc(x.reading)+'</p><div class="lesson"><b>今日试做</b><p>'+esc(x.practice)+'</p><b>入夜一问</b><p>'+esc(x.reflect)+'</p></div><small>日课为编者建议。以下可回查原典与相关记载。</small><div class="note">'+x.refs.map(([a,b])=>ext(b,a)).join('')+'</div>'+ (x.imgs.length>1?artSet(x.imgs.map(id=>find(art,id))):'')+'<div class="pair">'+mk('#read/'+(t===-1?i%7+1:t+1),'三家对读 →','outline')+mk('#ru/'+n.id,'下一位 · '+n.name,'go')+'</div></article>'
}
function artwork(a){
 return '<article class="essay"><div class="line">'+mk('#ru?g=古画书影','← 古画与书影')+saved('a:'+a.id)+'</div><h1>'+esc(a.title)+'</h1>'+sp([a.date,a.author,a.medium].filter(Boolean).join(' · '))+(a.id==='R033'?'<p>本件仅索引原馆藏，请在原件中翻至第 3 帧。</p>':'<a class="gallery" href="'+pic(a.id,true)+'"><img src="'+pic(a.id,true)+'" alt="'+esc(a.title)+'"></a>')+sp(a.collection)+'<p>'+esc(a.note)+'</p>'+ext(a.source,'查原件')+ext(a.licenseUrl||a.source,a.license)+'<div class="pair">'+a.names.map(n=>ru.find(x=>x.name===n)).filter(Boolean).map(x=>mk('#ru/'+x.id,'读'+x.name,'go')).join('')+'</div></article>'
}
function lessons(i,part){
 const x=week[i],s=[0,1,2].includes(part)?part:-1;
 const pos=done();
 return '<article class="essay"><div class="line">'+mk('#top','← 三家图志')+saved('w:'+(i+1))+'</div><div class="weeknum">'+week.map((w,j)=>'<a class="'+(j===i?'on':'')+'" href="#read/'+(j+1)+'"><small>'+(pos.includes(j)?'已读':'第'+nb(j)+'日')+'</small>'+w[0]+'</a>').join('')+'</div><h1>'+x[1]+'</h1><p>'+x[2]+'</p><div class="filter">'+['三家对读','只读儒家','只读佛家','只读道家'].map((v,j)=>mk('#read/'+(i+1)+(j?'?s='+(j-1):''),v,s===j-1?'on':'')).join('')+'</div>'+x.slice(4).map(([t,who,l,u,n,a],j)=>{
 const k=[j===0?'r:'+ru.find(z=>z.name===who).id:'','f:'+who,'d:people/'+who][j];
 return s>=0&&s!==j?'':'<div class="block"><div class="k">'+names[j]+'　/　'+l+'</div><h2>'+t+'</h2><p>'+n+'</p><div class="lesson"><b>今天试试</b><p>'+a+'</p></div>'+ext(u,'查原典')+mk(url(k),'延伸人物 · '+map.get(k)[1]+' ↗','ref')+'</div>'}).join('')+(s<0?'<div class="block"><h3>再看差别</h3><p>'+x[3]+'</p></div>':'')+'<small>各段为编者导读。延伸人物供参看，并非所引篇章的作者。日课按个人情况选做。</small><div class="pair"><button class="outline" data-day="'+i+'" aria-pressed="'+pos.includes(i)+'">'+(pos.includes(i)?'已读 · 撤销':'标记本题已读')+'</button>'+mk('#read/'+((i+1)%7+1)+(s>=0?'?s='+s:''),i===6?'回到第一题':'下一题 →','go')+'</div></article>'
}
function common(){
 const f=get('zbt.1',{}),allkeys=[...new Set([...own(),...(f.favorites||[]).map(x=>'b:'+x),...Object.keys(f.notes||{}).filter(x=>f.notes[x]).map(x=>'b:'+x),...get('daojing.saved.1').map(x=>'d:'+x)])];
 return allkeys.map(k=>map.get(k)).filter(Boolean)
}
function desk(){const c=common(),t=week.findIndex((x,i)=>!done().includes(i));return mk('#top','← 三家图志')+'<h1>我的书房</h1>'+sp('收藏与进度保存在当前浏览器。旧馆藏画笔记只在原画页显示。')+sec('共读进度 · '+done().length+' / 7',mk('#read/'+(t<0?1:t+1),t<0?'重读 →':'接着读 →','go'))+'<div class="weeknum">'+week.map((x,j)=>'<a href="#read/'+(j+1)+'">'+x[0]+'<small>'+(done().includes(j)?'已读':'未读')+'</small></a>').join('')+'</div>'+sec('收藏与笔记 · '+c.length)+(c.length?list(c):sp('在三馆中收藏一位人物、一件作品或一道问题，在这里重新找到它。'))}
function results(p){
 const q=(p.get('q')||'').trim().slice(0,60),t=p.get('t')||'',words=q.toLowerCase().split(/\s+/),a=index.filter(x=>words.every(v=>x.slice(1,4).join(' ').toLowerCase().includes(v))).sort((a,b)=>Number(b[1].includes(q))-Number(a[1].includes(q))),b=a.filter(x=>!t||t===side(x[0])),n=Math.min(Math.max(1,Number(p.get('p'))||1),Math.max(1,Math.ceil(b.length/36)));
 return mk('#top','← 三家图志')+'<h1>三馆检索</h1>'+search(q)+'<div class="filter">'+['',...names,'对读'].map(g=>mk(qurl(q,g),(g||'全馆')+' '+a.filter(x=>!g||side(x[0])===g).length,g===t?'on':'')).join('')+'</div>'+(!q?sp('试试这些词')+'<div class="filter">'+['论语','孔子','孝经','米拉日巴','准提','永乐宫','王重阳','知足'].map(x=>mk(qurl(x),x)).join('')+'</div>':'')+(b.length?list(b.slice((n-1)*36,n*36)):'<p>没有找到相符的条目。'+mk('#find','清空条件','ref')+'</p>')+'<div class="filter">'+(n>1?mk(qurl(q,t)+'&p='+(n-1),'上一页'):'')+(b.length>36?n+' / '+Math.ceil(b.length/36):'')+(b.length>n*36?mk(qurl(q,t)+'&p='+(n+1),'下一页'):'')+'</div>'
}
function about(){return '<article class="essay">'+mk('#top','← 三家图志')+'<h1>凡例与图源</h1><p>儒家馆按传习与学术脉络收录人物。书影只说明文献，传世画像也有后世摹绘和旧题，不作真容依据。可在每件作品下查图源与授权说明。</p><p>藏壁图志保留实物、外部图录与尼泊尔风格 AI 重彩示意的区别。道境图志保留宫观、古画与神谱各自的文献出处。馆内收录的数量包括题材索引，不代表所有作品都有本站高清图。</p><p>七日对读从同一个处境出发，读不同的文本。佛教部分以《佛子行三十七颂》为线索，道教部分选用全真著述与善书，均未涵盖全部流派。日课是当代阅读练习，正式仪轨请依所属传承。</p><div class="note">'+mk('#art/R001','儒 · 宋人孝经图')+mk('fo.html#A1','释 · 耶舍出家')+mk('dao/index.html#art/160137','道 · 仙山图')+'</div></article>'}
function draw(){
 if(oldRoute())return;
 const [path,query]=location.hash.slice(1).split('?'),[r,id]=path.split('/'),p=new URLSearchParams(query);
 main.innerHTML=r==='ru'?(find(ru,id)?master(find(ru,id)):hall(p.get('g'))):r==='art'&&find(art,id)?artwork(find(art,id)):r==='read'?lessons(week[+id-1]?+id-1:0,p.has('s')?Number(p.get('s')):-1):r==='desk'?desk():r==='find'?results(p):r==='about'?about():landing();
 document.title=(main.querySelector('h1')?.textContent||'儒释道')+' · 三家图志';window.scrollTo(0,0)
}
main.addEventListener('submit',e=>{e.preventDefault();const h=qurl(e.target.elements.q.value);if(location.hash===h)draw();else location.hash=h});
main.addEventListener('click',e=>{const b=e.target.closest('[data-keep],[data-day]');if(!b)return;
 const day=b.hasAttribute('data-day'),key=day?'three.week':'three.saved',id=day?+b.dataset.day:b.dataset.keep,s=new Set(get(key));if(s.has(id))s.delete(id);else s.add(id);
 try{localStorage.setItem(key,JSON.stringify([...s]));b.setAttribute('aria-pressed',s.has(id));b.textContent=day?(s.has(id)?'已读 · 撤销':'标记本题已读'):(s.has(id)?'已收藏':'收藏');if(day)main.querySelector('.weeknum .on small').textContent=s.has(id)?'已读':'第'+nb(id)+'日'}catch{b.textContent='未保存 · 浏览器限制'}
});
window.addEventListener('hashchange',draw);window.addEventListener('pageshow',e=>{if(e.persisted&&location.hash==='#desk')draw()});window.addEventListener('storage',()=>{if(location.hash==='#desk')draw()});draw();
