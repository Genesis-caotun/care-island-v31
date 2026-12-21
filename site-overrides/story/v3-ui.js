'use strict';
window.CareV3UI = function({D,engine,h,row,icon,modal,cue,main,download}){
  const button=(label,key,value,pressed=false,disabled=false)=>`<button class="choice" data-module-key="${key}" data-module-value="${h(value)}" aria-pressed="${pressed}" ${disabled?'disabled':''}>${label}</button>`;
  const available=window.CareArt||{};
  const image=(name,alt='',extra='')=>available[name]?`<img loading="lazy" class="v3-illustration" src="./art/${name}.webp" alt="${h(alt)}" ${extra}>`:'';
  const next=(label='繼續')=>`<div class="button-row module-next">${row(label,'next','primary',engine.canAdvance?'':'disabled')}</div>`;
  const label=(name,id,src)=>image(src,'')+`<strong>${h(name)}</strong>`;
  const {clockLabels,stageNames,total}=CareModules;

  function meal(){
    const value=engine.moduleValue(), groups=Object.entries(D.mealGroups);
    return `<div class="meal-board">${image('food/tray','餐盤')}${groups.map(([id,[name]])=>`<div>${value[id]?button(label(D.foods[value[id]],value[id],'food/'+value[id]),'favorite',value[id],value.favorite===value[id]):`<span>${name}</span>`}</div>`).join('')}</div>
      <p class="module-hint">${value.favorite?'最喜歡：'+h(D.foods[value.favorite]):'點餐盤上的食物，圈出最喜歡的一樣。'}</p>
      <div class="meal-groups">${groups.map(([id,[name,...items]])=>`<fieldset><legend>${name}</legend><div class="two-options">${items.map(food=>button(label(D.foods[food],food,'food/'+food),id,food,value[id]===food)).join('')}</div></fieldset>`).join('')}</div>${next('收好我的午餐')}`;
  }
  function mealCare(){
    const explored=engine.moduleValue(), ids=Object.keys(D.care), target=ids[explored.length];
    return `<p class="module-hint">情境配對・照護內容待院內專業核定</p>
      <p role="status">${target?h(D.care[target][1]):'四種支持都看過了。'} <strong>${explored.length} / 4</strong></p>
      <div class="module-grid">${ids.map(id=>button(label(D.care[id][0],id,'support/'+id),'match',id,explored.includes(id))).join('')}</div>${next()}`;
  }
  function visit(){
    const option=engine.record.choices.visit;
    if(option==='quiet')return `<div class="quiet-visit"><span aria-hidden="true"></span><p>在窗邊安靜坐一會兒。</p>${row('播放窗邊的風聲','wind','secondary')}</div>${next('起身前，說聲再見')}`;
    if(option==='school')return `<figure class="share-visual">${image('share/group','校園日常插畫')||image('dream/work','校園日常插畫')}<figcaption>阿哲講完，自己先笑了一聲。</figcaption></figure>${next()}`;
    return `<div class="module-grid">${['今天想坐在這裡陪你一下。','下星期有空，我再來跟你講。'].map(text=>button(h(text),'text',text)).join('')}</div><label for="visit-line">想說的一句話</label>
      <textarea id="visit-line" maxlength="500" rows="2">${h(engine.moduleValue().text)}</textarea>${next('把這句話說出來')}`;
  }
  function clock(){
    const value=engine.moduleValue(), {stage,hours,done,plan}=value, sum=total(hours);
    const shades=['#6a777e','#8b654f','#b08f46','#5b795e','#9a655e'];
    const chart=hours.map((x,i)=>`<span style="width:${x/Math.max(sum,24)*100}%;--strip:${shades[i]}" title="${clockLabels[i]} ${x}小時"></span>`).join('');
    return `<div class="clock-widget"><h3>${stageNames[stage]}</h3><p>${['先看看原本的一天。',`這個家庭一天要留出 ${hours[4]} 小時照顧，大約是一天的三分之一。白天有要做的事，夜裡也可能得起身確認。試著重新安排，或保留目前的缺口。`,'看看家人分工和外部支持各能接手多少，也看看這個人還需要承擔多久。'][stage]}</p>
      <div class="time-strip" role="img" aria-label="${hours.map((x,i)=>clockLabels[i]+x+'小時').join('、')}">${chart}</div>
      <p class="clock-total" role="status">合計 ${sum} 小時 · ${sum===24?'剛好 24 小時':sum<24?'還有 '+(24-sum)+' 小時':'超出 '+(sum-24)+' 小時'}</p>
      <ul class="clock-rows">${hours.map((x,i)=>`<li><span style="--strip:${shades[i]}">${clockLabels[i]}</span><strong>${x} 小時</strong>${stage&&i<4?`<button data-module-key="hour" data-module-index="${i}" data-module-value="-1" aria-label="減少${clockLabels[i]}一小時" ${x<=(i===0?5:1)?'disabled':''}>−</button><button data-module-key="hour" data-module-index="${i}" data-module-value="1" aria-label="增加${clockLabels[i]}一小時" ${x>=24?'disabled':''}>＋</button>`:''}</li>`).join('')}</ul>
      ${stage===2?`<div class="module-tools">${Object.entries(CareModules.support).map(([id,[label,remaining]])=>button(`${label}（承擔 ${remaining} 小時）`,'support',id,plan===id)).join('')}</div>`:''}
      <p class="module-hint">情境採虛構時數。照顧還包含零碎等待、夜裡睡眠中斷與臨時應變，實際安排因家庭而異。</p>
      ${done&&sum!==24?`<p role="status">${sum>24?'有些事一個人安排不完。這 '+(sum-24)+' 小時，可以成為與家人或支持者商量的起點。':'多出來的 '+(24-sum)+' 小時，可以留下休息或陪伴。'}</p>`:''}
      <div class="module-tools">${stage?button('上一階段','back',''):''}${stage?button('套用本階段示例','sample',''):''}${button('以示例完成','skip','')}</div>
      <div class="button-row module-next">${done?row('收好這一天','next'):button(stage===2?'完成分配':'下一階段','stage','',false,sum!==24)}${!done&&stage&&sum!==24?button('帶著目前的結果繼續','understand',''):''}</div></div>`;
  }
  function dreams(){
    const chosen=engine.moduleValue();
    return `<div class="notebook-page"><p role="status">已記下 ${chosen.length} / 3</p><ol>${chosen.map(id=>`<li>${h(D.dreams[id])}</li>`).join('')}</ol>
      <div class="module-grid dream-grid">${Object.entries(D.dreams).map(([id,name])=>button(label(name,id,'dream/'+id),'dream',id,chosen.includes(id),chosen.length===3&&!chosen.includes(id))).join('')}</div></div>${next('把夢想收進筆記')}`;
  }
  function share(){
    const chosen=engine.moduleValue();
    return `<div class="module-grid">${Object.entries(D.shares).map(([id,[name]])=>button(label(name,id,'share/'+id),'share',id,id===chosen)).join('')}</div>
      ${chosen?`<div class="share-visual" role="status">${image('share/'+chosen,'')||image('dream/'+({landscape:'sunrise',group:'family',sound:'island',future:'skill'})[chosen],'')}<p>${h(D.shares[chosen][1])}</p>${chosen==='sound'?row('聽一段風與鈴聲','wind','secondary'):''}</div>`:''}${next('看看有哪些支持')}`;
  }
  function access(){
    const seen=engine.moduleValue();
    const options=Object.entries(D.access);
    return `<div class="module-grid">${options.map(([id,option])=>button(label((seen.includes(id)?'✓ ':'')+option.title,id,option.image),'access',id,seen.includes(id))).join('')}</div>
      <p role="status">已認識 ${seen.length} / ${options.length}　${engine.canAdvance?'可以繼續故事了':'請點開全部四項，再繼續故事。'}</p>${next()}`;
  }
  const renderers={meal,mealCare,visit,clock,dreams,share,access};
  function renderModule(kind){return `<div class="v3-module" data-module="${kind}">${renderers[kind]()}</div>`;}
  function update(buttonElement){
    const {moduleKey:key,moduleValue,moduleIndex}=buttonElement.dataset;
    const kind=engine.scene.module;
    const value=key==='hour'?{index:Number(moduleIndex),delta:Number(moduleValue)}:moduleValue;
    if(kind==='mealCare'){
      if(!engine.updateModule(D.care[value]&&value,value)){
        if(engine.moduleValue().includes(value)){
          modal(D.care[value][0],image('support/'+value)+`<p>${h(D.care[value][2])}</p><p class="fine">照護內容待院內專業核定。</p>`);
        }else {
          modal('再看看現場的需要',`<p>先從「${h(D.care[Object.keys(D.care)[engine.moduleValue().length]][0])}」找找相應的支持。你可以接著嘗試。</p>`);
        }
        return;
      }
      modal(D.care[value][0],image('support/'+value)+`<p>${h(D.care[value][2])}</p><p class="fine">照護內容待院內專業核定。</p>`);
      return;
    }
    if(!engine.updateModule(key,value))return;
    if(kind==='access'){
      const {title,text,resources}=D.access[value];
      const links=resources.map(([url,name])=>`<a class="secondary" href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(name)}</a>`).join('');
      modal(title,`<p>${h(text)}</p><div class="button-row">${links}${engine.canAdvance?row('繼續故事','continue-participation'):row('回去看其他項目（還有'+(Object.keys(D.access).length-engine.moduleValue().length)+'項）','close')}</div>`);
    }
    if(kind==='visit')document.querySelector('#visit-line')?.focus({preventScroll:true});
  }
  return {renderModule,update,image};
};
