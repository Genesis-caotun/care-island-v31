'use strict';
const CARE_CONTENT = {
  sources: [
    {id:'care',title:'入住創世安養院',url:'https://www.genesis.org.tw/contents/text?id=75',note:'安養服務、入住評估與資源連結'},
    {id:'home',title:'創世到宅服務',url:'https://www.genesis.org.tw/contents/text?id=77',note:'到宅照顧指導、家屬支持與福利轉介'},
    {id:'caotun',title:'草屯院｜移位到位・安全加倍',url:'https://www.genesis.org.tw/contents/lovenews_ct?id=320',note:'2026/07/01 草屯院服務、設備與聯絡資訊'},
    {id:'supplies',title:'草屯院｜創世四十・聚愛布施',url:'https://www.genesis.org.tw/contents/lovenews_ct?id=282',note:'2026/04/20 草屯院日常耗材需求；需求以院方現況為準'},
    {"id":"invoice","title":"我要捐發票","url":"https://www.genesis.org.tw/contents/text?id=14","note":"捐贈碼 919、紙本發票與發票箱認養"},
    {"id":"volunteer","title":"義工服務","url":"https://www.genesis.org.tw/contents/text?id=16","note":"義工參與請與各分會、院聯繫"},
    {id:'genesis',title:'創世植物人服務介紹',url:'https://www.genesis.org.tw/contents/text?id=18',note:'創世服務理念與全台聯絡資訊'}
  ],
  places: [
    {"id":"museum","num":"09","name":"植物人照顧故事館","en":"LIFE STORIES MUSEUM","category":"story","color":"#b46e58","u":-360,"v":-220,"label":[0,60],"headline":"那一天以後","summary":"走進高中生小創的房間，透過兩個時間、兩種視角，重新看見日常。","need":"走近植物人的日常，重新珍惜自己的生活。","work":"第一階段獨立試玩：序章、房間、自由行動故事。","help":"虛構故事與原創暫用插畫。照護觀念待醫護審核。","actions":[{"label":"走進植物人照顧故事館","url":"./story/"}],"sources":[],"keywords":"植物人照顧故事館 小創 故事 遊戲 序章 放學 約定 自由行動","kind":"preview"},
    {id:'care',num:'01',name:'安心安養院',en:'A HOME OF CARE',category:'service',color:'#456d52',u:-55,v:-50,label:[0,76],headline:'讓每一個日常，\n都被好好照顧。',summary:'從翻身、清潔到日常照護，專業與耐心，都在一張床的旁邊。',need:'長期臥床者需要持續的照顧；家屬也需要一個能一起承擔的支持。',work:'創世提供植物人安養服務，由護理人員輪班照顧，並透過社工協助入住評估、照護計畫與資源連結。',help:'支持常年安養與照護耗材，讓照顧能夠持續。有入住需求的家庭，可先與院方聯繫評估。',actions:[{label:'了解安養服務',url:'https://www.genesis.org.tw/contents/text?id=75'},{label:'洽詢草屯院',url:'tel:0492551119'}],sources:['care','caotun'],keywords:'床 植物人 護理 入住 住宿 照護 安養 服務',kind:'verified'},
    {id:'home',num:'02',name:'到宅服務站',en:'CARE, ON THE WAY',category:'service',color:'#4e8073',u:170,v:-210,label:[25,73],headline:'把照顧，\n帶到家的方向。',summary:'有些照顧，在院裡；有些支持，需要走進一個又一個家。',need:'在家照顧長期臥床的家人，可能遇到照顧技巧、資源申請與情緒上的困難。',work:'創世到宅服務包含原床泡澡指導、照顧技巧指導、家屬關懷與福利諮詢轉介。服務免費，需經專業團隊評估；護理項目不包含更換管路。',help:'若家中有植物人、近似植物人狀態者或有明確護理需求的臥床老人，可先聯繫草屯院了解申請。',actions:[{label:'了解到宅服務',url:'https://www.genesis.org.tw/contents/text?id=77'},{label:'電話詢問服務',url:'tel:0492551119'}],sources:['home'],keywords:'到家 到宅 原床泡澡 家人 臥床 申請 免費 服務',kind:'verified'},
    {"id":"family","num":"03","name":"家庭支持屋","en":"A FAMILY, HELD TOGETHER","category":"service","color":"#719274","u":-130,"v":-215,"label":[-7,48],"headline":"被接住的，\n還有一整個家。","summary":"照顧一個人，也陪著一個家庭，找回繼續生活的力量。","need":"長期照顧不只牽動身體，也牽動家計、情緒與家人的生活安排。","work":"家屬關懷與支持是創世到宅服務的一部分。團隊傾聽家屬需要，提供照護及福利相關資訊，協助連結合適的資源。","help":"如果你正獨自承擔，可以撥打 049-255-1119，接通後請轉分機 20 找社工，了解家庭支持與福利資源。也可以把服務資訊分享給正在照顧家人的朋友。","actions":[{"label":"電話找社工｜分機 20","url":"tel:0492551119"},{"label":"閱讀服務說明","url":"https://www.genesis.org.tw/contents/text?id=77"}],"sources":["home","care"],"keywords":"家屬 家庭 社工 情緒 心理 支持 福利 轉介 服務 分機20 分機 20 社工","kind":"verified"},
    {"id":"supply","num":"04","name":"物資補給所","en":"SMALL THINGS, EVERY DAY","category":"support","color":"#bd8860","u":220,"v":65,"label":[26,79],"headline":"微小的消耗，\n是每天的大事。","summary":"尿布、清潔用品與照護耗材，是反覆出現在照顧日常裡的需要。","need":"一份物資可能很小，日復一日的需要卻不會停止；合適的規格與穩定供應，才能真正派上用場。","work":"草屯院官方公開募集植物人日常照護用品，並推動照顧設備更新，支持院民與照護人員的安全。","help":"捐贈前請先聯絡許先生，確認品項、尺寸、保存期限與當期需要，再安排寄送或送達。可撥打 049-255-1119 找許先生，或透過 LINE 聯繫。","actions":[{"label":"電話找許先生｜洽物資需求","url":"tel:0492551119"},{"label":"LINE 聯絡許先生","url":"https://lin.ee/7tYGEBbI"},{"label":"閱讀草屯院官方訊息","url":"https://www.genesis.org.tw/contents/lovenews_ct?id=282"}],"sources":["supplies","caotun"],"keywords":"尿布 奶粉 清潔 物資 用品 耗材 捐物 設備 捐贈 許先生 LINE 聯絡","kind":"verified"},
    {"id":"invoice","num":"05","name":"發票小舖","en":"EVERY LITTLE RECEIPT","category":"support","color":"#c3a25e","u":-245,"v":110,"label":[-20,63],"headline":"順手的一張，\n也是一份同行。","summary":"日常結帳的一個選擇，讓微小的支持，有機會繼續累積。","need":"不是每個人都能捐很多錢，但每個人都可以找到適合自己的參與方式。","work":"創世接受電子與紙本發票捐贈，電子發票捐贈碼為 919。店家也可洽詢發票箱認養，成為社區裡的支持據點。","help":"想在店家、辦公室或其他合適場所設置發票筒，可以透過下方選項申請：撥打 049-255-1119 找許先生，或使用 LINE 聯繫。日常結帳也可以告知店員「發票捐創世，捐贈碼 919」。","actions":[{"label":"申請發票筒｜LINE 聯絡許先生","url":"https://lin.ee/7tYGEBbI"},{"label":"申請發票筒｜電話找許先生","url":"tel:0492551119"},{"label":"複製捐贈碼 919","action":"copy-invoice"},{"label":"看官方捐發票教學","url":"https://www.genesis.org.tw/contents/text?id=14"}],"sources":["invoice"],"keywords":"919 愛心碼 捐贈碼 電子發票 紙本 發票箱 店家 捐款 發票筒 發票桶 申請 許先生 LINE","kind":"verified"},
    {"id":"volunteer","num":"06","name":"志工集合所","en":"TIME, GIVEN WITH CARE","category":"support","color":"#b27661","u":-60,"v":245,"label":[-23,63],"headline":"把一點時間，\n留給需要的人。","summary":"有些支持，是願意多做一件事、多陪一段路的你。","need":"公益工作需要不同的手一起完成。合適的分工，能讓每一份時間發揮價值。","work":"創世開放義工服務，報名與服務安排需洽各分會、院。具體工作內容、時段與參與條件，由院方依當期需要協調。","help":"先想想可投入的時間、專長與頻率，再聯絡許先生討論適合的參與方式。可撥打 049-255-1119 找許先生，或透過 LINE 聯繫，從穩定做得到的一小件事開始。","actions":[{"label":"電話找許先生｜洽志工參與","url":"tel:0492551119"},{"label":"LINE 聯絡許先生","url":"https://lin.ee/7tYGEBbI"},{"label":"了解創世義工服務","url":"https://www.genesis.org.tw/contents/text?id=16"}],"sources":["volunteer"],"keywords":"義工 志工 服務 時間 陪伴 報名 募集 活動 許先生 LINE 聯絡","kind":"verified"},
    {"id":"education","num":"07","name":"生命教育館","en":"UNDERSTANDING COMES FIRST","category":"support","color":"#6c8d9b","u":-295,"v":-100,"label":[-30,51],"headline":"多理解一點，\n就能走近一點。","summary":"從認識植物人與照顧者的日常，練習尊重、理解與同行。","need":"不了解，容易讓人停在遠處；一段適合年齡與情境的分享，可以成為認識照顧的起點。","work":"此場景是生命教育的合作構想：以創世公開服務資訊為基礎，規劃故事閱讀、照顧認識與日常行動討論。","help":"學校、社團或企業若有分享與教育需求，可撥打 049-255-1119 找許先生，或透過 LINE 討論內容與可行安排。實際形式、時程與是否承接，需由院方確認。","actions":[{"label":"電話找許先生｜洽生命教育","url":"tel:0492551119"},{"label":"LINE 聯絡許先生","url":"https://lin.ee/7tYGEBbI"},{"label":"先認識創世的服務","url":"https://www.genesis.org.tw/contents/text?id=18"}],"sources":["genesis"],"keywords":"校園 學校 教育 生命 故事 展覽 倡議 參訪 交通安全 許先生 LINE 聯絡","kind":"proposal"},
    {"id":"corporate","num":"08","name":"企業共好園","en":"GROWING GOOD, TOGETHER","category":"support","color":"#70977a","u":205,"v":300,"label":[12,59],"headline":"讓一次支持，\n長成長久的陪伴。","summary":"把企業與店家的資源，連到一個真實而持續的照顧需要。","need":"長期照顧需要長期支持。能配合實際需求的資源，才能形成穩定的力量。","work":"此場景是合作提案入口：企業可洽談合適的物資支持、公益響應或志工安排；店家可依創世官方方式洽詢發票箱認養。","help":"整理希望投入的資源、期間與聯繫窗口，再與許先生洽談可行方案。可撥打 049-255-1119 找許先生，或透過 LINE 聯繫。合作內容與對外露出方式，需另行確認。","actions":[{"label":"電話找許先生｜洽公益合作","url":"tel:0492551119"},{"label":"LINE 聯絡許先生","url":"https://lin.ee/7tYGEBbI"},{"label":"了解發票箱認養","url":"https://www.genesis.org.tw/contents/text?id=14"}],"sources":["invoice","caotun"],"keywords":"企業 公司 團體 商店 店家 CSR ESG 合作 贊助 認養 許先生 LINE 聯絡","kind":"proposal"}
  ],
  links:[
    ['care','family','照顧院民，也陪伴家屬'],
    ['care','supply','日常用品，支持床邊照顧'],
    ['home','family','把照顧知識與支持帶進家中'],
    ['home','supply','合適的物資，支持到宅關懷'],
    ['invoice','care','涓滴支持，匯入常年服務'],
    ['volunteer','invoice','一起投入公益參與'],
    ['corporate','supply','把資源連到實際需要'],
    ['corporate','volunteer','一起討論合適的參與方式'],
    ['education','family','從理解，看見家庭處境'],
    ['education','volunteer','讓理解成為行動的起點']
  ],
  times:{
    dawn:{name:'晨光',title:'新的一天，從細心照料開始。',sub:'晨間清潔與日常準備，讓照顧接續下去。',nodes:['care','supply']},
    day:{name:'日常',title:'日常裡，有持續不斷的照顧。',sub:'物資、專業與陪伴，在這裡相遇。',nodes:['home','supply','volunteer']},
    sunset:{name:'晚霞',title:'陪伴，讓回家的路多一份依靠。',sub:'家屬的需要，也在照顧的視野裡。',nodes:['family','home']},
    night:{name:'守夜',title:'夜深了，照顧仍然亮著燈。',sub:'一天將盡，床邊的守護持續著。',nodes:['care','family']}
  }
};
