'use strict';
(() => {
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const {places,sources,links,times}=CARE_CONTENT;
  const byId=id=>places.find(p=>p.id===id);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let seen;
  try{seen=new Set(JSON.parse(localStorage.getItem('care-island-visited')||'[]').filter(id=>byId(id)));}catch{seen=new Set();}
  const state={selected:null,panel:null,filter:'all',personId:null,guide:null,guideStep:0,time:'day',timeStart:0,journal:[],welcomeDismissed:false};
  const experience=$('#experience'),dialog=$('#info-dialog');let world;
  function notify(message){const el=$('#toast');el.textContent=message;el.hidden=false;clearTimeout(notify.timer);notify.timer=setTimeout(()=>el.hidden=true,3300);}
  function updateSeen(){
    $('#explored-count').textContent=`${seen.size} / ${places.length}`;
    $$('.place-label').forEach(el=>{el.classList.toggle('visited',seen.has(el.dataset.place));el.querySelector('.num').textContent=seen.has(el.dataset.place)?'✓':byId(el.dataset.place).num;});
    try{localStorage.setItem('care-island-visited',JSON.stringify([...seen]));}catch{}
  }
  function hideWelcome(){state.welcomeDismissed=true;$('#welcome-card').hidden=true;}
  const compactMap=window.matchMedia('(max-width:700px)');
  function setMobileTools(open){
    $('#map-tools').classList.toggle('is-open',open);
    $('#mobile-tools').setAttribute('aria-expanded',String(open));
  }
  function closePanels({focus=false}={}){
    const previous=state.selected;$$('.content-panel').forEach(el=>el.hidden=true);state.panel=null;state.selected=null;experience.classList.remove('has-panel');for(const id of ['index-toggle','mobile-index'])$('#'+id).setAttribute('aria-expanded','false');$('#journal-toggle').setAttribute('aria-expanded','false');world?.setSelected(null);world?.setPanel(false);$$('.place-label').forEach(el=>{el.classList.remove('active');el.setAttribute('aria-pressed','false');});
    if(byId(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search);
    if(focus)(compactMap.matches?$('#mobile-index'):previous?$(`.place-label[data-place="${previous}"]`):$('#index-toggle'))?.focus({preventScroll:true});
  }
  function openPanel(name){
    setMobileTools(false);closePanels();state.panel=name;experience.classList.add('has-panel');$(`#${name}-panel`).hidden=false;world.setPanel(true);$('#person-card').hidden=true;$('#time-panel').hidden=true;$('#time-tool').setAttribute('aria-expanded','false');
    if(name==='index'){for(const id of ['index-toggle','mobile-index'])$('#'+id).setAttribute('aria-expanded','true');renderIndex();$('#theme-search').focus({preventScroll:true});}
    if(name==='journal'){$('#journal-toggle').setAttribute('aria-expanded','true');renderJournal();$('#journal-title').setAttribute('tabindex','-1');$('#journal-title').focus({preventScroll:true});}
  }
  function renderIndex(){
    const query=$('#theme-search').value.trim().toLowerCase();const filtered=places.filter(p=>(state.filter==='all'||p.category===state.filter)&&`${p.name}${p.keywords}${p.summary}`.toLowerCase().includes(query));
    $('#theme-list').innerHTML=filtered.length?filtered.map(p=>`<button class="theme-item" data-theme="${p.id}" style="--place-color:${p.color}"><span class="index-num">${seen.has(p.id)?'✓':p.num}</span><span><strong>${p.name}</strong><small>${p.category==='story'?'生命故事':p.category==='service'?'照顧與陪伴':'參與與支持'}${p.kind==='proposal'?'・合作構想':''}</small></span><span class="index-arrow" aria-hidden="true">↗</span></button>`).join(''):'<p class="no-results">沒有符合的主題。<br>試試「物資」、「到宅」或「919」。</p>';
    $$('#theme-list [data-theme]').forEach(el=>el.addEventListener('click',()=>selectPlace(el.dataset.theme)));
  }
  function renderDetail(place){
    const related=links.filter(l=>l[0]===place.id||l[1]===place.id);
    $('#detail-panel').innerHTML=`<div class="panel-top"><p class="eyebrow">${place.en}</p><button class="close-button" id="close-detail" aria-label="關閉主題介紹">×</button></div><p class="place-number">${place.num}</p><p class="detail-kind" style="--place-color:${place.color}"><i></i>${place.category==='service'?'照顧與陪伴':'參與與支持'} ${place.kind==='proposal'?'<span class="proposal-tag">合作構想</span>':''}</p><p class="detail-place-name">${place.name}</p><h2 id="detail-title" tabindex="-1">${place.headline.replace('\n','<br>')}</h2><p class="detail-summary">${place.summary}</p><button class="detail-watch" id="watch-volunteer"><span>跟著補給志工散步</span><span aria-hidden="true">↗</span></button><section class="detail-section"><h3>我們看見的需要</h3><p>${place.need}</p></section><section class="detail-section"><h3>${place.kind==='proposal'?'一起討論的方向':'創世的陪伴'}</h3><p>${place.work}</p></section><section class="detail-section detail-help"><h3>你可以從這裡開始</h3><p>${place.help}</p>${place.actions.map((a,i)=>a.action?`<button class="${i?'secondary-action':'action-button'}" id="copy-invoice">${a.label}<span aria-hidden="true">→</span></button>`:`<a class="${i?'secondary-action':'action-button'}" href="${a.url}" ${a.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${a.label}<span aria-hidden="true">↗</span></a>`).join('')}</section><section class="detail-related"><h3>這份照顧，也連著…</h3>${related.map(([a,b,why])=>{const other=byId(a===place.id?b:a);return `<button class="related-item" data-related="${other.id}"><strong>${other.name}<span aria-hidden="true">↗</span></strong><small>${why}</small></button>`;}).join('')}</section><details class="detail-sources"><summary>內容依據${place.kind==='proposal'?'與合作說明':''}</summary>${place.sources.map(id=>{const s=sources.find(s=>s.id===id);return `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title} ↗</a>`;}).join('')}<p>服務資訊依創世官方資料整理，查核日期 2026/10/25。${place.kind==='proposal'?'本主題為合作構想，實際安排需與草屯院確認。':''}地圖與人物為情境示意。</p></details>`;
    $('#close-detail').addEventListener('click',()=>closePanels({focus:true}));
    $('#watch-volunteer').addEventListener('click',()=>startWalk(place.id));
    $('#copy-invoice')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('919');notify('已複製捐贈碼 919。結帳時告訴店員：發票捐創世。');}catch{notify('創世電子發票捐贈碼：919。可直接告知店員。');}});
    $$('[data-related]').forEach(el=>el.addEventListener('click',()=>{world.linksVisible=true;toggleButton('links-toggle',true);selectPlace(el.dataset.related);}));
  }
  function selectPlace(id,{focus=true,move=true}={}){
    const p=byId(id);if(!p)return;
    if(id==='museum'){seen.add(id);updateSeen();location.href='./story/';return;}
    stopWalk(false);openPanel('detail');state.selected=id;renderDetail(p);world.setSelected(id);if(move)world.focus(id);seen.add(id);updateSeen();
    $$('.place-label').forEach(el=>{el.classList.toggle('active',el.dataset.place===id);el.setAttribute('aria-pressed',String(el.dataset.place===id));});
    $('#detail-panel').scrollTop=0;if(focus)$('#detail-title').focus({preventScroll:true});history.replaceState(null,'',location.pathname+location.search+'#'+id);
  }
  function showPerson(info){
    state.personId=info.id;$('#person-title').textContent=info.role;$('#person-route').textContent=`${info.fromName} → ${info.toName}`;$('#person-avatar').style.setProperty('--person-color',info.color);$('#person-card').hidden=false;hideWelcome();
  }
  function setFollowing(value){experience.classList.toggle('following',value);$('#follow-banner').hidden=!value;$('#walk-tool').setAttribute('aria-pressed',String(value));if(value){toggleButton('people-toggle',true);hideWelcome();}}
  function startWalk(placeId=null){endTour();closePanels();$('#person-card').hidden=true;$('#time-panel').hidden=true;world.setPanel(false);if(world.paused){world.setPaused(false);syncPause();}const info=world.followVolunteer(placeId);state.personId=info.id;updateFollow(info);}
  function updateFollow(info){$('#follow-description').textContent=`跟著${info.role}，往${info.toName}`;}
  function stopWalk(returnHome=false){world?.follow(null);if(returnHome)world.home();}
  function clockLabel(simTime){const base={dawn:360,day:720,sunset:1080,night:1260}[state.time];const minutes=(base+Math.floor((simTime-state.timeStart)*2))%1440;return `${String(Math.floor(minutes/60)).padStart(2,'0')}:${String(minutes%60).padStart(2,'0')}`;}
  function onJourney(event){
    state.journal.unshift({...event,clock:clockLabel(event.time)});state.journal=state.journal.slice(0,24);$('#island-status').textContent=`${event.role}抵達${event.toName}。`;
    if(state.panel==='journal')renderJournal();
    if(state.personId===event.id&&!$('#person-card').hidden)queueMicrotask(()=>showPerson(world.personInfo(world.people[event.id])));
  }
  function renderJournal(){
    $('#journal-items').innerHTML=state.journal.length?state.journal.map(e=>`<div class="journal-entry"><span>${e.clock}</span><div><p>${e.role}抵達${e.toName}</p><small>從${e.fromName}出發${e.cargo?'・搬運照護物資':''}（情境）</small></div></div>`).join(''):'<p class="journal-empty">島上的人們已經出發。<br>稍等片刻，這裡會記下他們到達的地方。</p>';
  }
  function setTime(value){
    state.time=value;state.timeStart=world.simTime;world.setTime(value);experience.dataset.time=value;$$('button[data-time]').forEach(el=>{el.classList.toggle('active',el.dataset.time===value);el.setAttribute('aria-pressed',String(el.dataset.time===value));});$('#time-story').textContent=times[value].title;
    if(world.paused)notify('目前動畫已暫停；按「播放」讓人物繼續走動。');
  }
  function startTour(){
    stopWalk(false);state.guide=['care','home','invoice'];state.guideStep=0;$('#tour-banner').hidden=false;world.linksVisible=true;toggleButton('links-toggle',true);hideWelcome();showTourStep();
  }
  function showTourStep(){selectPlace(state.guide[state.guideStep]);$('#tour-step').textContent=`${state.guideStep+1} / 3　${['從床邊，看見照顧','走進家，看見支持','回到日常，找到同行'][state.guideStep]}`;$('#next-tour').textContent=state.guideStep===2?'完成導覽 ♡':'下一站 →';}
  function endTour(){state.guide=null;$('#tour-banner').hidden=true;}
  function toggleButton(id,value){const el=$('#'+id);el.classList.toggle('active',value);el.setAttribute('aria-pressed',String(value));}
  function syncPause(){const el=$('#pause-toggle');el.setAttribute('aria-pressed',String(world.paused));el.querySelector('span').textContent=world.paused?'播放':'暫停';el.querySelector('svg').innerHTML=world.paused?'<path d="m8 5 10 7-10 7Z"/>':'<path class="pause-icon" d="M8 5v14M16 5v14"/>';}
  const contact='<div class="contact-block"><span>創世基金會・草屯院</span><br><a href="tel:0492551119">049-255-1119</a><p>南投縣草屯鎮登輝路 335 號</p></div>';
  function modal(type){
    const title=$('#dialog-eyebrow'),content=$('#dialog-content');
    if(type==='help'){
      title.textContent='WELCOME TO THE CARE ISLAND';
      content.innerHTML='<h2 id="dialog-title">一起，逛逛這座小島。</h2><p>有些人正在送物資，有些人正往家的方向。<br>轉一個角度，看看每一份照顧如何相連。</p><ol class="help-steps"><li><span class="step-num">1</span><div><strong>平移、旋轉，走近一點看</strong><p>電腦拖曳平移、右鍵拖曳旋轉、滾輪縮放。手機單指平移，雙指旋轉與縮放；也能用畫面右下角的按鈕操作。鍵盤方向鍵轉動視角，Shift＋方向鍵平移。</p></div></li><li><span class="step-num">2</span><div><strong>點一棟建築，或點一位小人</strong><p>建築會帶你認識一個照顧主題。點人物可看他的路線，選「跟著他走」讓鏡頭一起前進；右側「漫步」也能直接開始。</p></div></li><li><span class="step-num">3</span><div><strong>看看一天，怎麼慢慢發生</strong><p>從晨光到守夜，不同主題會亮起。底下可切換名牌、人物、物資搬運、照顧連線、暫停、鳥瞰及情境日誌。</p></div></li></ol><p class="source-notes">人物、路線、時段與日誌皆為互動情境。服務內容依創世官方資料整理，合作構想另有標示。</p><div class="dialog-actions"><button data-dialog-action="walk">跟著志工走</button><button class="primary" data-dialog-action="close">開始逛 →</button></div>';
    }else if(type==='join'){
      title.textContent='A LITTLE HELP, A LONG WAY';
      content.innerHTML='<h2 id="dialog-title">從你做得到的，開始。</h2><p>一張發票、一份合適的物資，<br>或是一段你願意投入的時間。</p>'+[
        ['invoice','▤','從一張發票開始','記住捐贈碼 919，讓日常消費多一份支持。'],['supply','♧','捐贈合適的物資','先確認當期需要，讓用品用在合適的地方。'],['volunteer','◷','把一點時間，留給公益','與草屯院聊聊可以投入的時間與專長。'],['corporate','⌘','企業與店家，一起同行','洽談資源支持、公益合作或發票箱認養。']
      ].map(([id,icon,name,copy])=>`<button class="join-choice" data-join="${id}"><span class="choice-icon" aria-hidden="true">${icon}</span><span class="choice-info"><strong>${name}</strong><small>${copy}</small></span><span aria-hidden="true">↗</span></button>`).join('')+'<a class="join-choice" href="https://www.genesis.org.tw/contents/lovenews_ct?id=320" target="_blank" rel="noopener noreferrer"><span class="choice-icon" aria-hidden="true">♡</span><span class="choice-info"><strong>支持草屯院常年服務</strong><small>前往草屯院官方訊息，查看正式捐款管道。</small></span><span aria-hidden="true">↗</span></a>'+contact+'<p class="source-notes" style="margin-top:16px">本頁不收集個資或處理捐款。正式捐款與服務申請，請依創世官方管道辦理。</p>';
    }else if(type==='complete'){
      title.textContent='THANK YOU FOR WALKING WITH US';content.innerHTML='<h2 id="dialog-title">謝謝你，<br>願意走近一點。</h2><p>一個人的照顧，需要很多人的同行。<br>把理解帶回日常，從一件做得到的事開始。</p><div class="dialog-actions"><button data-dialog-action="walk">再散步一會</button><button class="primary" data-dialog-action="join">找到我的同行方式 →</button></div>';
    }else{
      title.textContent='SOURCES & NOTES';content.innerHTML=`<h2 id="dialog-title">每一份理解，<br>都有值得相信的依據。</h2><p>服務內容依創世基金會公開資訊整理。生命教育館與企業共好園為合作構想，實際安排需由草屯院確認。</p><ul class="source-list">${sources.map(s=>`<li><a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title}<span aria-hidden="true">↗</span></a><small>${s.note}</small></li>`).join('')}</ul><h3>關於這份互動提案</h3><p class="source-notes">此網站為以創世草屯院視角發想的互動概念版，尚非院方正式服務網站。島嶼、建築、人物、服務車、搬運、路線、時段及日誌皆為情境示意，不是實際院區、個案、排班或配送紀錄。島上行走的人物代表志工、工作團隊、家屬與社區民眾。</p><p class="source-notes">服務資料查核日期：2026/10/25。未呈現即時個案數、物資庫存或募款成果；實際服務與需求以院方確認為準。探索紀錄僅存在此瀏覽器。島嶼、建築與人物模型為本提案原創；創世基金會標誌由網站管理者提供。</p><p class="source-notes">互動形式發想參考 <a href="https://puma.taipei/heart-island" target="_blank" rel="noopener noreferrer">HEART 政策島</a>。本頁程式、立體模型、人物與文字另行設計。</p>${contact}`;
    }
    $$('[data-join]').forEach(el=>el.addEventListener('click',()=>{dialog.close();selectPlace(el.dataset.join);}));
    $$('[data-dialog-action]').forEach(el=>el.addEventListener('click',()=>{const action=el.dataset.dialogAction;if(action==='join')modal('join');else{dialog.close();if(action==='walk')startWalk();}}));
    if(!dialog.open)dialog.showModal();$('#dialog-title').setAttribute('tabindex','-1');$('#dialog-title').focus({preventScroll:true});
  }
  function bind(){
    $('#mobile-index').addEventListener('click',()=>$('#index-toggle').click());
    $('#mobile-tools').addEventListener('click',()=>setMobileTools(!$('#map-tools').classList.contains('is-open')));
    compactMap.addEventListener('change',()=>setMobileTools(false));
    $('#map-tools').addEventListener('click',event=>{
      if(compactMap.matches&&event.target.closest('#home-view,#guide-tool,#walk-tool,#time-tool,#journal-toggle,[data-modal],.model-link'))setMobileTools(false);
    });
    experience.addEventListener('pointerdown',event=>{
      if(compactMap.matches&&!event.target.closest('#map-tools,.mobile-dock'))setMobileTools(false);
    });

    $('#dismiss-welcome').addEventListener('click',hideWelcome);$('#start-guide').addEventListener('click',startTour);$('#guide-tool').addEventListener('click',startTour);
    $('#home-view').addEventListener('click',()=>{endTour();closePanels();$('#person-card').hidden=true;$('#time-panel').hidden=true;world.home();toggleButton('bird-toggle',false);});
    $('#index-toggle').addEventListener('click',()=>state.panel==='index'?closePanels({focus:true}):openPanel('index'));
    $$('[data-close-panel]').forEach(el=>el.addEventListener('click',()=>closePanels({focus:true})));
    $('#theme-search').addEventListener('input',renderIndex);$$('[data-filter]').forEach(el=>el.addEventListener('click',()=>{state.filter=el.dataset.filter;$$('[data-filter]').forEach(btn=>toggleButtonElement(btn,btn===el));renderIndex();}));
    $('#walk-tool').addEventListener('click',()=>world.followId===null?startWalk():stopWalk(true));$('#stop-follow').addEventListener('click',()=>stopWalk(true));
    $('#time-tool').addEventListener('click',()=>{const show=$('#time-panel').hidden;$('#time-panel').hidden=!show;$('#time-tool').setAttribute('aria-expanded',String(show));});$('#close-time').addEventListener('click',()=>{$('#time-panel').hidden=true;$('#time-tool').setAttribute('aria-expanded','false');});
    $$('button[data-time]').forEach(el=>el.addEventListener('click',()=>setTime(el.dataset.time)));
    $('#rotate-left').addEventListener('click',()=>{hideWelcome();world.rotate(-Math.PI/8);});$('#rotate-right').addEventListener('click',()=>{hideWelcome();world.rotate(Math.PI/8);});$('#zoom-in').addEventListener('click',()=>{hideWelcome();world.zoomBy(1.23);});$('#zoom-out').addEventListener('click',()=>{hideWelcome();world.zoomBy(1/1.23);});
    $('#labels-toggle').addEventListener('click',()=>{world.labelsVisible=!world.labelsVisible;toggleButton('labels-toggle',world.labelsVisible);});
    $('#people-toggle').addEventListener('click',()=>{world.peopleVisible=!world.peopleVisible;if(!world.peopleVisible)stopWalk(false);toggleButton('people-toggle',world.peopleVisible);});
    $('#cargo-toggle').addEventListener('click',()=>{world.cargoVisible=!world.cargoVisible;toggleButton('cargo-toggle',world.cargoVisible);});$('#links-toggle').addEventListener('click',()=>{world.linksVisible=!world.linksVisible;toggleButton('links-toggle',world.linksVisible);});
    $('#pause-toggle').addEventListener('click',()=>{world.setPaused(!world.paused);syncPause();});$('#bird-toggle').addEventListener('click',()=>{hideWelcome();toggleButton('bird-toggle',world.toggleBird());});
    $('#journal-toggle').addEventListener('click',()=>state.panel==='journal'?closePanels({focus:true}):openPanel('journal'));
    $('#close-person').addEventListener('click',()=>$('#person-card').hidden=true);$('#follow-person').addEventListener('click',()=>{endTour();closePanels();$('#person-card').hidden=true;if(world.paused){world.setPaused(false);syncPause();}world.follow(state.personId);});$('#visit-destination').addEventListener('click',()=>{const p=world.people[state.personId];$('#person-card').hidden=true;selectPlace(p.to);});
    $('#end-tour').addEventListener('click',endTour);$('#next-tour').addEventListener('click',()=>{if(state.guideStep<2){state.guideStep++;showTourStep();}else{endTour();closePanels();world.home();modal('complete');}});
    $$('[data-modal]').forEach(el=>el.addEventListener('click',()=>modal(el.dataset.modal)));$('#close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open){if(compactMap.matches&&$('#map-tools').classList.contains('is-open')){setMobileTools(false);$('#mobile-tools').focus();}else if(!$('#person-card').hidden)$('#person-card').hidden=true;else if(state.panel)closePanels({focus:true});else if(world.followId!==null)stopWalk(true);else if(state.guide)endTour();}});
    $('.skip-link').addEventListener('click',e=>{e.preventDefault();openPanel('index');});window.addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(byId(id))selectPlace(id);});
  }
  function toggleButtonElement(el,value){el.classList.toggle('active',value);el.setAttribute('aria-pressed',String(value));}
  try{
    $('#place-labels').innerHTML=places.map(p=>`<button class="place-label" data-place="${p.id}" style="--place-color:${p.color}" aria-label="探索：${p.name}" aria-pressed="false"><span class="num">${p.num}</span><span>${p.name}</span><span class="label-arrow" aria-hidden="true">↗</span></button>`).join('');
    world=new CareIslandWorld($('#world-canvas'),CARE_CONTENT,{onPlace:id=>selectPlace(id),onPerson:showPerson,onJourney,onGesture:hideWelcome,onFollowChange:setFollowing,onFollowUpdate:updateFollow,onPause:syncPause,onReady:()=>{$('#loading').classList.add('ready');setTimeout(()=>$('#loading').hidden=true,550);}});
    world.setLabelElements(new Map($$('.place-label').map(el=>[el.dataset.place,el])));$$('.place-label').forEach(el=>el.addEventListener('click',()=>selectPlace(el.dataset.place)));bind();updateSeen();syncPause();toggleButton('labels-toggle',world.labelsVisible);renderIndex();
    const initial=location.hash.slice(1);if(byId(initial))selectPlace(initial,{focus:false});
  }catch(error){console.error(error);$('#loading').innerHTML='<span>小島暫時無法載入。</span><button id="reload-world">重新整理</button><a href="https://www.genesis.org.tw/contents/text?id=18">先看創世服務介紹 ↗</a>';$('#reload-world')?.addEventListener('click',()=>location.reload());}
})();
