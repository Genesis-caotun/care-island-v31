'use strict';
window.CareExhibit=function({engine,h,row,modal,returnStory}){
  const E=CareExhibitData;
  const photo=(file,alt,cls='')=>`<img class="${cls}" src="${E.media}${file}.webp" alt="${h(alt)}" decoding="async">`;
  const link=(href,label)=>`<a class="secondary" href="${h(href)}" target="_blank" rel="noopener noreferrer">${h(label)}</a>`;
  const res=`<a class="secondary" href="../#care">認識創世的安養與到宅服務</a>`;
  const btn=(action,label,value='',extra='')=>`<button class="secondary" data-x="${action}" data-id="${h(value)}" ${extra}>${h(label)}</button>`;
  let short=false,area=null,frame=0,step=0,zoomItem=null,backItem=null;
  let page=null;
  const history=[];
  const draft=()=>({value:engine.state.exhibitVote,note:engine.state.exhibitNote,pledge:engine.state.exhibitPledge});
  const privacy='選擇、留言及約定只儲存在目前裝置的瀏覽器。';
  function video(id){
    return `<div class="x-video" data-video="${id}">
      <div class="x-video-frame">
        ${photo('03-wheelchair-video','展場的高背輪椅與影片體驗區')}
        <button class="primary" data-x-play>載入 YouTube 影片</button>
      </div><p role="status" class="x-video-status">由你決定何時載入影片。字幕請使用 YouTube 播放器的字幕功能。</p>
      ${link(E.video.watch,'前往 YouTube 觀看')}
    </div>`;
  }
  function play(element){
    const box=element.closest('.x-video'),host=box.querySelector('.x-video-frame'),status=box.querySelector('[role=status]');
    if(host.querySelector('iframe'))return;
    const viewer=document.createElement('iframe'),url=new URL(E.video.embed);
    url.searchParams.set('enablejsapi','1');
    if(location.protocol==='https:'||location.protocol==='http:')url.searchParams.set('origin',location.origin);
    if(E.video.captions)url.searchParams.set('cc_lang_pref',E.video.captions);
    viewer.title='小創的第一視角影片';viewer.allowFullscreen=true;
    viewer.allow='encrypted-media; picture-in-picture; fullscreen';
    viewer.referrerPolicy='strict-origin-when-cross-origin';viewer.src=url.href;
    status.textContent='影片載入中。若播放器顯示無法播放，可改在 YouTube 開啟或繼續參觀。';
    host.replaceChildren(viewer);
    function ping(){
      viewer.contentWindow?.postMessage(JSON.stringify({event:'listening',id:box.dataset.video}),url.origin);
      viewer.contentWindow?.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:['onError']}),url.origin);
    }
    function cleanup(){clearInterval(poll);clearTimeout(timer);window.removeEventListener('message',message);}
    function message(ev){
      if(ev.origin!==url.origin||ev.source!==viewer.contentWindow)return;
      let state;try{state=JSON.parse(ev.data);}catch{return;}
      if(state.event==='onError'){
        status.textContent='此處無法播放影片。你可以前往 YouTube 觀看，或略過並繼續。';
        cleanup();
      }else if(state.event==='onReady'||state.event==='initialDelivery'||state.event==='infoDelivery'){
        status.textContent='可用播放器控制播放及字幕。若影片受限，可改在 YouTube 開啟。';
        clearInterval(poll);
      }
    }
    window.addEventListener('message',message);
    const poll=setInterval(()=>viewer.isConnected?ping():cleanup(),700);
    const timer=setTimeout(()=>{
      if(viewer.isConnected&&status.textContent.startsWith('影片載入中'))status.textContent='此處尚未確認影片可播放。可前往 YouTube 觀看，或略過並繼續。';
      cleanup();
    },9000);
    viewer.addEventListener('load',ping,{once:true});
    viewer.addEventListener('error',()=>{status.textContent='影片載入失敗。可前往 YouTube 觀看，或略過並繼續。';cleanup();},{once:true});
  }
  function heading(){
    const e=E.exhibition,mode=E.exhibitionMode();
    return `<div class="x-logos"><img src="${E.media}genesis.png" alt="創世基金會"><img src="${E.media}genesis-40th.png" alt="創世40週年"></div>
      <p class="x-tag">${{open:'開展中',archive:'展覽紀錄',upcoming:'展覽預告'}[mode]}</p><h3>${h(E.theme)}</h3><p>植物人照顧故事展</p>
      <p>${e.start.replaceAll('-','/')}–${e.end.replaceAll('-','/')} · ${mode==='archive'?'展期開放時間':'每日'} ${e.hours}<br>${e.venue} · ${e.address}</p>`;
  }
  function show(title,body,key){
    const previous=document.querySelector('#story-dialog[open] .x-short');
    if(short&&page&&previous){
      history.push({...page,content:previous,scroll:previous.scrollTop,focus:document.activeElement});
    }
    display(title,body);
    page={title,key,area,frame,step,zoomItem,backItem};
  }
  function display(title,body){
    const footer=short?`<div class="x-story-footer">${btn('story','回完整故事體驗')}</div>`:'';
    modal(title,`<section class="x-shell${short?' x-short':''}">${body}</section>${footer}`,null,short?'短版數位展覽':'用照片走進展場');
    const dialog=document.getElementById('story-dialog');
    dialog.scrollTop=0;
    const close=document.getElementById('dialog-close');
    close.hidden=short&&!history.length;
    close.setAttribute('aria-label',short?'返回上一頁':'關閉視窗');
    if(close.hidden)dialog.querySelector('h2')?.focus({preventScroll:true});
  }
  function goBack(key){
    if(!short||!document.querySelector('#story-dialog[open] .x-short'))return false;
    const index=key?history.findLastIndex(entry=>entry.key===key):history.length-1;
    if(index<0)return !key;
    const previous=history[index];
    history.length=index;
    ({area,frame,step,zoomItem,backItem}=previous);
    display(previous.title,'');
    document.querySelector('.x-short').replaceWith(previous.content);
    previous.content.scrollTop=previous.scroll;
    if(previous.content.contains(previous.focus))previous.focus.focus({preventScroll:true});
    page=previous;
    return true;
  }
  function open(isShort=false){
    short=isShort;area=null;frame=0;step=0;backItem=null;zoomItem=null;page=null;history.length=0;
    show('走進展館',`${heading()}<figure class="x-entry">${photo('09-exterior-entrance','展館大門入口實景與創世基金會招牌')}<button class="primary" data-x="enter">從大門進入參觀</button></figure>
      <div class="button-row">${short?'':btn('story','回完整故事體驗')}</div>`,'entrance');
  }
  function index(){
    area=null;
    show('選一個展區',`<div class="x-index">${Object.entries(E.areas).map(([key,zone])=>`<button data-x="area" data-id="${key}">${photo(zone.frames[0][0],zone.frames[0][1])}<strong>${zone.title}</strong></button>`).join('')}</div>
      <div class="button-row">${btn('entrance','回入口')}${short?btn('finish-tour','參觀完畢'):row('回完整故事','close')}</div>`,'index');
  }
  function renderArea(id,index=0){
    const zone=E.areas[id];
    if(!zone||!zone.frames[index])return;
    area=id;frame=index;
    const [file,title,hotspots]=zone.frames[index];
    const spots=short&&(id==='care'||id==='genesis')?[]:hotspots;
    const founder=short&&id==='genesis'&&file==='06-founder-art';
    const films=short&&id==='genesis'&&file==='05-extended-films';
    const founderTarget=founder?`<button class="x-photo-target x-founder-target" data-x="founder" aria-label="放大創辦人簡介"><span>放大簡介</span></button>`:'';
    const filmTargets=films?E.extendedFilms.map((f,i)=>`<button class="x-photo-target x-film-target" style="--left:${f.sceneX}%" data-x="film" data-id="${i}" aria-label="放大影片牌：${h(f.title)}"></button>`).join(''):'';
    show(zone.title,`<div class="x-tabs" aria-label="展區照片">${zone.frames.map((f,i)=>btn('frame',f[1],i,'aria-pressed="'+(i===index)+'"')).join('')}</div>
      <figure class="x-scene">${photo(file,title)}${founderTarget}${filmTargets}${spots.map(([key,label,x,y],i)=>`<button class="x-spot" style="--x:${x}%;--y:${y}%" data-x="item" data-id="${key}" aria-label="${h(label)}"><b>${i+1}</b><span>${h(label)}</span></button>`).join('')}</figure>
      ${films?`<div class="x-film-grid" aria-label="四張延伸影片介紹">${E.extendedFilms.map((f,i)=>`<button data-x="film" data-id="${i}" aria-label="放大：${h(f.title)}">${photo(f.file,'')}<span>${h(f.title)}</span></button>`).join('')}</div>`:''}
      <div class="button-row">${id==='care'&&!short?btn('item','探索植物人的一天','day'):''}${btn('index','全部展區')}${short?'':row('回完整故事','close')}</div>`,'area');
  }
  function openFilm(id){
    const film=E.extendedFilms[id];
    if(!film)return;
    const [left,top,width,height]=film.qr;
    show(film.title,`<figure class="x-film-poster">
      ${photo(film.file,'一張床之外的故事｜'+film.title)}
      <a class="x-film-qr" href="${h(film.url)}" target="_blank" rel="noopener noreferrer" aria-label="點選 QR Code，前往 YouTube 觀看：${h(film.title)}" style="--left:${left}%;--top:${top}%;--width:${width}%;--height:${height}%"></a>
      </figure><div class="button-row">${link(film.url,'前往 YouTube 觀看')}</div>`,'film');
  }
  const equipment={
    bed:['電動床','04-bedside','以專業照護需要安排床面與姿勢。'],
    mattress:['氣墊床','04-bedside','展出床面與照護輔具。配置由照護團隊依個別需要評估。'],
    physio:['化痰機','04-bedside','呼吸道照護相關設備，應由專業人員按個別照護計畫評估。'],
    suction:['抽痰機','05-extended-films','現場設備展示，實際照護由專業人員評估。'],
    wheelchair:['高背輪椅','03-wheelchair-video','照護團隊依個別需要安排坐姿與移動支持。']
  };
  const back=()=>`<div class="button-row x-back">${btn('back','回展場場景')}${btn('index','全部展區')}</div>`;
  function gallery(file,title){
    return `<figure class="x-gallery">${photo(file,title)}<figcaption>${btn('zoom','放大照片',file)}</figcaption></figure>`;
  }
  function item(key){
    backItem=key;
    const equip=equipment[key];
    if(equip){show(equip[0],`${gallery(equip[1],equip[0])}<p>${equip[2]}</p><p class="fine">設備介紹待院內專業核定。</p>${back()}`);return;}
    const content={
      service:()=>['接待與公益行動',`${gallery('02-reception','展場接待櫃台')}<p>電子發票捐贈碼 <strong>919</strong></p>${res}`],
      campaign:()=>[E.campaign.name,`<p>透過走路關心植物人與長期照顧家庭。活動方式與期程請見與植同行。</p>${link(E.campaign.url,'查看與植同行活動資訊')}`],
      video:()=>['第一視角影片',video('wheelchair')+btn('back','略過影片，繼續探索')],
      day:()=>['植物人的一天',clock()],
      cards:()=>['九張知識掛牌',`<div class="x-cards">${E.knowledge.map(([q,a],i)=>`<details><summary><span>${String(i+1).padStart(2,'0')}</span>${h(q)}</summary><div class="x-card-answer"><p>${h(a)}</p></div></details>`).join('')}</div>`],
      paint:()=>['創辦人三幅棉棒畫作',`${gallery('06-founder-art','創辦人三幅棉棒畫作的展場展示照')}<p>可放大觀看三幅作品的展示照。</p><ul>${E.artworks.map((it,i)=>`<li>第 ${i+1} 幅 · ${h(it.title||'作品名稱待提供')}</li>`).join('')}</ul>`],
      history:()=>['40週年沿革及拉報',`${gallery('07-history','40週年沿革拉報與展區照片')}<p class="fine">拉報全文與清晰原檔待提供。</p>`],
      beyond:()=>['一張床之外的故事',`<p>照顧從床旁延伸到日常，也牽動著照顧家庭。一同認識陪伴與支持。</p>${res}<p class="fine">本區正式展示文字待提供。</p>`],
      extended:()=>['四張延伸影片介紹',`${gallery('05-extended-films','四張延伸影片牌的展場照片')}<ol>${E.extendedFilms.map((f,i)=>`<li>${h(f.title||'延伸影片 '+(i+1))} · ${f.url?link(f.url,'觀看影片'):'名稱與網址待提供'}</li>`).join('')}</ol>`],
      vote:()=>['你最捨不得失去什麼？',`${gallery('01-vote-wall','五個實體生命價值投票箱')}${ballot()}`]
    };
    if(!content[key])return;
    const [title,body]=content[key]();show(title,body+back()+(short&&key==='vote'?btn('finish-tour','參觀完畢'):''));
  }
  function clock(){
    return `<p>點選一項照護任務，看看它在日常裡的意義。</p>
      <div class="x-clock" aria-label="24小時時鐘照護任務索引"><div class="x-clock-face" aria-hidden="true"><b>24</b><small>小時</small></div>${E.careTasks.map(([label],i)=>`<button aria-label="${h(label)}" data-x="task" data-id="${i}" style="--angle:${i*45}deg"><b>${i+1}</b></button>`).join('')}</div>
      <p class="fine">${E.careSchedule.length?'時間標示採院方核定資料。':'這是照護項目索引。正式時間與頻率待院方核定。'}</p>
      <div class="x-task-list">${E.careTasks.map(([label],i)=>btn('task',label,i)).join('')}</div><div class="x-task-result" role="status">請選一項想了解的任務。</div>`;
  }
  function voteEditor(){
    const vote=draft();
    const theme=E.themes.find(x=>x[0]===vote.value);
    const chosen=vote.value||'';
    return `<form id="x-vote-form">
      <fieldset><legend>最捨不得失去的日常（可略過）</legend><div class="x-votes">${E.themes.map(([id,label,color])=>`<label style="--tint:${color}"><input name="lifeValue" type="radio" value="${id}" ${chosen===id?'checked':''}>${label}</label>`).join('')}<label><input name="lifeValue" type="radio" value="" ${!chosen?'checked':''}>留白</label></div></fieldset>
      <label for="x-note">想對植物人或照顧者說的一句話</label><div class="button-row">${btn('sample-note','願你今天有舒服一點的時光。','願你今天有舒服一點的時光。')}${btn('sample-note','也請留一點時間照顧自己。','也請留一點時間照顧自己。')}</div>
      <textarea id="x-note" rows="2" maxlength="500">${h(vote.note)}</textarea>
      <label for="x-pledge">我想如何珍惜自己的生活</label><div class="button-row" id="x-ideas">${ideas(theme)}</div>
      <textarea id="x-pledge" rows="2" maxlength="500">${h(vote.pledge)}</textarea><p class="fine">${privacy}</p>
      <button class="primary" type="submit">保存到日常收藏冊</button><span role="status" id="x-vote-status"></span></form>`;
  }
  function ideas(theme){return (theme?.slice(3)||['找一點時間陪伴身邊的人。','留一小段時間做喜歡的事。']).map(s=>btn('sample-pledge',s,s)).join('');}
  function ballot(){
    return `<fieldset class="x-ballot"><legend>最捨不得失去的日常</legend>
      <p>每點一次算一票。只送出選項、時間與隨機票號，票數不公開。</p>
      <div class="x-options">${E.themes.map(([id,name,color])=>btn('cast',name,id,'style="--tint:'+color+'"')).join('')}</div>
      <p role="status" aria-live="polite"></p></fieldset>`;
  }
  const queue='caotun-2026:pending:';
  const sending=new Set();
  let retryTimer;
  async function send(ticket,status){
    const key=queue+ticket.id;
    if(sending.has(key))return;
    sending.add(key);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
    try{
      const result=await fetch(E.ballotURL,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
        signal:controller.signal,body:JSON.stringify({id:ticket.id,choice:ticket.choice,time:ticket.time})});
      const ack=await result.json();
      if(!result.ok||ack.ok!==true||ack.id!==ticket.id)throw Error('unconfirmed');
      try{localStorage.removeItem(key)}catch{}
      if(status?.dataset.ticket===ticket.id)status.textContent='已投給「'+E.themes.find(t=>t[0]===ticket.choice)[1]+'」，謝謝你！';
    }catch{
      let saved=false;try{saved=!!localStorage.getItem(key)}catch{}
      if(status?.dataset.ticket===ticket.id)status.textContent=saved?'尚未確認收票，連線恢復後會自動重送。':'未確認收票，無法暫存，請稍後再試。';
      if(saved){clearTimeout(retryTimer);retryTimer=setTimeout(flush,60000);}
    }finally{clearTimeout(timer);sending.delete(key);}
  }
  function flush(){
    let keys;try{keys=Object.keys(localStorage).filter(k=>k.startsWith(queue))}catch{return;}
    for(const key of keys){
      try{
        const t=JSON.parse(localStorage.getItem(key));
        if(t&&key===queue+t.id&&E.themes.some(x=>x[0]===t.choice))send(t,document.querySelector('.x-ballot [role=status]'));
      }catch{}
    }
  }
  function cast(element,id){
    const theme=E.themes.find(t=>t[0]===id);
    if(!theme)return;
    const box=element.closest('.x-ballot'),status=box.querySelector('[role=status]');
    const ticket={id:crypto.randomUUID(),choice:id,time:new Date().toISOString()};
    try{localStorage.setItem(queue+ticket.id,JSON.stringify(ticket))}catch{}
    engine.saveExhibit(id,engine.state.exhibitNote,engine.state.exhibitPledge);
    box.querySelectorAll('[data-voted]').forEach(b=>b.removeAttribute('data-voted'));
    element.setAttribute('data-voted','');
    status.dataset.ticket=ticket.id;
    status.textContent='正在送出「'+theme[1]+'」…';
    send(ticket,status);
  }
  function visitInvitation(value=null,inShortTour=false){
    const {title,exhibition,exhibitionMode}=E;
    const archived=exhibitionMode()==='archive';
    const {start,end,hours,venue,address}=exhibition;
    const selected=E.themes.find(([id])=>id===value);
    const headingId=inShortTour?'short-visit-invitation-title':'visit-invitation-title';
    const dates=start.replaceAll('-','/')+'–'+end.replaceAll('-','/');
    const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address);
    return `<aside class="finale-invitation" aria-labelledby="${headingId}">
      <p class="eyebrow">${archived?'實體展覽紀錄':'實體展覽邀請'}</p>
      <h2 id="${headingId}">${archived?'回到一張床旁':'你的最後一頁，在展場等你。'}</h2>
      <p><strong>${h(title)}</strong></p>
      ${archived?'<p>跟著展場照片，回顧植物人的照顧日常。</p>':`<p>${selected?`你選了 <strong class="onsite-choice" style="--onsite-color:${h(selected[2])}">${h(selected[1])}</strong>。到投票牆找到同名的箱子。`:'到投票牆，找到你最捨不得失去的日常。'}</p><p>在木片上留一句想說的話，投進箱子，再掃描箱旁的 QR Code，讀到對應的現場限定結局。</p>`}
      <p class="finale-visit-details">${h(dates)}${archived?'':' · 每日 '+h(hours)}<br>${h(venue)}<br>${h(address)}</p>
      <div class="button-row">${archived?(inShortTour?btn('index','回顧數位展覽'):row('回顧數位展覽','exhibit')):`<a class="primary" href="${h(directions)}" target="_blank" rel="noopener noreferrer">導航到展場，找到我的結局</a>`}</div>
    </aside>`;
  }
  function nextEnding(){
    if(step<=1){step=2;show('把日常帶回生活',`${short&&draft().value?visitInvitation(draft().value,true):''}${E.shortClosing.map(x=>`<p>${x}</p>`).join('')}${btn('closing','繼續')}`);return;}
    if(step===2){step=3;show('與植同行',`${motto()}${btn('closing','完成參觀')}`);return;}
    show('帶一份珍惜回去',`<p>你可以從想做的一件小事開始。</p>${short?visitInvitation(draft().value,true):''}<div class="button-row">${row('我的日常收藏冊','journal-open','secondary')}${short?'':btn('story','進入完整故事體驗')}${link(E.campaign.url,'參與與植同行')}<a class="secondary" href="../">回照護島</a></div>`);
  }
  function motto(){
    return `<div class="x-motto"><p>${E.motto[0]}<br>${E.motto[1]}</p><strong>${E.campaign.name}</strong><small>${E.motto[2]}</small></div>`;
  }
  function selectAction(element){
    const {x,id}=element.dataset;
    if(x==='enter'){index();return;}
    if(x==='index'){if(!goBack('index'))index();return;}
    if(x==='entrance'){if(!goBack('entrance'))open(short);return;}
    if(x==='area'){renderArea(id);return;}
    if(x==='frame'){renderArea(area,Number(id));return;}
    if(x==='item'){item(id);return;}
    if(x==='back'){if(!goBack('area'))area?renderArea(area,frame):index();return;}
    if(x==='founder'){show('創辦人的藝術世界',`<figure class="x-founder-poster">${photo('founder-intro','創辦人曹慶簡介：一根棉花棒，畫出生命的風景')}</figure><p>創辦人曹慶以棉花棒代替畫筆，描繪山水風景，並透過公益畫展為植物人籌募服務經費。</p>`,'founder');return;}
    if(x==='film'){openFilm(Number(id));return;}
    if(x==='cast'){cast(element,id);return;}
    if(x==='finish-tour'){step=0;nextEnding();return;}
    if(x==='closing'){nextEnding();return;}
    if(x==='story'){returnStory();return;}
    if(x==='task'){
      const task=E.careTasks[Number(id)];
      if(!task)return;
      const t=document.querySelector('.x-task-result'), slot=E.careSchedule.find(s=>s.task===task[0]);
      t.innerHTML=`<strong>${h(task[0])}</strong><p>${h(task[1])}</p>${slot?`<p>${h(slot.time)}</p>`:''}`;
      for(const button of document.querySelectorAll('[data-x="task"]'))button.setAttribute('aria-pressed',String(button.dataset.id===id));
      return;
    }
    if(x==='sample-note'||x==='sample-pledge'){const t=document.querySelector(x==='sample-note'?'#x-note':'#x-pledge');t.value=id;t.focus();return;}
    if(x==='zoom'){
      zoomItem=backItem;
      const image=photo(id,'展場照片放大');
      show('展場照片放大',`<div class="x-enlarged">${image}</div>${btn('zoom-back','返回')}`);
    }
    if(x==='zoom-back'&&!goBack()){zoomItem?item(zoomItem):open(short);}
  }
  function saveVote(form){
    if(!form)return false;
    return engine.saveExhibit(new FormData(form).get('lifeValue'),form.querySelector('#x-note').value,form.querySelector('#x-pledge').value);
  }
  function bind(){
    window.addEventListener('online',flush);flush();
    document.addEventListener('click',e=>{
      const playButton=e.target.closest('[data-x-play]');if(playButton){play(playButton);return;}
      const button=e.target.closest('button[data-x]');if(button)selectAction(button);
    });
    document.addEventListener('change',e=>{
      if(e.target.name==='lifeValue'&&e.target.closest('#x-vote-form'))document.querySelector('#x-ideas').innerHTML=ideas(E.themes.find(x=>x[0]===e.target.value));
    });
    document.addEventListener('submit',e=>{
      if(e.target.id!=='x-vote-form')return;
      e.preventDefault();
      saveVote(e.target);
      e.target.querySelector('#x-vote-status').textContent=' 已儲存在這個裝置。';
    });
  }
  return {open,bind,video,motto,heading,voteEditor,goBack,visitInvitation};
};

