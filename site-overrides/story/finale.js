'use strict';
window.CareFinale = function({D,engine,h,row,icon,modal,cue,main,download,exhibit}){
  const C=D.CONFIG;
  const actionList=[
    ['找一天出去散步。','去一個一直想去的地方。','好好享受每天經過的路。'],
    ['好好吃一頓飯。','和重要的人一起吃飯。','為自己準備喜歡的食物。'],
    ['聯絡一位很久沒見的朋友。','說出一直想說的話。','認真聽一個人說話。'],
    ['留一些時間陪伴家人。','向在乎的人表達感謝。','安排一次家庭聚會。'],
    ['開始一項想學的事。','規劃一趟旅行。','完成一件拖延很久的事情。']
  ];
  const closing=[
    '那一天以後，小創的生活有了不同的樣貌。',
    '透過'+CareExhibitData.theme+'，我們走近了植物人與照顧者的日常，也重新看見那些曾經習以為常的幸福。',
    '自由行動、品嘗美食、與人交流、擁抱家人、探索世界。',
    '這些看似平凡的日常，都值得我們好好珍惜。',
    '我們無法預知生命會在哪一天發生改變，卻可以選擇如何度過今天，也可以選擇如何陪伴身旁的人。',
    '珍惜自己的每一天，','也陪伴他們的每一天。'
  ];
  const format=label=>`<button class="primary" data-action="final-next">${label}</button>`;
  const ext=(url,label)=>`<a class="secondary" href="${h(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  const visits={
    life:{
      title:'小創現在的生活',
      intro:'小創住在安養院，由照護團隊和家人一起照顧他的日常。創世也會走進仍在家照顧的家庭。',
      sections:[
        ['植物人安養','護理、照顧與社工團隊依個別需要安排日常起居、營養、復健與家庭支持。'],
        ['免費到宅服務','團隊到家中評估需要，提供原床泡澡、傷口照護、照護諮詢，也協助家屬連結適合的社福資源。']
      ],
      more:ext('https://www.genesis.org.tw/contents/text?id=18','查看創世官方服務介紹')
    },
    sit:{
      title:'植物人的一天',
      intro:'你在床旁坐下。從白天到夜裡，有人接手照顧，也有留給小創休息、和家人相處的時間。',
      sections:[
        ['白天的照護','團隊協助清潔、更衣、營養支持和翻身擺位，並依小創的狀況安排活動和休息。'],
        ['陪伴與夜間照護','家人可以坐在床邊，說說今天發生的事。入夜後，照護團隊仍會依需要照看。']
      ],
      note:'照護內容和作息會依每位院民的需要調整。'
    },
    room:{
      title:'看看創世草屯安養院',
      intro:'這是創世基金會第一間自行興建的安養院。跟著照片看看草屯院，以及長期照護需要哪些空間、設備和人力。',
      image:'<figure class="final-visit-photo"><img src="./assets/caotun-care-home.webp" width="1440" height="810" alt="創世基金會草屯安養院外觀及院區草地空拍照"><figcaption>創世草屯安養院實景</figcaption></figure>',
      sections:[
        ['空間與設備','安養空間需要留出床旁照護與移位動線。電動照護床、氣墊床和輪椅等設備，依院民需求評估使用。'],
        ['專業團隊與家庭支持','護理與照顧服務人員協助日常照護，社工陪伴家屬、協助連結資源。團隊也會視需求與復健及營養等專業合作。']
      ]
    }
  };
  function recap(c){
    const record=engine.state.stories[c.id],v=record.interactionState?.values||{},p=record.choices||{};
    const recapList=[D.ACTIVITY[p.activity],D.foods[v.meal?.favorite],D.replies[p.reply],D.dinners[p.dinner],v.dreams?.map(x=>D.dreams[x]).join('、')];
    return recapList[D.chapters.indexOf(c)]||'已收藏這一段日常';
  }
  function roleText(name,text){return `<p class="final-line" style="--role:${D.colors[D.role(name)]||D.colors.旁白}"><strong>${h(name)}</strong><br>${h(text)}</p>`;}
  let lastStep=-1;
  function render(){
    const f=engine.state.finale;
    if(!f)return;
    const step=f.step;
    let title='',body='',photo='',photoClass='',control=format('繼續');
    if(step===0){
      title='夜晚的小創房間';photo='hub-room-night';photoClass='night-door';
      body=`<p>你已經認識了小創的五段日常。</p><p>還有最後一個地方，想邀請你一起去看看。</p>`;control=format('推開第六扇門');
    }else if(step===1){
      title='五段日常';photo='hub-room-night';photoClass='night-door';
      body=`<div class="memory-items">${D.chapters.map(c=>`<figure>${icon(c.asset)}<figcaption><strong>${h(c.object)}</strong><br>${h(recap(c))}</figcaption></figure>`).join('')}</div><p>他有自己喜歡的事物。</p><p>有朋友、有家人，也有想完成的夢想。</p><p>現在，讓我們再去看看他吧。</p>`;
    }else if(step===2){
      title='再次見到小創';photo='care-room';
      body=['你好，是來看小創的嗎？','你可以在這裡陪他坐一會兒。','小創現在的生活，需要許多人的協助。','但他仍然是你剛剛認識的那個小創。','他的名字、曾經的故事，以及他和身旁人的關係，都沒有因此消失。'].map(x=>roleText('護理師',x)).join('');
      control=`<div class="choice-grid">${Object.entries({sit:'我想陪他一下',life:'我想知道他現在的生活',room:'我想看看這裡的環境'}).map(([k,l])=>`<button class="choice" data-final-visit="${k}">${l}</button>`).join('')}</div>`;
    }else if(step===3){
      const visit=visits[f.visit]||visits.sit;
      title=visit.title;photo='care-room';
      body=`${visit.image||''}<p>${h(visit.intro)}</p><dl class="final-visit-details">${visit.sections.map(([label,text])=>`<dt>${h(label)}</dt><dd>${h(text)}</dd>`).join('')}</dl>${visit.note?`<p class="fine">${h(visit.note)}</p>`:''}${visit.more||''}`;
      control=row('回到小創旁邊','final-bedside','secondary')+format('繼續故事');
    }else if(step===4){
      title='小創的第一視角影片';body=exhibit.video('final-video');control=format('略過影片，繼續');
    }else if(step===5){
      title=C.exhibitionTitle;photo='garden';
      body=`<p>小創是一個故事中的人物。</p><p>但故事裡的照護、陪伴，以及一個家庭所面對的生活變化，都可能真實發生在我們身旁。</p><p>接下來，邀請你走進真實的照護世界。</p><p><strong>植物人照顧故事展</strong></p>${C.exhibitPhoto?`<img class="exhibit-photo reveal-photo" src="${h(C.exhibitPhoto)}" alt="${h(C.exhibitPhotoAlt)}">`:'<p class="fine">正式展場實景待提供。</p>'}`;control=format('進入展區導覽');
    }else if(step===6){
      title='走進展覽';body=`<div class="x-finale-exhibit">${exhibit.heading()}</div>`;
      control=row('短版數位展覽','short-exhibit','secondary')+format('繼續故事');
    }else if(step===7){
      title='你最捨不得失去什麼？';
      body=`<div class="module-grid value-grid">${CareExhibitData.themes.map(([id,title,tint])=>`<button class="choice x-final-vote" style="--tint:${tint}" data-final-value="${id}"><strong>${h(title)}</strong></button>`).join('')}</div>`;
      control=row('略過這個問題','skip-value','secondary');
    }else if(step===8){
      title='既然它對你如此重要，你想如何珍惜它？';
      const options=actionList[D.chapters.findIndex(c=>c.id===f.value)]||[];
      body=`<div class="module-grid">${options.map(a=>`<button class="choice" data-pledge="${h(a)}">${a}</button>`).join('')}</div>
          <label for="full-note">想對植物人或照顧者說的一句話（選填）</label><textarea id="full-note" maxlength="500" rows="2">${h(engine.state.exhibitNote)}</textarea><p class="fine">文字僅儲存在目前裝置。</p><label for="pledge">給自己的小小約定（選填）</label><textarea id="pledge" maxlength="500" rows="3">${h(f.pledge)}</textarea>`;
      control=format('繼續')+row('略過約定','skip-pledge','secondary');
    }else if(step===9){
      title='又是一個平凡的早晨。';photo='hub-room-v2';
      body='<p>窗外的陽光，和昨天一樣。</p><p>街上有人準備上班，有人背著書包去上學。</p><p>只是這一次，故事的主人翁不再是小創。</p>';
    }else if(step===10){
      title='而是你。';photo='hub-room-v2';photoClass='x-you';
      body='<p>今後，讓我們做好每一個選擇。</p>';
    }else if(step===11){
      title='那一天以後';photo='garden';
      body=closing.slice(0,4).map(x=>`<p>${x}</p>`).join('');
    }else{
      title='與植同行';photo='garden';body=closing.slice(4).map(x=>`<p>${x}</p>`).join('');
      control=format('收好這段日常');
    }
    main.innerHTML=`<section class="final-scene ${photoClass}" data-final-step="${step}">${photo?`<img class="final-bg" src="./assets/${photo}.webp" alt="">`:''}<article class="final-paper"><h1 tabindex="-1">${h(title)}</h1>${body}<div class="button-row final-actions">${control}</div></article></section>`;
    if(step===9&&lastStep!==9)cue('alarm');
    if(lastStep!==step)main.querySelector('h1')?.focus({preventScroll:true});
    lastStep=step;
  }
  let endingActions=false;
  function showActions(){endingActions=true;ending();main.querySelector('h1')?.focus({preventScroll:true});}
  function resetMotto(){endingActions=false;}
  function visitInvitation(){
    const {title,exhibition,exhibitionMode}=CareExhibitData;
    const archived=exhibitionMode()==='archive';
    const {start,end,hours,venue,address}=exhibition;
    const dates=start.replaceAll('-','/')+'–'+end.slice(5).replaceAll('-','/');
    const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(address);
    return `<aside class="finale-invitation" aria-labelledby="visit-invitation-title">
      <p class="eyebrow">${archived?'實體展覽紀錄':'實體展覽邀請'}</p>
      <h2 id="visit-invitation-title">${archived?'回到一張床旁':'從螢幕前，走到一張床旁。'}</h2>
      <p><strong>${h(title)}</strong></p>
      <p>${archived?'跟著展場照片，回顧植物人的照顧日常。':'到展場坐上高背輪椅，從第一視角看看植物人的照顧日常，再到投票牆，留下一個你最捨不得失去的日常。'}</p>
      <p class="finale-visit-details">${h(dates)}${archived?'':' · 每日 '+h(hours)}<br>${h(venue)}<br>${h(address)}</p>
      <div class="button-row">${archived?row('回顧數位展覽','exhibit'):`<a class="primary" href="${h(directions)}" target="_blank" rel="noopener noreferrer">導航到展場</a>`}</div>
    </aside>`;
  }
  function ending(){
    if(!endingActions){
      main.innerHTML=`<section class="final-scene x-motto-stage"><article class="final-paper"><div class="x-motto"><p>因為理解，所以珍惜。<br>因為珍惜，所以同行。</p><small>走近植物人的日常，珍惜自己的生活</small><strong>Walk for Life｜與植同行</strong></div>${visitInvitation()}${row('繼續','reveal-ending','secondary')}</article></section>`;return;
    }
    main.innerHTML=`<section class="final-scene ending-scene"><img class="final-bg" src="./assets/garden.webp" alt="">
      <article class="final-paper"><h1 tabindex="-1">把日常帶回生活</h1>${visitInvitation()}
      <div class="ending-actions"><a class="secondary" href="../">回到照護島</a>${row('我的日常收藏冊','journal-open','secondary')}${row('參觀數位展覽','exhibit','secondary')}${ext(C.walkURL,'參與 Walk for Life 與植同行')}${row('我想提供一些幫助','help','secondary')}${row('重新收藏日常','recollect','secondary')}${row('重新體驗終章','replay-finale','secondary')}</div></article></section>`;
  }
  function journal(){
    const state=engine.state;
    return `<div class="journal-v3">${D.chapters.map(c=>{
      const r=state.stories[c.id];
      return `<details><summary>${icon(c.asset)}<span><strong>${c.note}</strong><small>${h(c.title)} · ${r.completed?'已收藏':r.reflection?'保留上次的反思':'等你打開'}</small></span></summary>
        ${(r.completed||r.reflection)?`<p>${h(c.keepsake)}</p><label for="note-${c.id}">你的反思</label><textarea id="note-${c.id}" maxlength="500" rows="3">${h(r.reflection)}</textarea>
          <div class="button-row"><button class="primary" data-note-save="${c.id}">保存</button><button class="secondary" data-note-delete="${c.id}">刪除反思</button></div>`:'<p>完成這一章後可在這裡寫下反思。</p>'}</details>`;
    }).join('')}
    ${(state.finalDone||state.valueChoice||state.pledge)?`<details><summary>${icon('door-open')}<span><strong>我最珍惜的日常</strong><small>給自己的小小約定</small></span></summary>
      <label for="journal-value">我最珍惜的日常</label><select id="journal-value"><option value="">留白</option>${D.chapters.map(c=>`<option value="${c.id}" ${c.id===state.valueChoice?'selected':''}>${c.theme}</option>`).join('')}</select>
      <label for="journal-pledge">給自己的小小約定</label><textarea id="journal-pledge" rows="3" maxlength="500">${h(state.pledge)}</textarea>
      <div class="button-row">${row('保存終章紀錄','save-final-note')}${row('刪除選擇與約定','delete-final-note','secondary')}</div></details>`:''}
    <details><summary><span><strong>我的展覽紀錄</strong><small>生命價值、想說的一句話與生活約定</small></span></summary>${exhibit.voteEditor()}${row('刪除展覽紀錄','delete-exhibit-note','secondary')}</details>
    <p class="fine">文字只儲存在目前的瀏覽器。你可以自行下載副本。</p>
    <div class="button-row">${row('匯出文字','journal-text','secondary')}${row('下載個人紀念圖卡','journal-card','secondary')}</div></div>`;
  }
  function journalText(){
    const state=engine.state;
    const sections=D.chapters.map(c=>c.note+'\n'+(state.stories[c.id].reflection||'（留白）'));
    const theme=D.chapters.find(c=>c.id===(state.valueChoice||state.exhibitVote))?.theme||'（留白）';
    sections.push('我的展覽紀錄\n'+(D.chapters.find(c=>c.id===state.exhibitVote)?.theme||'（留白）')+'\n'+(state.exhibitNote||'（留白）')+'\n'+(state.exhibitPledge||'（留白）'));
    download(new Blob(['我的日常收藏冊\n\n'+sections.join('\n\n')+'\n\n我最珍惜的日常\n'+theme+'\n\n給自己的小小約定\n'+(state.pledge||'（留白）')+'\n\n因為理解，所以珍惜。因為珍惜，所以同行。\nWalk for Life｜與植同行'],{type:'text/plain;charset=utf-8'}),'我的日常收藏冊.txt');
  }
  async function journalCard(){
    const {exhibitVote,exhibitNote,exhibitPledge,valueChoice,pledge}=engine.state;
    const fromExhibition=Boolean(exhibitVote||exhibitNote||exhibitPledge);
    const chapter=D.chapters.find(c=>c.id===(fromExhibition?exhibitVote:valueChoice));
    const theme=CareExhibitData.themes.find(([id])=>id===chapter?.id);
    const promise=(fromExhibition?exhibitPledge:pledge).trim();
    const canvas=document.createElement('canvas');
    const w=1080;
    canvas.width=w;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;

    const serif='"Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC",serif';
    const sans='"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';
    const write=(text,x,y,font,color,align='left')=>{
      ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y);
    };
    const box=(x,y,width,height,radius,fill)=>{
      ctx.beginPath();ctx.roundRect(x,y,width,height,radius);ctx.fillStyle=fill;ctx.fill();
    };
    const rule=(x1,x2,y,color)=>{
      ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x2,y);ctx.lineWidth=2;ctx.strokeStyle=color;ctx.stroke();
    };
    const loadImage=async path=>{
      const img=new Image();img.src=path;
      try{await img.decode();return img;}catch{return null;}
    };
    const [garden,object]=await Promise.all([
      loadImage('./assets/garden.webp'),
      chapter?loadImage('./art/'+chapter.asset+'.webp'):null
    ]);
    const wrap=text=>{
      ctx.font='39px '+serif;
      const paragraphs=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
      const parts=paragraphs.length<=12?paragraphs:[paragraphs.join(' ')];
      return parts.flatMap(paragraph=>{
        const lines=[];let line='';
        for(const char of paragraph){
          if(line&&ctx.measureText(line+char).width>748){lines.push(line);line='';}
          line+=char;
        }
        return [...lines,line];
      });
    };

    const ink='#294336', muted='#4b5e4c', gold='#a38450', accent=theme?.[2]||'#e3e8d8';
    const lines=wrap(promise||'留給未來的自己');
    const panelHeight=285+Math.max(0,lines.length-1)*58;
    const footer=970+panelHeight;
    canvas.height=footer+268;
    const paper=ctx.createLinearGradient(0,0,w,canvas.height);
    paper.addColorStop(0,'#fff8e8');paper.addColorStop(1,'#ede5d0');
    ctx.fillStyle=paper;ctx.fillRect(0,0,w,canvas.height);
    ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.strokeRect(40,40,w-80,canvas.height-80);

    const x=72, heroWidth=936, heroHeight=410;
    box(x,72,heroWidth,heroHeight,22,'#385848');
    if(garden){
      ctx.save();ctx.clip();
      const crop=garden.width*heroHeight/heroWidth;
      ctx.drawImage(garden,0,(garden.height-crop)*.52,garden.width,crop,x,72,heroWidth,heroHeight);
      const shade=ctx.createLinearGradient(0,242,0,482);
      shade.addColorStop(0,'#142c2000');shade.addColorStop(1,'#142c20ec');
      ctx.fillStyle=shade;ctx.fillRect(x,72,heroWidth,heroHeight);
      ctx.restore();
    }
    write('照護島・植物人照顧故事館',115,435,'600 31px '+sans,'#fff9e9');
    write('我的日常收藏冊',540,607,'700 72px '+serif,ink,'center');
    rule(350,502,653,gold);
    rule(578,730,653,gold);
    ctx.save();ctx.translate(540,653);ctx.rotate(Math.PI/4);ctx.fillStyle=gold;ctx.fillRect(-6,-6,12,12);ctx.restore();

    box(112,714,856,208,24,accent);
    if(object)ctx.drawImage(object,718,724,180,180);
    write('我最珍惜的日常',158,786,'600 30px '+sans,muted);
    write(chapter?.theme||'留白',158,858,'700 58px '+serif,ink);
    box(112,950,856,panelHeight,24,'#fffaf0');
    write('給自己的小小約定',158,1026,'600 30px '+sans,muted);
    rule(158,922,1051,'#cfbc98');
    lines.forEach((line,i)=>write(line,158,1125+i*58,'39px '+serif,ink));

    write('因為理解，所以珍惜。',540,footer+58,'600 35px '+serif,ink,'center');
    write('因為珍惜，所以同行。',540,footer+108,'600 35px '+serif,ink,'center');
    rule(280,800,footer+150,gold);
    write('Walk for Life｜與植同行',540,footer+203,'600 29px '+sans,muted,'center');
    canvas.toBlob(blob=>{if(blob)download(blob,'我的日常收藏紀念卡.png');},'image/png');
  }
  return {render,ending,showActions,resetMotto,journal,journalText,journalCard};
};


