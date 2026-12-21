'use strict';
(function(root){
  const CONFIG={version:3,moduleKey:'care-island-story-v2',title:'那一天以後',platform:'植物人照顧故事館',museum:'植物人照顧故事館',exhibitionTitle:'一張床旁的距離',exhibitionNameStatus:'已定案',videoURL:null,captionURL:null,knowledgeVersion:'S01-S02-review-2026-12-18',knowledgeApproved:false,stage:'V2 獨立審查試玩',finaleAvailable:false,serviceURL:'https://www.genesis.org.tw/contents/text?id=18',lineURL:'https://lin.ee/7tYGEBbI',phone:'tel:0492551119',motto:'因為理解，所以珍惜。因為珍惜，所以同行。'};
  const chapters=[
    {id:'S01',title:'放學後的約定',theme:'自由行動',object:'球鞋',asset:'shoes',available:true,x:33.5,y:86.5,description:'那雙總是沾滿灰塵的鞋，記得放學以後的路。'},
    {id:'S02',title:'今天吃什麼？',theme:'品嘗美食',object:'便當盒',asset:'lunch',available:false,x:58.2,y:45.7,description:'一起吃飯的日子，也藏著平凡的幸福。'},
    {id:'S03',title:'未讀的訊息',theme:'與人交流',object:'手機',asset:'phone',available:false,x:25.5,y:61.2,description:'有些話，想留到下一次見面再說。'},
    {id:'S04',title:'又在等我吃飯',theme:'擁抱家人',object:'全家福',asset:'photo',available:false,x:17.3,y:36.5,description:'那句「出來吃飯了」，一直都在家裡。'},
    {id:'S05',title:'畢業以後',theme:'探索世界',object:'旅行筆記',asset:'notebook',available:false,x:77.7,y:29.1,description:'筆記裡的遠方，還有好多以後想做的事。'}
  ];
  const equipment=[
    {id:'wheelchair',name:'高背輪椅',description:'小創坐著時，背部也需要支撐。高背輪椅的椅背能承托軀幹，搭配合適的頭靠，還能支撐頭頸。照護團隊會依他的坐姿和身體狀況，評估哪一種輪椅適合他。',x:82,y:66},
    {id:'cushion',name:'擺位輔具',description:'躺久了，身體有些地方會一直受壓。擺位枕或軟墊能托住背部、手腳等需要支撐的地方，幫忙分散壓力。照護團隊也會留意小創的皮膚狀況與舒適度。',x:74,y:29},
    {id:'bed',name:'電動病床',description:'爸爸來探望時，小創有時躺著休息，有時靠坐在床上。電動病床能調整背部和腿部床板的角度，讓照護團隊依小創當天的狀況，安排合適的休息姿勢。',x:34,y:67},
    {id:'ramp',name:'無障礙通道',description:'離開床邊後，輪椅要過門、轉彎，到了還得有地方停。平整的地面、足夠的通行和迴轉空間，以及高低差處的坡道，讓兩個人能一起走完這段路。',x:52,y:86}
  ];
  const ACTIVITY={ball:'打球',drink:'買飲料',walk:'走路回家'};
  const line=(speaker,text)=>({speaker,text});
  const scenes={
    P00:{bg:'museum',place:'植物人照顧故事館',time:'故事的入口',view:'邀請',lines:[line('旁白','接下來，想邀請你認識一個人。'),line('旁白','他叫小創。一個和你、和曾經的我們，都很相似的高中生。')],next:'P01'},
    P01:{bg:'bedroom',place:'小創的房間',time:'06:45',view:'小創的日常',cue:'alarm',lines:[line('媽媽','小創！起床了！再不起來就要遲到了！'),line('小創','又是星期一。昨天的作業還沒寫完，今天又有數學小考。')],choices:[{id:'5min',label:'再睡五分鐘',set:['wake','5min'],next:'P01b'},{id:'up',label:'好啦！我起來了！',set:['wake','up'],next:'P01b'}]},
    P01b:{bg:'bedroom',place:'小創的房間',time:'06:45',view:'小創的日常',lines:c=>[line('媽媽',c.wake==='5min'?'你昨天也是這樣說的！':'快點喔，早餐放在桌上了。')],next:'P02'},
    P02:{bg:'phone',place:'手機',time:'06:55',view:'小創的日常',cue:'message',lines:[line('朋友','欸，今天考試你有讀嗎？'),line('旁白','看來沒讀書的人不只你一個。')],next:'P03'},
    P03:{bg:'breakfast',place:'家裡的餐桌',time:'07:10',view:'小創的日常',lines:[line('媽媽','早餐記得吃，不要又放著。')],choices:[{id:'table',label:'坐下吃完',set:['breakfast','table'],next:'P03b'},{id:'take',label:'拿著早餐出門',set:['breakfast','take'],next:'P03b'}]},
    P03b:{bg:'breakfast',place:'家裡的餐桌',time:'07:10',view:'小創的日常',lines:c=>[line('旁白',c.breakfast==='table'?'吃完早餐，你背起書包。':'你拎著早餐，背起書包。')],next:'P04'},
    P04:{bg:'street',place:'熟悉的街道',time:'07:25',view:'小創的日常',lines:[line('媽媽','路上小心！'),line('小創','知道啦！'),line('旁白','街上有人上班，有人上學。今天，大概也和昨天差不多吧。')],next:'P05'},
    P05:{bg:'bedroom',place:'小創的房間',time:'那一天以前',view:'序章・又是星期一',lines:[line('旁白','有些事迫不及待，有些事總想留到明天。'),line('旁白','接下來，讓我們一起看看他的五段日常。')],next:'HUB'},
    'S01-01':{bg:'classroom',place:'放學後的教室',time:'16:10',view:'小創的日常',cue:'bell',lines:[line('朋友','欸，小創，等一下要去哪？今天難得不用留校耶！')],choices:[{id:'ball',label:'和朋友去打球',description:'今天一定要贏你。',set:['activity','ball'],next:'S01-02'},{id:'drink',label:'先去買杯飲料',description:'邊走邊聊今天的考試。',set:['activity','drink'],next:'S01-02'},{id:'walk',label:'慢慢走路回家',description:'今天，想走熟悉的路。',set:['activity','walk'],next:'S01-02'}]},
    'S01-02':{bg:c=>({ball:'court',drink:'drink',walk:'street'})[c.activity]||'street',place:c=>({ball:'學校的球場',drink:'街角的飲料店',walk:'回家的街道'})[c.activity]||'回家的路',time:'放學以後',view:'小創的日常',lines:c=>c.activity==='ball'?[line('小創','走啊！今天一定要贏你！'),line('朋友','你上次也是這樣說。最後一球，誰輸誰撿球喔。'),line('旁白','鞋底擦過地面。你伸長手，球碰了一下籃框，又彈了出來。'),line('小創','再一球。真的，最後一球。'),line('旁白','你和朋友在球場跑來跑去，直到夕陽把影子拉得好長。')]:c.activity==='drink'?[line('小創','先去買飲料啦，我快渴死了。'),line('朋友','你剛剛最後一題，有寫出來嗎？'),line('小創','先不要講考試。今天少冰就好。'),line('旁白','找零落在掌心。你把吸管紙揉成小小一團，收進口袋。'),line('旁白','你們把考試留在身後，聊著明天午休的事，沿著熟悉的路往家走。') ]:[line('小創','今天有點累，我想慢慢走回家。'),line('朋友','好啊，那明天見。作業記得寫。'),line('小創','你也是啦。'),line('旁白','你在熟悉的路口停了一下。書包的背帶滑下來，又被你拉回肩上。'),line('旁白','你沿著熟悉的街道，慢慢走回家。')],next:'S01-03'},
    'S01-03':{bg:'home',place:'家門口',time:'回到家',view:'小創的日常',lines:[line('旁白','門一開，你用腳跟踩住鞋緣。左腳的鞋落在門邊，右腳的，滑到鞋櫃下面。'),line('爸爸','鞋子不要每次都亂丟啦。'),line('小創','等一下啦，我晚點再收。'),line('爸爸','先洗手。飯快好了。'),line('旁白','你應了一聲，襪子踩過涼涼的地板。那雙鞋，一前一後地留在門口。')],next:'S01-04'},
    'S01-04':{bg:'shoes',place:'那雙球鞋',time:'後來',view:'兩個時間之間',transition:true,lines:[line('旁白','鞋櫃下面，還留著一道淡淡的鞋印。'),line('旁白','後來，有很長一段時間，那雙鞋，安靜地留在了原地。')],next:'S01-05'},
    'S01-05':{bg:'home',place:'家門口',time:'一段時間以後',view:'爸爸的視角',lines:c=>[line('旁白','爸爸蹲下來，把鞋櫃下面的那隻球鞋，慢慢拿了出來。'),line('爸爸','又踢到這裡。'),line('旁白','他用布擦過鞋面。鞋帶一長一短，他解開，再重新穿好。'),line('爸爸',({ball:'以前常常沾滿球場的灰塵，洗完沒幾天又髒了。',drink:'以前叫他早點回家，他總會順路去買杯飲料。',walk:'他有時候就沿著街道慢慢走回來。'})[c.activity]||'這雙鞋，先整理好。'),line('爸爸','這雙先留著吧。'),line('旁白','他把兩隻鞋並在一起，鞋尖朝著門。手停了一下，才站起來。')],next:'S01-06'},
    'S01-06':{bg:'care',place:'小創的床旁',time:'一個天氣很好的日子',view:'爸爸的視角',lines:[line('爸爸','今天的天氣很好，想陪他出去看看。'),line('旁白','想陪他出去走走。先選個地方吧。')],interaction:'equipment',next:'S01-07'},
    'S01-07':{bg:'garden',place:'一起停留的地方',time:'一會兒，就好',view:'爸爸的視角',lines:(c,i)=>[line('爸爸',({garden:'這裡有樹蔭，坐一會兒吧。',window:'窗邊也有風。你看，葉子動了。',door:'就在門邊停一下。今天的光，曬得到這裡。'})[i.purpose]||'這裡有樹蔭，坐一會兒吧。'),line('爸爸','以前總叫你早點回家。今天，我們慢慢來。'),line('旁白','遠處有人走過，鞋底在地面上輕輕響了幾聲。'),line('旁白','爸爸沒有急著等一句回答，只是把椅子挪近了一點。')],next:'S01-08'},
    'S01-08':{bg:'garden',place:'留給自己的一句話',time:'回到自己的日常',view:'你的視角',lines:[line('旁白','有沒有一個地方，是你想親自去走走的？')],interaction:'reflection'}
  };
  const destinations=[
    {id:'garden',name:'庭院的樹蔭',detail:'一起看看下午的葉影。',support:{wheelchair:'想到樹蔭下坐一會兒，先和專業人員確認合適的移動與支持。',cushion:'陪伴的時間裡，舒適的姿勢也需要被留意。',bed:'出發與回來休息，都有照護團隊一起安排。',ramp:'通往樹蔭的路，需要足夠且順暢的通行空間。'}},
    {id:'window',name:'走廊的窗邊',detail:'今天，就看看窗外。',support:{wheelchair:'窗邊不遠，移動也需要依個人狀況評估。',cushion:'停留時的舒適與支持，由專業人員協助確認。',bed:'日常作息與休息，同樣是這段陪伴的一部分。',ramp:'走廊轉彎與窗邊停留，需要適合的空間。'}},
    {id:'door',name:'門邊的陽光',detail:'短短一段路，也可以。',support:{wheelchair:'即使只到門邊，也先和團隊確認適合的安排。',cushion:'坐著感受陽光的時候，也留意個別的舒適需求。',bed:'今天的體力與休息安排，交由專業人員評估。',ramp:'門口的動線與通行空間，讓陪伴更順暢。'}}
  ];
  const stories=Object.fromEntries(chapters.map(c=>[c.id,{id:c.id,start:c.id+'-01',scenes:Object.keys(scenes).filter(k=>k.startsWith(c.id+'-')),choices:{},requirements:{},components:{}}]));
  Object.assign(stories.S01,{choices:{activity:['ball','drink','walk']},requiredChoices:['activity'],requirements:{equipment:equipment.map(e=>e.id)},gates:[{scene:'S01-06',after:['S01-07','S01-08'],items:equipment.map(e=>e.id)}]});
  const roomLights=[{name:'清晨・故事才正要開始',tint:'#71829b',opacity:.22},{name:'晨光・多了一段日常',tint:'#f5cd87',opacity:.12},{name:'上午・光落在書桌',tint:'#ffdc9b',opacity:.15},{name:'午後・房間漸漸明亮',tint:'#ffc673',opacity:.18},{name:'夕照・留下溫暖的輪廓',tint:'#d78a56',opacity:.23},{name:'暮光・五段日常都在這裡',tint:'#857999',opacity:.25}];
  // Replace src and expressions after matching the approved film. Null renders a neutral typographic stand-in.
  const characters={小創:{id:'xiaochuang',status:'temporary',src:null,expressions:{neutral:null,casual:null,thinking:null}},爸爸:{id:'father',status:'temporary',src:null,expressions:{neutral:null,quiet:null,reflective:null}}};
  for(const [id,n] of Object.entries(scenes)){n.perspective=id.startsWith('S01-')&&Number(id.slice(-2))>=5?'father':'xiaochuang';if(id==='S01-04')n.perspective='between';n.expression=n.perspective==='father'?'quiet':'casual';}
  const data={CONFIG,chapters,equipment,ACTIVITY,scenes,stories,destinations,roomLights,characters};
  if(typeof module==='object'&&module.exports)module.exports=data;else root.CareStoryData=data;
})(typeof window!=='undefined'?window:globalThis);

