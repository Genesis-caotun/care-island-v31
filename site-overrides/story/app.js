'use strict';
(() => {
  const D=CareStoryData,C=D.CONFIG,$=s=>document.querySelector(s),h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let storage;try{storage=window.localStorage;}catch{}
  const engine=new CareStory.Engine(storage),main=$('#game'),dialog=$('#story-dialog');let selectedChapter="S01";let lastScene='',opener=null,audioContext;
  const music=$('#story-music');
  let musicUnlocked=false;
  function syncMusic(){
    const {screen,settings,finale}=engine.state;
    let track=null;
    if(screen==='scene')track=engine.scene?.perspective==='father'?'care-family':'school-break';
    else if(['hub','completed','ending'].includes(screen))track='school-break';
    else if(screen==='finale'&&finale?.step!==4)track=[2,3].includes(finale?.step)?'care-family':'school-break';

    if(!musicUnlocked||!settings.music||!track||dialog.open||document.hidden){
      music.pause();
      return;
    }
    const src='./music/'+track+'.m4a';
    if(music.getAttribute('src')!==src)music.setAttribute('src',src);
    if(music.paused)music.play().catch(()=>{});
  }
  if(!storage)engine.warning='此瀏覽器無法保存進度；關閉頁面後，本次紀錄可能不保留。';
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)engine.state.settings.reducedMotion=true;
  const icon=(id,alt='')=>`<img src="${CareArt[id]?'./art/'+h(id)+'.webp':'./assets/'+h(id.startsWith('door-')?'door':id)+'.svg'}" alt="${h(alt)}" width="160" height="128">`;
  const row=(label,action,cls='primary',extra='')=>`<button class="${cls}" data-action="${action}" ${extra}>${label}</button>`;
  function download(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  }
  const {renderModule,update,image}=CareV3UI({D,engine,h,row,icon,modal,cue,main,download});
  const exhibit=CareExhibit({engine,h,row,modal,returnStory(){
    closeModal();
    const url=new URL(location.href);
    if(url.searchParams.get('mode')==='exhibit'){
      url.searchParams.delete('mode');
      history.replaceState(null,'',url);
    }
    if(engine.state.screen==='landing'){
      if(engine.state.active||engine.state.prologueDone)engine.resume();
      else engine.startPrologue();
    }
  }});
  const finale=CareFinale({D,engine,h,row,icon,modal,cue,main,download,exhibit});
  exhibit.bind();
  const chapter=id=>D.chapters.find(c=>c.id===id);
  const toast=message=>{const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,3800);};
  function closeModal(){dialog.close();opener?.focus?.({preventScroll:true});}
  function modal(title,body,bind,kicker='植物人照顧故事館'){
    if(!dialog.open)opener=document.activeElement;$('#dialog-kicker').textContent=kicker;$('#dialog-body').innerHTML=`<h2 id="dialog-title" tabindex="-1">${h(title)}</h2>${body}`;
    const close=$('#dialog-close');close.hidden=false;close.setAttribute('aria-label','關閉視窗');
    if(!dialog.open)dialog.showModal();syncMusic();bind?.();close.focus({preventScroll:true});
  }
  const museumSVG=`<svg class="museum-emblem" viewBox="0 0 480 320" aria-hidden="true"><ellipse cx="240" cy="276" rx="222" ry="30" fill="#96a783" opacity=".35"/><path d="M44 254h392l-27 29H70Z" fill="#c2b18d"/><path d="M72 141h336v115H72Z" fill="#f6ecd8" stroke="#b8bba1" stroke-width="3"/><path d="m43 140 77-80h240l77 80Z" fill="#ac5b43" stroke="#815540" stroke-width="4"/><path d="m120 60 31-24h171l38 24Z" fill="#bd7454"/><path d="M184 257V153h112v104" fill="#985442" stroke="#e9d7b6" stroke-width="8"/><path d="M240 155v100" stroke="#d6ad83" stroke-width="3"/><circle cx="226" cy="205" r="4" fill="#f2d693"/><circle cx="252" cy="205" r="4" fill="#f2d693"/><path d="M99 170h58v55H99Zm224 0h58v55h-58Z" fill="#9ebabc" stroke="#d4d2b8" stroke-width="7"/><path d="M128 170v55m225-55v55" stroke="#e9e0c6" stroke-width="5"/><path d="M166 151h148" stroke="#bd8f62" stroke-width="8"/><path d="M204 115v-17l36 9 36-9v17l-36 10Z" fill="#eee5c8"/><path d="M240 108v18" stroke="#bca079" stroke-width="2"/><path d="M180 260h120v10H180Zm-12 10h144v11H168Z" fill="#e8ddc1"/><path d="M54 213q-38-65 2-89 44 11 11 89Zm374 0q-38-65 2-89 44 11 11 89Z" fill="#7f9d71"/><path d="M58 209v51m373-51v51" stroke="#9e835d" stroke-width="7"/></svg>`;
  function landing(){
    const started=engine.state.prologueDone||engine.state.active;
    main.innerHTML=`<section class="landing"><div class="landing-copy"><p class="eyebrow">A STORY ABOUT EVERYDAY LIFE</p><h1>${h(C.title)}<small>小創的五段日常</small></h1><p class="landing-lead">有些事迫不及待，<br>有些事，總想留到明天。<br>讓我們從一個平凡的星期一開始。</p><div class="button-row"><div class="x-mode-option">${row(started?'繼續完整故事':'完整故事體驗','begin')}<small>約 20–35 分鐘 · 小創的五段日常</small></div><div class="x-mode-option">${row('短版數位展覽','short-exhibit','secondary')}<small>約 5–10 分鐘 · 直接走進展場</small></div></div></div><div class="landing-art"><img class="landing-room" src="./assets/hub-room-v2.webp" alt="原創暫用插畫：晨光灑進小創的房間"><div class="chapter-seal">那一天<br>以前</div><div class="art-caption"><small>那一天以前</small><strong>今天，大概也和昨天<br>差不多吧。</strong></div></div></section>`;
  }
  function hub(){
    const count=engine.count,light=D.roomLights[count];
    main.innerHTML=`<section class="hub"><div class="hub-heading"><div><p class="eyebrow">XIAO CHUANG'S ROOM</p><h1 tabindex="-1">小創的房間</h1><p>有些物品，記得我們曾經度過的日子。<br>你想先看看哪一段？</p></div><div class="progress-pill"><strong>${count} / 5</strong><small>已收藏的日常</small></div></div><div class="room-layout"><div class="room-stage" data-count="${count}" style="--room-tint:${light.tint};--room-opacity:${light.opacity}" aria-label="可點擊物品的小創房間"><img src="./assets/${count===D.chapters.length?'hub-room-night':'hub-room-day'}.webp" alt="小創的房間：左側床鋪、右側書桌、後方窗戶與右邊房門"><span class="room-time">${h(light.name)}</span>${D.chapters.map(c=>`<button class="hotspot ${engine.state.stories[c.id].completed?'done':''} ${c.available?'':'soon'}" style="--x:${c.x}%;--y:${c.y}%;--object-x:${c.x}%;--object-y:${c.y}%" data-chapter="${c.id}" ${engine.state.stories[c.id].completed?'disabled':''} aria-label="${h(c.object)}：${h(c.title)}，${c.available?(engine.state.stories[c.id].completed?'已完成':'可以試玩'):'開發中'}"><span>${h(c.object)}</span></button>`).join('')}<button class="hotspot door-hotspot ${engine.canUnlock?'door-ready':''}" data-action="door" aria-label="${engine.canUnlock?'第六扇門已解鎖':'第六扇門，五條不同故事完成後解鎖'}"><span>${engine.canUnlock?'推開第六扇門':'第六扇門'}</span></button></div><details class="chapter-list" aria-label="房間物件替代操作清單"><summary>物件清單・以文字探索房間</summary><div class="chapter-list-content">${D.chapters.map(c=>`<button class="chapter-button ${engine.state.stories[c.id].completed?'done':''}" data-chapter="${c.id}" ${engine.state.stories[c.id].completed?'disabled':''}>${icon(c.asset)}<span><strong>${h(c.title)}</strong><small>${h(c.object)}・${h(c.theme)}</small></span><span class="badge">${c.available?(engine.state.stories[c.id].completed?'✓ 已完成':engine.state.drafts[c.id]?'可續玩':'可試玩'):'開發中'}</span></button>`).join('')}<button class="chapter-button" data-action="door">${icon(engine.canUnlock?'door-open':'door-locked')}<span><strong>第六扇門</strong><small>${engine.canUnlock?'已解鎖':'鎖定'}</small></span></button></div></details></div><p class="hub-note">${engine.canUnlock?'門縫透出一道光。':count?'選一件還沒有打勾的物品，繼續探索。':'五件物品，都藏著一段日常。'}</p></section>`;
  }
  function resolve(value,choices){return typeof value==='function'?value(choices):value;}
  function scene(){
    const n=engine.scene,r=engine.record;if(!n){engine.hub();return;}const bg=resolve(n.bg,r.choices),lines=engine.lines,line=lines[r.line],end=engine.atEnd;
    if(n.black){
      const previous=main.querySelector('.scene-bg')?.getAttribute('src');
      const shift='但那一場意外之後...';
      const [before,after]=n.black.split('\n\n');
      const text=r.sceneId==='S01-04'
        ? [shift,n.black.replace(/^後來，/,'')]
        : [before,shift,after?.replace(/^(?:只是)?後來，/,'')];
      main.innerHTML=`<section class="black-scene" data-scene="${r.sceneId}"><div><p>${h(text.filter(Boolean).join('\n\n'))}</p>${row('換一個視角','change-view','black-button')}</div></section>`;
      if(previous&&!engine.state.settings.reducedMotion){
        const fade=document.createElement('img');fade.src=previous;fade.alt='';fade.setAttribute('aria-hidden','true');fade.className='previous-scene-fade';
        fade.addEventListener('animationend',()=>fade.remove(),{once:true});main.querySelector('.black-scene').append(fade);
      }
      main.querySelector('button').focus({preventScroll:true});
      lastScene=r.sceneId;return;
    }
    const asset=D.assets[bg]||D.assets.bedroom;
    const candidate=asset.startsWith('art/')?asset.slice(4,-5):null;
    let picture=(candidate&&!CareArt[candidate] ? D.assets[D.fallback[bg]] : asset)||D.assets.bedroom;
    if(r.sceneId==='S01-03')picture='assets/shoes-before.webp';
    if(r.sceneId==='S01-05')picture='assets/shoes-after.webp';
    if(r.sceneId==='S01-07'){
      const purpose=r.interactionState.purpose;
      if(purpose==='window')picture=D.assets.care;
      if(purpose==='door')picture=D.assets.home;
    }
    let art=n.prop?`<div class="scene-prop">${icon(n.prop)}</div>`:'';
    if(n.chat){
      const oldMessages=D.scenes['S03-01'].lines;
      const prior=n.chatArchive?[...oldMessages,...D.scenes['S03-01b'].lines(r.choices)]:r.sceneId==='S03-01b'?oldMessages:[];
      art+=`<div class="chat-shell" aria-label="故事聊天室"><header>${h(n.place)} <time>21:36</time></header><div class="chat-history">${[...prior,...lines.slice(0,r.line+1)].map(m=>`<p class="chat-bubble ${m.speaker==='小創'?'outgoing':''}" style="--role:${D.colors[D.role(m.speaker)]}"><b>${h(m.speaker)}</b><br>${h(m.text)}</p>`).join('')}</div></div>`;
    }
    if(n.dreamRecall)art+=`<aside class="x-dream-recall" aria-label="小創的夢想筆記"><strong>小創寫下的三件事</strong><ol>${(r.interactionState.values.dreams||[]).map(id=>`<li>${image('dream/'+id)}<span>${h(D.dreams[id])}</span></li>`).join('')}</ol></aside>`;
    if(bg==='museum')art=museumSVG;
    if(bg==='phone')art='<div class="phone-scene" aria-hidden="true"><small>06:55　朋友的訊息</small><div class="phone-message">欸，今天考試你有讀嗎？<small>剛剛</small></div></div>';
    if(n.interaction==='equipment'&&end&&r.interactionState.purpose)art=`<div class="equipment-art" aria-label="四項支持設備">${D.equipment.map(e=>`<button class="equipment-hotspot ${r.interactionState.equipment.includes(e.id)?'explored':''}" style="--x:${e.x}%;--y:${e.y}%" data-equipment="${e.id}" aria-label="探索${e.name}${r.interactionState.equipment.includes(e.id)?'，已探索':''}"><span>${r.interactionState.equipment.includes(e.id)?'✓ ':''}${e.name}</span></button>`).join('')}</div>`;
    if(['S01-03','S01-05'].includes(r.sceneId))art+=`<div class="shoe-insert" aria-label="球鞋特寫"><img src="./${h(picture)}" alt="原創暫用插畫：${r.sceneId==='S01-05'?'爸爸整理後並排的球鞋':'回家時一前一後散落的球鞋'}"></div>`;
    let controls='';
    if(end&&n.choices)controls=`<div class="choice-grid ${n.choices.length===2?'two':''}" aria-label="選擇下一段日常">${n.choices.map(c=>`<button class="choice" data-choice="${c.id}"><strong>${h(c.label)}</strong>${c.description?`<small>${h(c.description)}</small>`:''}</button>`).join('')}</div><p class="fine">選擇會留在後續對白裡，沒有正確答案。</p>`;
    else if(end&&n.interaction==='equipment'&&!r.interactionState.purpose)controls=`<div class="mission-choice"><p class="mission-title">今天想陪小創去哪裡？</p><div class="choice-grid">${D.destinations.map(d=>`<button class="choice" data-purpose="${d.id}"><strong>${h(d.name)}</strong><small>${h(d.detail)}</small></button>`).join('')}</div></div>`;
    else if(end&&n.interaction==='equipment')controls=`<p class="equipment-progress" role="status">${h(D.destinations.find(d=>d.id===r.interactionState.purpose)?.name)}・一起準備這段陪伴 ${row('換個地方','change-purpose','ghost')}<br>已認識 ${r.interactionState.equipment.length} / 4</p><details class="support-details"><summary>以清單認識支持物件</summary><div class="equipment-list" aria-label="設備探索替代清單">${D.equipment.map(e=>`<button class="${r.interactionState.equipment.includes(e.id)?'explored':''}" data-equipment="${e.id}">${icon(e.id)}<span>${r.interactionState.equipment.includes(e.id)?'✓ ':''}${e.name}</span></button>`).join('')}</div></details><div class="button-row">${row('一起去看看','next','primary',engine.canAdvance?'':'disabled')}</div><p class="review-note">照護觀念草稿，待院內專業核定。設備為概念示意，不是照護操作教學。</p>`;
    else if(end&&n.module)controls=renderModule(n.module);
    else if(end&&n.interaction==='component')controls=`<div class="choice-grid">${n.items.map(id=>`<button class="choice" data-component="${h(n.component)}" data-item="${h(id)}">${r.interactionState.components[n.component]?.includes(id)?'✓ ':''}${h(n.labels?.[id]||id)}</button>`).join('')}</div><div class="button-row">${row('繼續','next','primary',engine.canAdvance?'':'disabled')}</div>`;
    else if(end&&n.interaction==='reflection')controls=`<form id="reflection-form" class="reflection"><label for="reflection">留給自己的話（可留白，僅存在此瀏覽器）<textarea id="reflection" maxlength="500" rows="3" placeholder="寫下一句想留下的話"></textarea></label><div class="reflection-actions"><button class="primary" type="submit">收藏這段日常</button><button class="secondary" type="button" data-action="skip-reflection">略過反思，完成故事</button></div></form>`;
    else controls=`<div class="button-row">${row(!end?'繼續':n.next==='HUB'?'走進小創的房間':n.transition?'換一個視角':'繼續這段日常','next')}</div>`;
    const color=D.colors[D.role(line.speaker)]||D.colors.旁白;
    const support=n.service?`<a class="secondary" href="${C.serviceURL}" target="_blank" rel="noopener noreferrer">認識創世的服務</a>`:'';
    main.innerHTML=`<section style="--role:${color}" data-chat="${!!n.chat}" data-widget="${n.module&&end?n.module:''}" data-perspective="${n.perspective}" class="scene ${n.transition?'scene-transition':''}" data-bg="${bg}" data-scene="${r.sceneId}" aria-label="${h(resolve(n.place,r.choices))}"><div class="scene-art" role="group" aria-label="原創暫用插畫：${h(resolve(n.place,r.choices))}"><img class="scene-bg ${['bedroom','phone'].includes(bg)?'room':''}" src="./${h(picture)}" alt="" aria-hidden="true" draggable="false"><div class="scene-place"><small>${h(n.time)}</small><strong>${h(resolve(n.place,r.choices))}</strong></div>${engine.state.active==='P'?'':`<div class="viewpoint">${h(n.view)}</div>`}${art}</div><section class="dialogue" aria-label="故事對話"><div class="dialogue-top"><span class="speaker">${portrait(line.speaker,n.expression)}${h(line.speaker)}</span><span class="line-indicator">${r.line+1} / ${lines.length}${r.line>0?'<button data-action="previous-line" aria-label="回看上一句">上一句</button>':''}</span></div><p id="line-text" class="dialogue-text" aria-live="polite" aria-atomic="true" tabindex="-1"></p>${controls}${support}</section></section>`;
    $('#line-text').textContent=line.text;
    const history=$('.chat-history');if(history)history.scrollTop=history.scrollHeight;
    const input=$('#reflection');if(input){input.value=r.reflection;input.addEventListener('input',()=>engine.setReflection(input.value));$('#reflection-form').addEventListener('submit',e=>{e.preventDefault();engine.finish(input.value);});}
    if(lastScene!==r.sceneId){lastScene=r.sceneId;cue(n.cue||(n.perspective==='father'?'father':'daily'));}main.dataset.storyId=engine.state.active;
  }
  function completed(){
    const id=engine.state.lastCompleted||'S01',r=engine.state.stories[id],c=chapter(id);
    main.innerHTML=`<section class="complete"><div class="complete-art" role="img" aria-label="原創暫用插畫：明亮的庭院與步道"></div><div class="complete-copy"><p class="eyebrow">${h(c.title)}・${h(D.ACTIVITY[r.choices.activity]||c.theme)}</p><div class="complete-token">${icon(c.asset,'已收藏的故事物件')}</div><h1>${h(c.ending.title)}</h1><p>${h(c.ending.text)}</p>${r.reflection?'<blockquote class="saved-reflection" id="saved-reflection"></blockquote>':''}<div class="button-row">${row('回小創的房間','hub')}</div></div></section>`;
    if(r.reflection)$('#saved-reflection').textContent=r.reflection;
  }
  function render(){
    const s=engine.state;document.documentElement.style.setProperty('--text-scale',s.settings.textSize);document.body.classList.toggle('reduce-motion',s.settings.reducedMotion);$('#room-nav').textContent=s.prologueDone?'小創的房間':'回故事館';
    $('#save-status').textContent=engine.warning||'進度保存在此瀏覽器';$('#save-status').classList.toggle('save-warning',!!engine.warning);
    document.body.dataset.screen=s.screen;syncMusic();
    const blackMode=s.screen==='scene'&&!!engine.scene?.black;
    document.body.classList.toggle('black-mode',blackMode);
    document.body.classList.toggle('x-cinematic',s.screen==='finale'&&s.finale?.step===10);
    for(const item of document.querySelectorAll('.game-header,.game-footer,.skip'))item.hidden=blackMode;
    const old=main.querySelector('.dialogue'),kind=old?.closest('.scene')?.dataset.widget,offset=old?.scrollTop||0;
    const focused=document.activeElement;
    const focusData=focused?.dataset.moduleKey?{...focused.dataset}:null;
    ({landing,hub,scene,completed,finale:finale.render,ending:finale.ending}[s.screen]||landing)();
    if(s.screen==='scene'&&!engine.scene?.black&&!focusData&&focused?.closest('.dialogue'))$('#line-text')?.focus({preventScroll:true});
    if(kind&&main.querySelector('.scene')?.dataset.widget===kind){
      main.querySelector('.dialogue').scrollTop=offset;
      if(focusData){
        const control=[...main.querySelectorAll('[data-module-key]')].find(b=>b.dataset.moduleKey===focusData.moduleKey&&b.dataset.moduleValue===focusData.moduleValue&&b.dataset.moduleIndex===focusData.moduleIndex);
        (control&&!control.disabled?control:main.querySelector('.module-next button:not(:disabled)'))?.focus({preventScroll:true});
      }
    }
  }
  function openChapter(id){
    const c=chapter(id);if(!c||engine.state.stories[id].completed)return;selectedChapter=id;
    if(!c.available){modal(c.title,`${icon(c.asset,c.object).replace('<img','<img class="modal-object"')}<p>${h(c.description)}</p><p>這件物品會帶你走進「${h(c.theme)}」的日常。本次先完成球鞋故事，其餘章節在第一階段核定後開放。</p><p class="fine">開發中・不計入完成進度</p><div class="button-row">${row('先回房間看看','close','secondary')}</div>`,null,'下一段日常・開發中');return;}
    const draft=engine.state.drafts[id];
    modal(c.title,`${icon(c.asset,c.object).replace('<img','<img class="modal-object"')}<p>${h(c.description)}</p><p>${h(c.keepsake)}</p><div class="button-row">${row(draft?'繼續上次停留的地方':'走進這段日常','start-story')}${draft?row('從頭開始這一段','replay-story','secondary'):''}</div>`,null,c.theme+'・雙視角故事');
  }
  function equipment(id){
    const e=D.equipment.find(x=>x.id===id);if(!e||!engine.explore(id))return;
    modal(e.name,`${icon(e.id,e.name).replace('<img','<img class="modal-object"')}<p>${h(D.destinations.find(d=>d.id===engine.record.interactionState.purpose)?.support[e.id]||'')}</p><p>${h(e.description)}</p><p class="fine">照護概念待院內專業核定，實際安排依個別評估。</p><div class="button-row">${row('我看過了，繼續探索','close')}</div>`,null,'支持物件・已探索');opener=$(`[data-equipment="${id}"]`);
  }
  function journal(){
    modal('我的日常收藏冊',finale.journal());
  }
  function settings(){
    const s=engine.state.settings;modal('照自己的步調閱讀',`<div class="setting-row"><span>文字大小</span><button data-action="text-size">${s.textSize===1?'標準':s.textSize===1.12?'放大':'更大'} · 點擊切換</button></div><div class="setting-row"><label for="sound-setting">開啟提示音</label><input id="sound-setting" type="checkbox" ${!s.muted?'checked':''}></div><div class="setting-row"><label for="music-setting">開啟背景音樂</label><input id="music-setting" type="checkbox" ${s.music?'checked':''}></div><div class="setting-row"><label for="motion-setting">減少轉場與場景動畫</label><input id="motion-setting" type="checkbox" ${s.reducedMotion?'checked':''}></div><p class="setting-text">進入故事後播放背景音樂。音樂與提示音可分開關閉。文字可放大，故事不會限時。</p><div class="button-row">${row('重看序章（保留收藏）','replay-prologue','secondary')}</div><h3>備份與轉移</h3><p class="fine">不同網址的存檔互不相通。可匯出備份，再於另一個版本匯入；不會移除這裡的紀錄。</p><div class="button-row">${row('匯出進度 JSON','export-save','secondary')}${row('匯入進度 JSON','import-save','secondary')}</div><div class="button-row">${row('清除故事進度與個人反思','ask-clear','danger secondary')}</div><p class="fine">只清除植物人照顧故事館的紀錄。</p>`,()=>{$('#sound-setting').addEventListener('change',e=>{engine.settings({muted:!e.target.checked});if(e.target.checked)cue('message');});$('#music-setting').addEventListener('change',e=>engine.settings({music:e.target.checked}));$('#motion-setting').addEventListener('change',e=>engine.settings({reducedMotion:e.target.checked}));},'閱讀與聲音');
  }
  function info(){
    modal('說明與服務',`<div class="button-row">${row('短版數位展覽','short-exhibit')}<a class="secondary" href="${C.serviceURL}" target="_blank" rel="noopener noreferrer">認識創世的服務</a><a class="secondary" href="${C.phone}">049-255-1119 找許先生</a><a class="secondary" href="${C.lineURL}" target="_blank" rel="noopener noreferrer">LINE 聯絡許先生</a></div>
      <h3>關於這個故事</h3><p>《那一天以後》為虛構故事，人物姓名、人物示意及插畫仍待正式素材核對。生成插畫是場景與物件示意。照護情境與衛教文字待院內專業審核，展場照片與影片由策展方提供。</p>`);
  }
  function pause(){
    if(!['scene','finale'].includes(engine.state.screen)){engine.state.prologueDone?engine.hub():engine.landing();return;}
    modal('先在這裡停一下',`<p>目前讀到的位置、選擇和探索狀態都會自動保留。${engine.warning?'這個瀏覽器目前無法保存，離開頁面後可能遺失進度。':''}</p><div class="button-row">${row(engine.state.prologueDone?'回小創的房間':'回故事館','exit-room')}${row('繼續閱讀','close','secondary')}</div>`,null,'慢慢來，故事會等你');
  }
  function cue(kind){
    if(!kind||engine.state.settings.muted)return;
    try{audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume();const t=audioContext.currentTime;const notes=kind==='father'?[196,246.94]:kind==='daily'?[392,523.25]:kind==='alarm'?[660,880,660]:kind==='bell'?[523,659,784]:[660,880];notes.forEach((freq,i)=>{const o=audioContext.createOscillator(),g=audioContext.createGain();o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t+i*.16);g.gain.linearRampToValueAtTime(.035,t+i*.16+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.16+.2);o.connect(g);g.connect(audioContext.destination);o.start(t+i*.16);o.stop(t+i*.16+.22);});}catch{toast('此裝置未能播放提示音，仍可正常閱讀故事。');}
  }
  function wind(){
    try{
      audioContext??=new (window.AudioContext||window.webkitAudioContext)();audioContext.resume().catch(()=>{});
      const t=audioContext.currentTime,seconds=2.4,frames=Math.floor(seconds*audioContext.sampleRate);
      const noise=audioContext.createBuffer(1,frames,audioContext.sampleRate),data=noise.getChannelData(0);
      let last=0;for(let i=0;i<frames;i++){last=last*.96+(Math.random()*2-1)*.04;data[i]=last;}
      const source=audioContext.createBufferSource(),gain=audioContext.createGain(),bell=audioContext.createOscillator(),bellGain=audioContext.createGain();
      source.buffer=noise;source.connect(gain);gain.connect(audioContext.destination);
      gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.30,t+.45);gain.gain.linearRampToValueAtTime(0,t+seconds);
      bell.frequency.value=740;bellGain.gain.setValueAtTime(.018,t+.7);bellGain.gain.exponentialRampToValueAtTime(.0001,t+1.9);
      bell.connect(bellGain);bellGain.connect(audioContext.destination);
      source.start(t);bell.start(t+.7);bell.stop(t+1.95);
    }catch{toast('這個裝置暫時無法播放聲音。');}
  }
  function portrait(name,expression){const c=D.characters[name];if(!c)return '';const src=c.expressions[expression]||c.src;return src?`<img class="character-portrait" src="${h(src)}" alt="暫用角色示意" data-character="${c.id}" data-expression="${h(expression)}">`:`<span class="character-mark" aria-hidden="true" data-character="${c.id}" data-expression="${h(expression)}">${h(name.slice(-1))}</span>`;}
  const actions={
    'replay-prologue'(){closeModal();engine.startPrologue(true);},
    'confirm-import'(){if(engine.importSave($('#import-text').value)){closeModal();toast('已匯入並保留完成紀錄。');}else $('#import-result').textContent='無法識別這份備份，現有紀錄未變更。';},
    'change-purpose'(){engine.record.interactionState.purpose=null;engine.emit();},
    'export-save'(){modal('備份這段日常','<p>備份包含故事進度及個人反思。可以下載 JSON，或自行複製下方文字保存。</p><label for="backup-text">進度備份文字</label><textarea id="backup-text" rows="6" readonly></textarea><div class="button-row">'+row('下載 JSON 檔案','download-save')+'</div>',()=>{$('#backup-text').value=engine.exportSave();});},
    'download-save'(){const blob=new Blob([engine.exportSave()],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='care-island-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast('進度備份已匯出，包含你寫下的反思。');},
    'import-save'(){modal('匯入進度備份','<p>支援第一階段、V2 與 V3 的 JSON 存檔。匯入會保留這裡已完成、而備份裡尚未完成的故事。</p><label for="save-file">選擇進度 JSON 檔案</label><input id="save-file" type="file" accept=".json,application/json"><label for="import-text">或貼上備份 JSON</label><textarea id="import-text" rows="6" placeholder="貼上進度備份文字"></textarea><div class="button-row">'+row('匯入貼上的備份','confirm-import')+'</div><p id="import-result" role="status"></p>',()=>{$('#save-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;if(file.size>200000){$('#import-result').textContent='檔案過大，請選擇進度備份。';return;}if(engine.importSave(await file.text())){closeModal();toast('已匯入並保留完成紀錄。');}else $('#import-result').textContent='無法識別這份備份，現有紀錄未變更。';});});},
    begin(){if(engine.state.prologueDone||engine.state.active)engine.resume();else engine.startPrologue();},hub(){engine.hub();},next(){engine.next();},'previous-line'(){engine.previousLine();},close:closeModal,
    'start-story'(){closeModal();engine.startStory(selectedChapter);},'replay-story'(){if(dialog.open)closeModal();engine.startStory(selectedChapter,true);},'skip-reflection'(){engine.finish(engine.state.stories[engine.state.active]?.reflection||'');},
    'exit-room'(){closeModal();engine.state.prologueDone?engine.hub():engine.landing();toast('已保留目前閱讀位置。');},
    door(){
      if(engine.canUnlock){engine.startFinale();return;}
      modal('第六扇門',`${icon('door-locked')}<p>你已收藏 ${engine.count} / 5 段日常。五件物品的故事都收好後，門縫會亮起一道光。</p>${row('回房間','close','secondary')}`);
    },
    'continue-participation'(){
      if(engine.scene?.module!=='access'||!engine.canAdvance)return;
      closeModal();
      engine.next();
      $('#line-text')?.focus({preventScroll:true});
    },
    'change-view'(){engine.next();$('#line-text')?.focus({preventScroll:true});},
    'final-bedside'(){engine.returnToBedside();},
    'final-next'(){
      if(engine.state.finale?.step===8)engine.saveExhibit(engine.state.finale.value,$('#full-note').value,engine.state.finale.pledge);
      const showDoor=engine.state.finale?.step===0,complete=engine.state.finale?.step===12;
      if(complete)finale.resetMotto();
      engine.stepFinale();
      if(showDoor&&!engine.state.settings.reducedMotion){
        const wipe=document.createElement('div');wipe.className='x-door-wipe';wipe.setAttribute('aria-hidden','true');
        wipe.addEventListener('animationend',()=>wipe.remove(),{once:true});main.append(wipe);
      }
    },
    'recollect'(){
      if(!engine.state.finalDone||engine.state.screen!=='ending')return;
      modal('重新開始故事？','<p>五件物品會重新開放，第六扇門會暫時鎖上。已寫下的反思、約定與展覽紀錄會保留。</p><div class="button-row">'+row('開始新一輪','confirm-recollect')+row('先保留目前進度','close','secondary')+'</div>');
    },
    'confirm-recollect'(){
      if(engine.recollect()){closeModal();main.querySelector('h1')?.focus({preventScroll:true});toast('五件物品已重新開放。');}
    },
    'replay-finale'(){finale.resetMotto();engine.startFinale(true);},
    'reveal-ending'(){finale.showActions();},
    'short-exhibit'(){exhibit.open(true);},
    'x-reflect'(){exhibit.reflect();},
    'delete-exhibit-note'(){engine.saveExhibit(null);journal();toast('展覽紀錄已刪除。');},
    'skip-value'(){engine.stepFinale({value:null,pledge:''});},
    'skip-pledge'(){const note=$('#full-note')?.value||'';if(note)engine.saveExhibit(engine.state.finale.value,note,'');engine.stepFinale({pledge:''});},
    exhibit(){exhibit.open(false);},
    'journal-open'(){journal();},
    'journal-text'(){finale.journalText();},
    'journal-card'(){finale.journalCard();},
    'save-final-note'(){engine.editFinal($('#journal-value').value,$('#journal-pledge').value);toast('已儲存終章紀錄。');},
    'delete-final-note'(){engine.editFinal(null,'');$('#journal-value').value='';$('#journal-pledge').value='';toast('已清除選擇與約定。');},
    wind(){wind();},
    help(){modal('我想提供一些幫助',`<p>可以從你方便的方式開始。認識創世草屯院的志工、發票捐贈與物資服務，或把展覽資訊分享給想了解的人。</p><a class="primary" href="${CareExhibitData.campaign.donateURL}" target="_blank" rel="noopener noreferrer">前往創世基金會支持與植同行</a>`);},
    'text-size'(){const sizes=[1,1.12,1.25];engine.settings({textSize:sizes[(sizes.indexOf(engine.state.settings.textSize)+1)%3]});settings();},
    'ask-clear'(){modal('清除這個故事館的紀錄？','<p>這會移除序章、故事選擇、個人反思與閱讀設定。</p><div class="button-row">'+row('確定清除故事紀錄','confirm-clear','danger secondary')+row('先保留','close')+'</div>');},
    'confirm-clear'(){if(engine.clear()){closeModal();toast('植物人照顧故事館紀錄已清除。');}else toast(engine.warning);},
  };
  function unlockMusic(event){
    if(!event.isTrusted)return;
    musicUnlocked=true;
    syncMusic();
  }
  document.addEventListener('click',unlockMusic,true);
  document.addEventListener('keydown',unlockMusic,true);
  document.addEventListener('visibilitychange',syncMusic);
  document.addEventListener('click',event=>{
    const el=event.target.closest('button');
    if(!el||el.disabled)return;
    const d=el.dataset;
    if(d.action){actions[d.action]?.();return;}
    if(d.chapter)openChapter(d.chapter);
    else if(d.choice){engine.choose(d.choice);$('#line-text')?.focus({preventScroll:true});}
    else if(d.equipment)equipment(d.equipment);
    else if(d.purpose)engine.selectPurpose(d.purpose);
    else if(d.component)engine.interact(d.component,d.item);
    else if(d.moduleKey)update(el);
    else if(d.finalVisit)engine.stepFinale({visit:d.finalVisit});
    else if(d.finalValue)engine.stepFinale({value:d.finalValue,pledge:''});
    else if(d.pledge){engine.stepFinale({pledge:d.pledge},false);$('#pledge').value=d.pledge;$('#pledge').focus();}
    else if(d.noteSave){engine.editReflection($('#note-'+d.noteSave).value,d.noteSave);toast('已保存反思。');}
    else if(d.noteDelete){engine.editReflection('',d.noteDelete);$('#note-'+d.noteDelete).value='';toast('已刪除反思，收藏仍在。');}
  });
  document.addEventListener('input',event=>{
    const el=event.target;
    if(el.id==='pledge')engine.stepFinale({pledge:el.value},false);
    if(el.id==='visit-line'){engine.updateModule('text',el.value,true);const next=$('.module-next button');if(next)next.disabled=!engine.canAdvance;}
  });
  $('#room-nav').addEventListener('click',pause);$('#journal-nav').addEventListener('click',journal);$('#settings-nav').addEventListener('click',settings);$('#info-nav').addEventListener('click',info);
  $('#dialog-close').addEventListener('click',()=>{if(!exhibit.goBack())closeModal();});
  dialog.addEventListener('cancel',event=>{if(exhibit.goBack())event.preventDefault();});
  dialog.addEventListener('close',()=>{if(!dialog.open){$('#dialog-body').replaceChildren();syncMusic();}});
  document.addEventListener('keydown',event=>{if(dialog.open||engine.scene?.black)return;const el=event.target;if(el.closest('button,a,input,textarea,select,summary'))return;if(engine.state.screen==='scene'){if(event.key==='ArrowRight'||event.key==='Enter'||event.key===' '){event.preventDefault();engine.next();}if(event.key==='ArrowLeft'){event.preventDefault();engine.previousLine();}if(event.key==='Escape'){event.preventDefault();pause();}}});
  engine.subscribe(render);render();
  if(new URLSearchParams(location.search).get('mode')==='exhibit')exhibit.open(true);
  for(const name of ['hub-room-v2','classroom','garden','street','breakfast','court','drink','home','care-room']){const img=new Image();img.src=`./assets/${name}.webp`;}
  // Read-only status is reflected in DOM for accessibility and browser QA; no user reflection is exported.
  document.addEventListener('error',event=>{if(event.target.tagName==='IMG'){event.target.alt='插畫暫時無法載入；請使用下方物件清單繼續。';event.target.classList.add('broken-image');}},true);
})();




