'use strict';
(function(root){
  const base = typeof module === 'object' && module.exports ? require('./data.js') : root.CareStoryData;
  const exhibition = typeof module === 'object' && module.exports ? require('./exhibit-data.js') : root.CareExhibitData;
  const CONFIG = {...base.CONFIG,version:4,stage:'V3.1 策展試玩',finaleAvailable:true,
    walkURL:exhibition.campaign.url,videoURL:exhibition.video.watch,
    exhibitionTitle:exhibition.title,exhibitPhoto:exhibition.media+'09-exterior-entrance.webp',
    exhibitPhotoAlt:'植物人照顧故事展入口實景',exhibition:exhibition.exhibition};
  const colors = {旁白:'#3f4342',小創:'#294f78',媽媽:'#784968',爸爸:'#40574c',好朋友:'#824622',護理師:'#1e625f',同學:'#593969',老師:'#65432e',玩家:'#354b65'};
  const role = name => ['朋友','阿哲'].includes(name) ? '好朋友' : name;
  const scenes = {...base.scenes};
  const stories = {...base.stories};
  const notes = [
    ['一段想走的路','走一段想走的路。'],['一頓想吃的飯','好好享受每一頓飯。'],
    ['一句想說的話','想說的話，不必總是留到明天。'],['一個想陪伴的人','留一些時間，給在乎的人。'],
    ['一件想完成的事','別忘了那些自己想完成的事。']
  ];
  const roomLights=base.roomLights.map((light,i)=>({...light,name:['清晨・故事剛要開始','晨光・多了一段日常','上午・光落在書桌','午後・房間漸漸明亮','黃昏・留一點暖光','夜晚・門縫透出光'][i]}));
  const endings={
    S01:{title:'把想走的路，留給今天。',text:'爸爸把那雙球鞋並好。下次走在一條熟悉的路上，不妨慢一點，看看平常匆匆走過的地方。'},
    S02:{title:'好好吃一頓飯。',text:'媽媽還記得小創愛吃什麼。如今吃飯的方式變了，照護團隊依然用心照顧他每一餐的營養與舒適。'},
    S03:{title:'下次再見。',text:'阿哲在床旁拉了把椅子。聊幾句近況，或安靜地坐一會兒，都可以是陪伴。'},
    S04:{title:'也為照顧的人留一點時間。',text:'媽媽記得一起吃飯的日子。現在，她還想留點時間去看小創。有人一起分擔，她也能好好休息。'},
    S05:{title:'把世界帶來分享。',text:'同學翻開小創的旅行筆記，也聊起自己後來看見的世界。下次見面，還可以帶來一件想分享的小事。'}
  };
  const chapters = base.chapters.map((chapter,i)=>({...chapter,available:true,note:notes[i][0],keepsake:notes[i][1],ending:endings[chapter.id]}));
  const line = (speaker,text)=>({speaker,text});
  const narration = text=>line('旁白',text);
  const choices = (key, options, next)=>Object.entries(options).map(([id,label])=>({id,label,set:[key,id],next}));
  const black = (text,next)=>({black:text,lines:[narration(text)],next,label:'換一個視角'});
  function add(id,number,bg,place,text,next,extra={}){
    const sceneId = id+'-'+number;
    scenes[sceneId] = {bg,place,lines:typeof text === 'string' ? [narration(text)] : text,
      time:'那一天以前',view:'小創的視角',perspective:'xiaochuang',next:next ? id+'-'+next : undefined,...extra};
  }
  const later = (view,perspective='father')=>({time:'一段時間以後',view,perspective});
  const reflection = (id,num,question)=>add(id,num,'garden','留給自己的一句話',question,null,{interaction:'reflection',...later('你的視角','player')});
  const moduleScene = (id,num,bg,place,text,next,module,extra={})=>add(id,num,bg,place,text,next,{module,...extra});
  const assets = {
    bedroom:'assets/hub-room-v2.webp',phone:'assets/hub-room-v2.webp',museum:'assets/hub-room-v2.webp',
    classroom:'assets/classroom.webp',breakfast:'assets/breakfast.webp',street:'assets/street.webp',court:'assets/court.webp',
    drink:'assets/drink.webp',home:'assets/home.webp',care:'assets/care-room.webp',garden:'assets/garden.webp',
    night:'assets/hub-room-v2.webp',lunchroom:'art/scenes/lunchroom.webp',dinner:'art/scenes/dinner.webp',
    calendar:'art/scenes/calendar.webp',veranda:'art/scenes/veranda.webp',memories:'art/scenes/memories.webp'
  };
  const fallback = {lunchroom:'classroom',dinner:'breakfast',calendar:'breakfast',veranda:'garden',memories:'classroom'};
  scenes['S01-04'] = black('後來，有很長一段時間，\n\n那雙鞋，安靜地留在了原地。','S01-05');
  const originalShoes = base.scenes['S01-05'].lines;
  scenes['S01-05'] = {...scenes['S01-05'],lines:c=>{
    const old = originalShoes(c);
    return [narration('爸爸把鞋子慢慢拿了出來。'),old[2],
      c.activity==='walk' ? line('爸爸','他常常穿著這雙鞋，沿著街道慢慢走回來。') : old[3],old[4],old[5]];
  }};
  const mealGroups = {staple:['主食','rice','noodles'],main:['主菜','chicken','pork'],side:['配菜','greens','corn'],drink:['飲品','soy','milk-tea']};
  const foods = {rice:'白飯',noodles:'炒麵',chicken:'雞腿',pork:'滷肉',greens:'青菜',corn:'玉米',soy:'豆漿','milk-tea':'珍珠奶茶'};
  const care = {
    nutrition:['營養供給','想了解這一天的營養由誰一起規劃。','小創今天需要多少營養？營養師會和照護團隊一起評估，參考他的體重變化、身體狀況和實際攝取量，規劃熱量與蛋白質等需求，再追蹤是否需要調整。'],
    plan:['營養支持方式','無法安全地從口中吃進足夠食物時，還有哪些方式？','當小創無法安全地從口中吃進足夠的食物，醫療團隊會評估其他方式。鼻胃管是其中一種，營養液能經由這條從鼻腔通到胃的軟管送進胃裡。適合哪種方式，因人而異。'],
    oral:['口腔清潔','想知道平日怎麼照顧口腔的舒適。','食物沒有經過嘴巴，為什麼還要刷牙？口腔裡仍有細菌，牙齒上也會累積牙菌斑。照護團隊會留意小創的牙齒、牙齦和口腔黏膜，依他的狀況協助清潔。'],
    comfort:['舒適與尊嚴','想先讓小創知道有人來，並保留他的隱私。','「小創，我來幫你清潔嘴巴囉。」護理師先叫他的名字，說明接下來要做的事，再拉上床簾。即使小創沒有回應，照護時仍會顧及他的隱私，也留給他安靜休息的時間。']
  };
  const nurse = later('護理師的視角');
  add('S02','01','lunchroom','午餐時間',[line('朋友','今天又有青菜。'),line('小創','哪一天沒有？'),line('朋友','我拿青菜跟你換雞腿。'),line('小創','你當我笨喔？'),line('朋友','那如果可以自己選，你今天最想吃什麼？')],'02',{time:'12:10'});
  moduleScene('S02','02','lunchroom','我的午餐','挑四樣想吃的東西，再圈出你最喜歡的那一樣。','02b','meal');
  add('S02','02b','lunchroom','我的午餐',(c,i)=>{
    const m=i.values.meal||{};
    const response=[];
    if(m.drink==='milk-tea') response.push(line('朋友','你每天喝珍奶，錢包不會哭喔？'));
    if(m.main==='chicken') response.push(line('朋友','欸，真的不能分我一口嗎？'),line('小創','想得美。'));
    if(!response.length) response.push(line('朋友',m.staple==='noodles'?'欸，你的炒麵好香。':'欸，明天也吃這個好了。'));
    return [line('小創','這才像一頓午餐嘛！'),...response];
  },'03');
  add('S02','03','lunchroom','平凡的一頓飯',[narration('你把最後一口飯吃完，收起餐盒。'),narration('朋友已經開始討論，放學後還要不要去買點東西吃。'),line('小創','明天再來想明天要吃什麼吧。')],'04',{prop:'lunch'});
  scenes['S02-04']=black('以前，吃飯只需要想著今天要吃什麼。\n\n後來，連一頓飯，也需要另一雙手的協助。','S02-05');
  add('S02','05','care','小創床旁',(c,i)=>[line('媽媽','他以前最喜歡吃'+(foods[i.values.meal?.favorite]||'這樣的午餐')+'了。'),line('護理師','原來小創以前喜歡這個啊。'),line('媽媽','每次問他想吃什麼，都有一大堆想法。'),line('護理師','現在，我們也會依照他的身體狀況，安排適合的營養及口腔照護。'),line('護理師','好好照顧一個人的營養與舒適，也是很重要的日常。')],'06',nurse);
  moduleScene('S02','06','care','另一種用餐日常','看一看這時大家最關心什麼，選出相應的支持。','06b','mealCare',nurse);
  add('S02','06b','care','另一種用餐日常',[line('護理師','吃飯的方式可能改變了，但每個人的營養、舒適與尊嚴，都值得被好好照顧。')],'07',nurse);
  reflection('S02','07','最近，哪一頓飯讓你感到幸福？');

  const replies={yes:'好啊，明天一起去！',later:'再看看啦，作業還沒寫完。',joke:'你先請客，我就去。'};
  const replyEcho={yes:'說好了喔，不准放鳥！',later:'好啦，明天再問你。',joke:'最好是啦哈哈哈。'};
  const visitEcho={yes:'那間冰店我後來有去喔，真的還不錯。',later:'那天的作業，我後來也沒寫完啦。',joke:'你以前真的很愛叫我請客耶。'};
  const friend=later('好朋友的視角');
  const chat={time:'21:36',chat:true};
  add('S03','01','night','阿哲的聊天室',[line('阿哲','欸，明天放學去吃冰？'),line('阿哲','最近新開那間，聽說很好吃。')],null,{...chat,choices:choices('reply',replies,'S03-01b')});
  add('S03','01b','night','阿哲的聊天室',c=>[line('小創',replies[c.reply]||''),line('阿哲',replyEcho[c.reply]||'')],'02',chat);
  add('S03','02','night','媽媽的訊息',[line('媽媽','記得早點洗澡。'),line('媽媽','不要又滑手機滑太晚。'),line('小創','知道啦。'),narration('群組還在不停跳出新的訊息。'),narration('你把手機放到一旁，準備明天再慢慢看。')],'03',{...chat,cue:'message'});
  scenes['S03-03']=black('有些話，原本只是想留到下一次見面再說。\n\n後來，說話與等待回應的方式，都變得不一樣了。','S03-03b');
  add('S03','03b','night','阿哲重看以前的訊息',[line('阿哲','欸，我今天要去看你喔。')],'04',{...friend,time:'探視之前',chat:true,chatArchive:true});
  add('S03','04','care','阿哲來探視',c=>[line('阿哲','欸，小創，我來了。'),line('阿哲','班上最近發生超多事情，我慢慢跟你講。'),line('阿哲',visitEcho[c.reply]||'我還留著我們以前的聊天。'),line('阿哲','導師還是很愛突然點人回答問題。'),line('阿哲','下次有什麼好笑的事情，我再來跟你講。')],'05',friend);
  const shareModes={school:'分享學校最近發生的趣事',say:'說一句想對小創說的話',quiet:'安靜坐在旁邊陪伴一會兒'};
  add('S03','05','care','今天，想分享什麼？','阿哲把手機調成靜音，拉了把椅子坐下。',null,{...friend,choices:choices('visit',shareModes,'S03-05b')});
  moduleScene('S03','05b','care','一起坐一會兒',(c)=>c.visit==='school'?[line('阿哲','今天導師問誰擦黑板，大家都看向窗外。只有班長沒抬頭，結果他第一個被叫到。')]:[narration(c.visit==='quiet'?'阿哲讓椅子靠近一點。遠處有人走過，窗簾輕輕動了一下。':'阿哲想了一下，可以說點什麼。')],'05c','visit',friend);
  add('S03','05c','care','探視的下午',(c,i)=>[...(c.visit==='say'?[line('阿哲',i.values.visit?.text||'今天想坐在這裡陪你一下。')]:[]),narration('阿哲沒有催促回應。離開前，他跟小創說了一聲，下次再見。'),narration('說話、分享一件小事，或只是坐在一起，都可以是關係延續的方式。')],'06',friend);
  reflection('S03','06','有沒有一句話，你一直想對某個人說？');

  const dinners={now:'好啦，我現在過去。',finish:'打完這場就去。',first:'你們先吃，不用等我。'};
  const table={
    now:['你走出房間，在餐桌旁坐下。','今天學校怎麼樣？','就那樣啊。'],
    finish:['遊戲結束後，你走到餐桌。','飯還熱著，快來吃吧。','好啦。'],
    first:['家人先吃，你稍後走出房間。','你的飯菜留著，在桌上。','喔，謝啦。']
  };
  const mother=later('媽媽的視角');
  add('S04','01','night','家裡的晚飯',[line('媽媽','小創，出來吃飯了。'),line('小創','等一下啦，我這場快打完了。'),line('媽媽','你每次都說等一下。')],null,{time:'18:42',choices:choices('dinner',dinners,'S04-02')});
  add('S04','02','dinner','家裡的餐桌',c=>{
    const t=table[c.dinner]||table.now;
    return [narration(t[0]),line('媽媽',t[1]),line('小創',t[2]),line('媽媽','下次有空，我們再拍一張全家福。'),line('小創','好啦，下次再拍。')];
  },'03',{prop:'photo'});
  scenes['S04-03']=black('家裡的時鐘，仍然每天走著。\n\n只是後來，一家人的生活，有了不一樣的安排。','S04-04');
  add('S04','04','calendar','桌曆與記事本',c=>[line('媽媽','一天還是只有二十四個小時。'),line('媽媽','工作要做，家裡的事情要處理，也想留一點時間去看看小創。'),line('媽媽',({now:'他以前難得一叫就出來吃飯，我還以為今天太陽從西邊出來了。',finish:'以前每次叫他吃飯，都要等他打完那一場。',first:'有時候他叫我們先吃，我就把他的飯菜留在桌上。'})[c.dinner]||'我還記得我們一起吃飯的日子。'),line('媽媽','有時候也想好好休息一下。'),line('媽媽','但事情好像總是做不完。')],'05',mother);
  moduleScene('S04','05','calendar','一天仍然只有24小時','試著替這個家庭留出工作、照顧與休息的時間。','05b','clock',mother);
  add('S04','05b','calendar','留一點時間',[narration('照顧家人的人，也需要被照顧。'),narration('照顧不應該是一個家庭獨自承擔的責任。'),narration('除了家人分工，也可以了解創世基金會的安養和到宅服務，依家庭情形詢問有哪些支持。')],'06',{...mother,service:true});
  reflection('S04','06','今天，你最想留一點時間陪伴誰？');

  const dreams={sunrise:'去海邊看日出',island:'和朋友環島旅行',mountain:'爬一次高山',abroad:'出國旅行',skill:'學會一項新技能',concert:'看一場喜歡的演唱會',work:'找到自己喜歡的工作',family:'帶家人出去玩'};
  const dreamEcho={sunrise:'有人拍下海邊第一道光，我把它留了一份。',island:'有人把那條沿海路線畫了出來，還圈了我們說過的休息站。',mountain:'同學帶回山上的一張雲海速寫。',abroad:'有人寄了一張沒有蓋章的明信片，背面寫著好吃的東西。',skill:'我把第一次做壞的杯子也留著。原來練習就是這樣，一點一點來。',concert:'同學保留了一張演出節目單，想起我們常聽的那首歌。',work:'我去看了學長做的工作，他讓我摸了摸那些每天用的工具。',family:'上星期家人出門，拍了一張大家都笑得很開的照片。'};
  const peer=later('同學的視角');
  add('S05','01','classroom','老師給的題目',[line('老師','今天不考試，想請大家寫下畢業以後想做的三件事情。'),line('同學','老師，賺大錢算不算？'),line('老師','算啊，只要是你真正想做的事情。'),line('小創','三個而已喔？')],'02');
  moduleScene('S05','02','classroom','未來的夢想清單','選三件事，照你想記下來的順序寫進筆記。','03','dreams');
  add('S05','03','classroom','我們說好了',[line('同學','你寫這個也太貪心了吧。'),line('小創','寫夢想本來就不用客氣啊。'),line('同學','那以後有機會，真的要一起去喔。'),line('小創','好啊，說好了。'),narration('你把筆記本闔起來。'),narration('未來，好像還有很多時間。')],'04',{prop:'notebook'});
  scenes['S05-04']=black('筆記本裡，還留著那些對未來的想像。\n\n後來，有些約定，需要用不同的方式繼續。','S05-05');
  add('S05','05','memories','畢業前後', (c,i)=>[narration('同學翻開以前寫下的夢想筆記。'),line('同學','小創，你以前寫過，想要'+(i.values.dreams||[]).map(x=>dreams[x]).join('、')+'。'),line('同學','那時候還說，以後有機會一定要一起去。'),line('同學','最近我們去了一些地方，也經歷了一些新的事情。'),...(i.values.dreams||[]).map(x=>line('同學',dreamEcho[x])),line('同學','想把這些帶來跟你分享。')],'06',{...peer,dreamRecall:true});
  const shares={
    landscape:['一張風景照片','同學翻出一張風景的記錄，說起那天光線的樣子。'],
    group:['一張朋友的合照','同學指著合照的位置，想起拍完才發現有人站到了鏡頭外。'],
    sound:['一段旅行中的聲音','同學提起旅途裡聽到的風與遠處的鈴，在相處的空間裡留一點安靜。'],
    future:['一句關於未來的話','同學攤開筆記本，把想對未來說的話記在空白頁。']
  };
  const access={
    path:{
      title:'擔任義工',image:'share/group',
      text:'從自己能穩定投入的時間和專長開始。想協助院方活動或其他服務，可以先聯絡草屯院，由院方依當期需要安排合適的工作與時段。',
      resources:[['https://www.genesis.org.tw/contents/text?id=16','認識創世義工服務']]
    },
    join:{
      title:'社區融合',image:'dream/family',
      text:'學校、社團或社區可以和草屯院討論生命教育、參訪或交流活動。從認識植物人的照顧日常開始，一起想想如何在社區活動中為不同照護需求的人保留參與的空間。',
      resources:[['https://www.genesis.org.tw/contents/text?id=107','認識創世的教育行動']]
    },
    share:{
      title:'捐贈發票物資',image:'support/plan',
      text:'結帳時可用愛心碼 919 捐電子發票，也可以捐紙本發票或申請設置發票筒。若想捐尿布、清潔用品等物資，請先跟草屯院確認目前需要的品項、規格和保存期限。',
      resources:[['https://www.genesis.org.tw/contents/text?id=14','了解發票捐贈'],['https://www.genesis.org.tw/contents/lovenews_ct?id=282','查看草屯院物資募集資訊']]
    },
    dignity:{
      title:'企業共好',image:'share/future',
      text:'企業與店家可和草屯院洽談物資支持、公益響應、員工義工或認養發票筒。可以先整理想投入的資源、期間及聯絡窗口，再一起討論可行的合作方式。',
      resources:[['https://www.genesis.org.tw/contents/text?id=114','認識創世的合作夥伴']]
    }
  };
  moduleScene('S05','06','care','把世界帶來分享','同學把帶來的東西放在桌上。你想先分享哪一件？','06b','share',peer);
  moduleScene('S05','06b','veranda','一起參與的可能','從這段陪伴出發，看看自己也能怎麼參與。','06c','access',peer);
  add('S05','06c','veranda','同一個世界','生命有不同的樣貌，但每一個人，都值得被尊重與陪伴。','07',peer);
  reflection('S05','07','有沒有一件事情，你一直想做，卻總是告訴自己以後再說？');
  for(const c of chapters.slice(1)){
    stories[c.id]={start:c.id+'-01',scenes:Object.keys(scenes).filter(k=>k.startsWith(c.id+'-')),choices:{},requirements:{}};
  }
  stories.S03.choices={reply:Object.keys(replies),visit:Object.keys(shareModes)};
  stories.S04.choices={dinner:Object.keys(dinners)};
  returnData();
  function returnData(){
    const data={...base,CONFIG,chapters,scenes,stories,roomLights,colors,role,assets,fallback,mealGroups,foods,care,replies,dinners,dreams,shares,access};
    if(typeof module==='object'&&module.exports)module.exports=data;else root.CareStoryData=data;
  }
})(typeof window==='undefined'?globalThis:window);
