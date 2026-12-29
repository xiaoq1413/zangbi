(() => {
  'use strict';
  const paths = {
    r: ['儒','儒家','在日用人伦中，练习反省与担当。'],
    b: ['释','佛家','从念头生起处，观察执着与慈悲。'],
    d: ['道','道家与道教','从老庄到道教典籍，体察取舍与分寸。']
  };
  const phases = ['觉察自己','安顿情绪','与人相处','知行相续'];
  const themes = ['看清习惯出现的条件','给第一反应留些余地','听见对方的处境','让一次尝试成为日常'];
  const schools = Object.keys(paths);
  const flags = {read:['标记已读','已读'],done:['完成实践','已实践'],review:['加入回看','待回看']};
  const base = 'https://xiaoq1413.github.io/zangbi/';
  const pad = n => String(n).padStart(2,'0');
  const priv = () => window.growthPrivate === true;
  const prefix = () => 'growth5.' + (priv() ? 'local.' : 'public.');
  const escape = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const valid = id => /^[rbd]-(?:[1-9]|1\d|2[0-8])$/.test(id);
  const course = id => valid(id) && window.growthCourses?.[id[0]]?.[+id.slice(2)-1];
  const ids = (k='') => (k ? [k] : schools).flatMap(t=>Array.from({length:28},(_,i)=>t+'-'+(i+1))).filter(course);
  const day = id => +id.slice(2);
  const stage = id => Math.floor((day(id)-1)/7);
  const tag = id => paths[id[0]][0]+' · 第 '+day(id)+' 课';
  const join = (list,fn) => list.map(fn).join('');
  const cache = new Map(), pending = new Set();
  let denied = false;
  // Each field has its own key. Updating a flag never rewrites a note.
  function get(key) {
    const full = prefix()+key;
    if (!cache.has(full)) {
      try {cache.set(full,localStorage.getItem(full)||'');}
      catch {denied=true; cache.set(full,'');}
    }
    return cache.get(full);
  }
  function put(key,value) {
    const full=prefix()+key;
    cache.set(full,value);
    try {
      if (value) localStorage.setItem(full,value);
      else localStorage.removeItem(full);
      pending.delete(full);
    } catch {pending.add(full);}
  }
  const warning = () => denied || pending.size ?
    '浏览器存储受限，部分记录可能只在本页保留。关闭前请导出手记。' : '';
  const note = id => get(id+'.note');
  const on = (id,key) => /^\d{1,16}$/.test(get(id+'.'+key));
  const complete = id => on(id,'read') && on(id,'done');
  const stats = (k='') => {
    const totals={read:0,done:0,review:0};
    for(const id of ids(k)) for(const f of Object.keys(totals)) if(on(id,f)) totals[f]++;
    return totals;
  };
  function resume(k='') {
    const last=get('last'+k), list=ids(k);
    if (!list.includes(last)) return list.find(id=>!complete(id))||list[0];
    const i=list.indexOf(last);
    const order=[...list.slice(i),...list.slice(0,i)];
    return order.find(id=>id[0]===last[0]&&!complete(id)) ||
      order.find(id=>!complete(id)) || order.find(id=>on(id,'review')) || last;
  }
  function link(id,label,cls='') {
    const path='grow'+(id?'/'+id:'');
    return '<a href="#'+path+'" class="gx-link '+cls+'" data-gx-go="'+path+'">'+label+'</a>';
  }
  function external(raw,text,person=false) {
    let href=String(raw||'').trim();
    if(!href || /[\s\\\u0000-\u001f]/.test(href))return '';
    if(person){
      if(href.startsWith(base))href=href.slice(base.length);
      if(!/^(?:(?:\.\/)?(?:index\.html|fo\.html|dao\/(?:index\.html)?))?#[^#]+$/.test(href))return '';
      if(priv()) href=new URL(href,base).href;
    } else {
      try {const u=new URL(href); if(u.protocol!=='https:'||u.username||u.password)return '';href=u.href;}catch{return '';}
    }
    return '<a class="gx-source" target="_blank" rel="noopener noreferrer" href="'+escape(href)+'">'+escape(text)+' ↗</a>';
  }
  function meter(k='') {
    const s=stats(k), total=ids(k).length;
    return '<div class="gx-meter" data-gx-meter="'+k+'"><span>已读 '+s.read+'</span><span>已实践 '+s.done+' / '+total+'</span><span>待回看 '+s.review+'</span></div>';
  }
  function banner() {
    if(!ids().length) return '';
    const s=stats(), current=resume();
    return link('','<strong>个人成长</strong><span>四阶修习手册</span><span class="gx-b-progress">'+(s.done||s.read?'已读 '+s.read+' · 已实践 '+s.done:'儒 · 释 · 道　各 28 课')+'</span><b>'+(get('last')&&current?'继续修习':'翻开手册')+' →</b>','gx-banner');
  }
  function notebook(list) {
    const saved=list.filter(id=>on(id,'review')||note(id).trim());
    return '<details class="gx-fold"><summary>我的手记与回看 <small>'+saved.length+' 课</small></summary>'+
      (saved.length ? join(saved.sort((a,b)=>Number(on(b,'review'))-Number(on(a,'review'))),recap) : '<p>在课内留下笔记或点「加入回看」，就能在这里再次找到它。</p>')+'</details>';
  }
  function recap(id){
    const text=note(id).trim();
    return link(id,'<small>'+tag(id)+(on(id,'review')?' · 待回看':'')+(on(id,'done')?' · 已实践':'')+'</small><strong>'+escape(course(id).title)+'</strong><span>'+escape(text||course(id).check)+'</span>','gx-recap');
  }
  function begin(k='') {
    const id=resume(k);
    if(!id)return '';
    const all=ids(k).every(complete);
    const verb=all ? (on(id,'review')?'回看':'重读') : get('last'+k)?'继续':'开始';
    return link(id,'<span>'+verb+' · '+tag(id)+'</span><strong>'+escape(course(id).title)+'　→</strong>','gx-begin');
  }
  function portal() {
    return '<div class="gx-land"><div class="gx-k">四周修习手册</div><h1>个人成长</h1><p>选一条路，每天读一段，做一件事。每逢第七课，带着六天的记录换个场景再试。</p>'+begin()+'</div>'+
      '<div class="gx-row"><h2>三条修习路径</h2>'+meter()+'</div><div class="gx-choices">'+
      join(schools,k=>'<div class="gx-path gx-'+k+'">'+link(k,'<b>'+paths[k][0]+'</b><strong>'+paths[k][1]+'　→</strong><p>'+paths[k][2]+'</p>')+meter(k)+'</div>')+
      '</div><div class="gx-stages">'+join(phases,(n,i)=>'<div><small>第'+'一二三四'[i]+'周</small><strong>'+n+'</strong><p>'+themes[i]+'</p></div>')+'</div>'+notebook(ids());
  }
  const tabs=k=>'<div class="gx-tabs">'+join(schools,t=>link(t,paths[t][1],k===t?'gx-on':''))+'</div>';
  function syllabus(k) {
    const list=ids(k),next=resume(k);
    return tabs(k)+'<div class="gx-row"><div><h1>'+paths[k][1]+'修习</h1>'+meter(k)+'</div>'+begin(k)+'</div>'+
      '<div class="gx-plan">'+join(phases,(phase,i)=>{
        const week=list.filter(id=>stage(id)===i);
        return '<section class="gx-week"><small>第'+'一二三四'[i]+'周　·　读练完成 '+week.filter(complete).length+' / 7</small><h2>'+phase+'</h2><p>'+themes[i]+'</p>'+
          join(week,id=>link(id,'<i>'+pad(day(id))+'</i><strong>'+escape(course(id).title)+'</strong><small>'+
            [day(id)%7===0?'复盘':'',on(id,'read')?'已读':'',on(id,'done')?'已练':'',on(id,'review')?'回看':'',note(id).trim()?'笔记':''].filter(Boolean).join(' · ')+
            '</small>', 'gx-lesson'+(id===next&&!complete(id)?' gx-next':'')))+'</section>';
      })+'</div>'+notebook(list);
  }
  function status(id,key){
    const active=on(id,key);
    return flags[key][active?1:0]+(active?' · 撤销':'');
  }
  function button(id,key){
    return '<button type="button" class="gx-btn" data-gx-flag="'+key+'" aria-pressed="'+on(id,key)+'">'+status(id,key)+'</button>';
  }
  function comparison(id) {
    return '<details class="gx-fold"><summary>三家对读 <small>同一阶段 · 第 '+day(id)+' 课</small></summary>'+
      join(schools.filter(k=>k!==id[0]),k=>{
        const pair=k+'-'+day(id), c=course(pair);
        return c?'<section class="gx-alt">'+link(pair,paths[k][0]+' · '+escape(c.title)+' →')+'<p>'+escape(c.read)+'</p><small>'+escape(c.book)+'</small></section>':'';
      })+'</details>';
  }
  function lesson(id) {
    const c=course(id), k=id[0], n=day(id), i=stage(id);
    put('last',id); put('last'+k,id);
    const week=ids(k).filter(row=>stage(row)===i);
    const steps=join(week,row=>row===id?'<b aria-current="step">'+day(row)+'</b>':
      link(row,String(day(row)),complete(row)?'gx-checked':''));
    const prev=n>1?link(k+'-'+(n-1),'← 上一课'):link(k,'← 全部课程');
    const next=n<28?link(k+'-'+(n+1),'下一课 →','gx-nextlink'):link(k,'回到全卷 →','gx-nextlink');
    return '<div class="gx-row"><div class="gx-k">'+paths[k][1]+'　/　第'+'一二三四'[i]+'周 · '+phases[i]+'</div><div class="gx-steps">'+steps+'</div></div>'+
      '<div class="gx-paper"><div class="gx-k">第 '+pad(n)+' 课　/　28'+(n%7?'':'　·　周末复盘')+'</div><h1>'+escape(c.title)+'</h1>'+
      '<div class="gx-ref">'+escape(c.book)+' '+external(c.url,'读原文')+'</div><p class="gx-read">'+escape(c.read)+'</p>'+
      '<div class="gx-row">'+button(id,'read')+external(c.href,'延伸人物 · '+c.who,true)+'</div>'+comparison(id)+
      (n%7?'':'<details class="gx-fold" open><summary>回顾前六课 <small>本周记录</small></summary>'+join(week.slice(0,6),recap)+'</details>')+
      '<section class="gx-work"><h2>今日实践</h2><p>'+escape(c.action)+'</p>'+button(id,'done')+'</section>'+
      '<label class="gx-label" for="gx-note">回看今天</label><p>'+escape(c.check)+'</p>'+
      '<textarea id="gx-note" data-gx-note="'+id+'" rows="4" autocomplete="off" placeholder="记下一个实际发生的细节，或下次想换的做法。"></textarea>'+
      '<div class="gx-row"><small data-gx-saved aria-live="polite">'+(note(id)?'已留手记':'输入后自动保存到此浏览器')+'</small>'+button(id,'review')+'</div></div>'+
      '<div class="gx-row gx-turn">'+prev+link(k,'课程目录')+next+'</div>';
  }
  function render(id='') {
    const code=String(id||''), current=course(code)?code:'';
    const k=current?current[0]:schools.includes(code)?code:'';
    const crumb=k?link('','← 个人成长')+(current?link(k,'本卷目录'):''):'<a class="gx-link" href="#top" data-gx-go="home">← 返回首页</a>';
    let content=ids().length? current?lesson(current):k?syllabus(k):portal():'<h1>个人成长</h1><p>课程暂未载入，请刷新页面。</p>';
    // Textarea content is escaped, including a leading newline preserved by HTML parsing.
    if(current)content=content.replace('</textarea>',()=> '\n'+escape(note(current))+'</textarea>');
    return '<section class="gx-root gx-'+(k||'all')+(current?' gx-detail':'')+'" data-gx-id="'+current+'"><div class="gx-row gx-trail">'+crumb+'</div>'+
      '<div class="gx-alert" role="status">'+warning()+'</div>'+content+
      '<div class="gx-bottom"><small>导读与练习供日常自省。手记仅保存在此浏览器，未加密，不跨设备同步。清除网站数据可能丢失记录。题图选自明陆治山水，'+external("https://clevelandart.org/art/1962.43","克利夫兰艺术博物馆 · CC0")+'</small>'+
      '<button type="button" class="gx-btn" data-gx-export>导出全部手记</button></div><div class="gx-copy" aria-live="polite"></div></section>';
  }
  function download(root) {
    const data=ids().filter(id=>note(id)||Object.keys(flags).some(k=>on(id,k))).map(id=>({
      课程:tag(id),题名:course(id).title,出处:course(id).book,原文:course(id).url,
      已读:on(id,'read'),已实践:on(id,'done'),待回看:on(id,'review'),手记:note(id)
    }));
    const box=root.querySelector('.gx-copy');
    if(!data.length){box.textContent='还没有手记或标记。完成第一课后再来导出。';return;}
    const text=JSON.stringify({导出时间:new Date().toISOString(),记录:data},null,2);
    box.innerHTML='<details><summary>若未下载，可展开并复制全部记录</summary><textarea aria-label="导出的手记" rows="7" readonly></textarea></details>';
    box.querySelector('textarea').value=text;
    try {
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([text],{type:'application/json;charset=utf-8'}));
      a.download='个人成长手记-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    } catch {box.querySelector('details').open=true;}
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest?.('[data-gx-go],[data-gx-flag],[data-gx-export]');
    if(!el||e.defaultPrevented)return;
    const root=el.closest('.gx-root'),go=el.dataset.gxGo;
    if(!root&&!el.matches('.gx-banner'))return;
    if(go){
      if(priv()&&typeof window.visit==='function' && /^(home|grow(?:\/[rbd](?:-(?:[1-9]|1\d|2[0-8]))?)?)$/.test(go)){
        e.preventDefault();window.visit(go);
      }
      return;
    }
    if(!root)return;
    if(el.hasAttribute('data-gx-export'))return download(root);
    const id=root.dataset.gxId,key=el.dataset.gxFlag;
    if(!valid(id)||!Object.hasOwn(flags,key))return;
    put(id+'.'+key,on(id,key)?'':String(Date.now()));
    el.setAttribute('aria-pressed',String(on(id,key)));
    el.textContent=status(id,key);
    root.querySelector('.gx-alert').textContent=warning();
  });
  document.addEventListener('input',e=>{
    const el=e.target;
    if(!el.matches?.('textarea[data-gx-note]'))return;
    const id=el.dataset.gxNote,root=el.closest('.gx-root');
    if(!valid(id)||root?.dataset.gxId!==id)return;
    put(id+'.note',el.value);
    root.querySelector('[data-gx-saved]').textContent=warning()?'仅暂存 · 请导出':el.value?'已保存到此浏览器':'手记已清空';
    root.querySelector('.gx-alert').textContent=warning();
  });
  window.addEventListener('storage',e=>{
    if(!e.key){for(const k of cache.keys())if(!pending.has(k))cache.delete(k);return;}
    if(!e.key.startsWith(prefix())||pending.has(e.key))return;
    cache.delete(e.key);
    const root=document.querySelector('.gx-root[data-gx-id]');
    if(!root)return;
    const id=root.dataset.gxId;
    if(!id||!e.key.startsWith(prefix()+id+'.'))return;
    const el=root.querySelector('[data-gx-note]');
    if(e.key.endsWith('.note')&&el&&el.value!==note(id)){
      if(document.activeElement!==el)el.value=note(id);
      else root.querySelector('[data-gx-saved]').textContent='另一页更新了手记，继续输入会覆盖它。';
    }
    root.querySelectorAll('[data-gx-flag]').forEach(btn=>{
      const f=btn.dataset.gxFlag;
      btn.textContent=status(id,f);btn.setAttribute('aria-pressed',String(on(id,f)));
    });
  });
  window.addEventListener('beforeunload',e=>{if(pending.size){e.preventDefault();e.returnValue='';}});
  window.Growth5={render,banner,stats:()=>stats()};
})();
