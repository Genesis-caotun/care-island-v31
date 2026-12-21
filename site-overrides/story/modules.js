'use strict';
(function(root){
  const D = typeof module === 'object' && module.exports ? require('./v3-data.js') : root.CareStoryData;
  const keys = object=>Object.keys(object);
  const includes = (object,key)=>Object.hasOwn(object,key);
  const text = value=>typeof value==='string'?value.slice(0,500):'';
  const list = (value,allowed,max=allowed.length)=>Array.isArray(value)?[...new Set(value.filter(x=>allowed.includes(x)))].slice(0,max):[];
  const groups=keys(D.mealGroups);
  const clockLabels=['睡眠','工作','飲食與清潔','家庭與休息','照顧工作'];
  const samples=[[8,9,2,5,0],[5,9,2,1,8],[6,9,2,2,5]];
  const stageNames=['原本的生活','照顧成為日常','加入適切的支持'];
  const support={family:['家人分工',6],outside:['外部支持',5],both:['家人與外部共同支持',4]};
  const careHours=(stage,plan)=>stage===2?support[plan][1]:samples[stage][4];
  const validClock=(hours,stage,plan)=>Array.isArray(hours)&&hours.length===5&&hours.every(x=>Number.isInteger(x)&&x>=0&&x<=24)&&hours[0]>=1&&hours[3]>=1&&hours[1]>=1&&hours[2]>=1&&hours[4]===careHours(stage,plan);
  const total=hours=>hours.reduce((sum,x)=>sum+x,0);
  const clockState=raw=>{
    const stage=Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=2?raw.stage:0;
    const plan=Object.hasOwn(support,raw?.plan)?raw.plan:'outside';
    const hours=Array.isArray(raw?.hours)?raw.hours.slice():null;
    // Move V3 and early V3.1 drafts to the revised care scenario, retaining player allocations.
    const previousCareHours=stage===1?6:({family:4,outside:3,both:2})[plan];
    if(stage>0&&hours?.[4]===previousCareHours)hours[4]=careHours(stage,plan);
    const valid=validClock(hours,stage,plan);
    const example=samples[stage].slice();example[4]=careHours(stage,plan);example[3]=Math.max(1,example[3]+24-total(example));
    return {stage,plan,hours:valid?hours:example,done:stage===2&&valid&&raw?.done===true};
  };
  const modules={
    meal:{
      normalize(raw){
        const meal={};
        for(const group of groups)if(D.mealGroups[group].slice(1).includes(raw?.[group]))meal[group]=raw[group];
        if(raw?.favorite&&Object.values(meal).includes(raw.favorite))meal.favorite=raw.favorite;
        return meal;
      },
      change(meal,key,value){
        if(key==='favorite'&&groups.some(group=>meal[group]===value))return {...meal,favorite:value};
        if(!includes(D.mealGroups,key)||!D.mealGroups[key].slice(1).includes(value))return null;
        const next={...meal,[key]:value};
        if(next.favorite&&!groups.some(group=>next[group]===next.favorite))delete next.favorite;
        return next;
      },
      ready:meal=>groups.every(key=>meal[key])&&!!meal.favorite
    },
    mealCare:{
      normalize:raw=>list(raw,keys(D.care)),
      change:(seen,key,value)=>key===keys(D.care)[seen.length]&&key===value?[...seen,key]:null,
      ready:seen=>seen.length===keys(D.care).length
    },
    visit:{normalize:raw=>({text:text(raw?.text)}),change:(state,key,value)=>key==='text'?{text:text(value)}:null,ready:(state,choices)=>choices.visit!=='say'||!!state.text.trim()},
    clock:{
      normalize:clockState,
      change(state,key,value){
        const {stage,hours,plan}=state;
        if(key==='sample')return clockState({stage,plan});
        if(key==='support'&&stage===2&&Object.hasOwn(support,value)){
          const next=hours.slice();next[4]=careHours(stage,value);
          return {...state,plan:value,hours:next,done:false};
        }
        if(key==='skip')return {...clockState({stage:2,plan}),done:true};
        if(key==='back'&&stage>0)return clockState({stage:stage-1,plan});
        if((key==='stage'&&total(hours)===24)||key==='understand'){
          if(stage===2)return {...state,done:true};
          const next=hours.slice();next[4]=careHours(stage+1,plan);
          return {stage:stage+1,plan,hours:next,done:false};
        }
        if(key==='hour'&&stage>0&&[0,1,2,3].includes(value?.index)&&[-1,1].includes(value.delta)){
          const next=hours.slice();next[value.index]+=value.delta;
          if(value.index===0&&value.delta<0&&next[0]<5)return null;
          return validClock(next,stage,plan)?{...state,hours:next,done:false}:null;
        }
        return null;
      },
      ready:state=>state.done
    },
    dreams:{
      normalize:raw=>list(raw,keys(D.dreams),3),
      change:(selected,key,value)=>includes(D.dreams,value)?selected.includes(value)?selected.filter(x=>x!==value):selected.length<3?[...selected,value]:null:null,
      ready:selected=>selected.length===3
    },
    share:{normalize:raw=>includes(D.shares,raw)?raw:'',change:(state,key,value)=>includes(D.shares,value)?value:null,ready:state=>!!state},
    access:{normalize:raw=>list(raw,keys(D.access)),change:(seen,key,value)=>includes(D.access,value)?[...new Set([...seen,value])]:null,ready:seen=>keys(D.access).every(id=>seen.includes(id))}
  };
  const API={modules,clockLabels,samples,stageNames,total,support};
  if(typeof module==='object'&&module.exports)module.exports=API;else root.CareModules=API;
})(typeof window==='undefined'?globalThis:window);
