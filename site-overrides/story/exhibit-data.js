'use strict';
(function(root){
  const theme='一張床旁的距離';
  const data={
    ballotURL:'https://caotun-care-votes.timandkenspecial.chatgpt.site/vote',
    theme,
    title:theme+'｜植物人照顧故事展',
    bedside:'一張床旁的視野',
    media:'./exhibit-media/',
    video:{id:'Uti3luNScyY',watch:'https://youtu.be/Uti3luNScyY',embed:'https://www.youtube-nocookie.com/embed/Uti3luNScyY',captions:null},
    exhibition:{start:'2026-12-01',end:'2026-12-28',hours:'10:00–16:00',venue:'國立中興大學在地關懷與創生基地',address:'南投市光明一路35號',mode:'auto'},
    campaign:{name:'Walk for Life｜與植同行',url:'https://genesis-caotun.github.io/walk-for-life/',donateURL:'https://www.genesis.org.tw/contents/project_ct?branch=111&p_id=6718'},
    shortClosing:[
      '今天，透過'+theme+'，我們走近了植物人與照顧者的日常。',
      '也許，生活中那些習以為常的事情，都值得我們再多珍惜一些。',
      '珍惜自己的每一天，也陪伴他們的每一天。'
    ],
    motto:['因為理解，所以珍惜。','因為珍惜，所以同行。','走近植物人的日常，重新珍惜自己的生活。'],
    themes:[
      ['S01','自由行動','#d6e9cb','找一天出去散步。','走一趟一直想去的地方。'],
      ['S02','品嘗美食','#f5e8ab','和重要的人一起吃頓飯。','為自己準備喜歡的食物。'],
      ['S03','與人交流','#d0e8f3','聯絡一位很久沒見的朋友。','留時間聽一個人說話。'],
      ['S04','擁抱家人','#f6ddc3','留一點時間陪伴家人。','向在乎的人表達感謝。'],
      ['S05','探索世界','#e7ddf1','開始一項想學的事。','完成一件一直想做的事。']
    ],
    // 委託方於 V3.1 指令提供答案。保留原文供私人策展預覽，正式公開前逐題核定。
    knowledgeApproved:false,
    knowledge:[
      ['植物人等於腦死嗎？','不等於。腦死為包含生命中樞「腦幹」在內的腦部功能完全停止，無法自主呼吸，於醫學上等同死亡。植物人仍然活著，可能保有自主呼吸及睡眠週期。創世尊重每一個生命，提供持續且專業的照顧。'],
      ['植物人會睜開眼睛嗎？','會，植物人會睡也會醒，但不代表已恢復意識對外界有感知。即使無法得到回應，創世照護人員仍會在照顧過程中與院民互動。'],
      ['只有車禍才會造成植物人嗎？','不是。中風、腦部缺氧、疾病等也可能造成植物人狀態。創世持續推動交通安全及生命教育，盼能減少憾事發生。'],
      ['植物人可以自己吃飯嗎？','絕大多數須透過管灌(如鼻胃管)灌食，極少部分吞嚥功能尚存者，可於協助下由口進食半流質飲食。創世照護人員細心準備每一餐，維持院民的營養與健康。'],
      ['為什麼需要定時翻身？','長時間維持相同姿勢容易造成壓傷。創世照護人員日夜依照院民需求協助翻身、擺位及皮膚觀察。'],
      ['植物人也需要刷牙嗎？','需要。即使沒有經由口腔進食，仍須維持口腔清潔。創世重視每位院民的健康、舒適與生活尊嚴。'],
      ['植物人可以洗澡嗎？','可以。創世透過專業洗澡設備協助服務對象至浴室沐浴，也提供到宅原床泡澡服務，讓長期臥床者在家也能享受沐浴的舒適。'],
      ['植物人有機會恢復意識嗎？','有可能，但機率偏低且恢復程度因人而異。無論能否恢復意識，創世始終守護每一位院民的生命與尊嚴。'],
      ['照顧者也需要被照顧嗎？','當然。創世透過植物人安養及免費到宅服務，分擔家庭的照顧壓力，讓照顧者也能有喘息的機會。']
    ],
    careTasks:[
      ['身體清潔','清潔、換洗與觀察舒適度。'],
      ['營養支持','依團隊評估安排適合的營養與水分支持。'],
      ['翻身及擺位','照護團隊依個別需求協助姿勢與留意皮膚。'],
      ['口腔清潔','維持口腔的清潔與舒適。'],
      ['呼吸道照護','由專業人員評估需要的呼吸道支持。'],
      ['活動及陪伴','依個人狀況安排活動及與人相處的時間。'],
      ['休息','保留安靜的休息空間。'],
      ['夜間照護','夜間依照護計畫持續留意需要。']
    ],
    careSchedule:[],
    extendedFilms:[
      {title:'一個家庭，如何面對突如其來的改變？',file:'extended-film-01',url:'https://www.youtube.com/watch?v=QqGYqca79eg',sceneX:34,qr:[69,29,27,40]},
      {title:'無法自行洗澡，如何有尊嚴地沐浴？',file:'extended-film-02',url:'https://www.youtube.com/watch?v=JcBw0sO2zes',sceneX:51,qr:[40,28,26,40]},
      {title:'漫長照顧的路，可以不再孤單嗎？',file:'extended-film-03',url:'https://www.youtube.com/watch?v=3PY2MY0uKGA',sceneX:68,qr:[69,29,27,39]},
      {title:'守護生命尊嚴，看見未來希望。',file:'extended-film-04',url:'https://www.youtube.com/watch?v=482IBGXEe98',sceneX:85,qr:[39,30,21,31]}
    ],
    artworks:[{title:null},{title:null},{title:null}],
    areas:{
      reception:{title:'接待互動區',frames:[
        ['02-reception','接待櫃台實景',[['service','創世服務與捐贈碼919',46,60],['campaign','與植同行',74,34]]],
        ['01-vote-wall','五個生命價值投票箱', [['vote','投下我的一票',40,67]]],
        ['11-entrance-interior','入口內側',[['service','接待及服務資訊',78,78]]]
      ]},
      care:{title:'照護體驗區',frames:[
        ['04-bedside','一張床旁的視野',[['bed','電動床',42,79]]],
        ['03-wheelchair-video','高背輪椅與影片',[]],
        ['05-extended-films','照護設備',[]]
      ]},
      knowledge:{title:'知識探索區',frames:[
        ['08-knowledge','實體知識掛牌',[['cards','翻開九張知識掛牌',53,64]]]
      ]},
      genesis:{title:'創世故事區',frames:[
        ['06-founder-art','創辦人三幅棉棒畫作',[]],
        ['07-history','40週年沿革與拉報',[]],
        ['05-extended-films','四張延伸影片介紹',[]]
      ]}
    }
  };
  function exhibitionMode(date=new Date(),exhibition=data.exhibition){
    if(exhibition.mode!=='auto')return exhibition.mode;
    const parts=new Intl.DateTimeFormat('en',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
    const part=type=>parts.find(x=>x.type===type).value;
    const day=[part('year'),part('month'),part('day')].join('-');
    const closeAt=Date.parse(exhibition.end+'T16:00:00+08:00');
    return (Number.isFinite(closeAt)?date.getTime()>=closeAt:day>exhibition.end)?'archive':day<exhibition.start?'upcoming':'open';
  }
  const api=Object.freeze({...data,exhibitionMode});
  if(typeof module==='object'&&module.exports)module.exports=api;else root.CareExhibitData=api;
})(typeof window==='undefined'?globalThis:window);

