'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./v3-data.js'),require('./modules.js'));else root.CareStory=factory(root.CareStoryData,root.CareModules);})(typeof window!=='undefined'?window:globalThis,function(defaultData, M){
  const clone=v=>JSON.parse(JSON.stringify(v));
  // A registry owns scenes, requirements and IDs. Tests may supply fixtures; unpublished chapters stay unavailable.
  function createEngine(D){
    const ids=D.chapters.map(c=>c.id),eqids=D.equipment.map(e=>e.id),story=id=>D.stories[id];
    const emptyRecord=sceneId=>({sceneId,line:0,choices:{},interactionState:{equipment:[],purpose:null,components:{},values:{}},reflection:''});
    const first=id=>id==='P'?'P00':story(id)?.start;
    function fresh(){return {version:D.CONFIG.version,prologueDone:false,prologue:emptyRecord('P00'),stories:Object.fromEntries(ids.map(id=>[id,{completed:false}])),drafts:{},active:null,screen:'landing',lastCompleted:null,finalDone:false,finale:null,exhibitVote:null,exhibitNote:'',exhibitPledge:'',valueChoice:null,pledge:'',settings:{muted:true,music:true,textSize:1,reducedMotion:false}};}
    function lines(node,r){if(!node)return [{speaker:'',text:''}];return typeof node.lines==='function'?node.lines(r.choices,r.interactionState):node.lines;}
    function safeRecord(raw,scope='S01'){
      const id=scope===true?'P':scope===false?'S01':scope,def=story(id),r=emptyRecord(first(id));if(!raw||typeof raw!=='object')return r;
      const members=id==='P'?Object.keys(D.scenes).filter(k=>k.startsWith('P')):def?.scenes||[];
      if(members.includes(raw.sceneId))r.sceneId=raw.sceneId;
      const allowed=id==='P'?{wake:['5min','up'],breakfast:['table','take']}:def?.choices||{};
      for(const [key,values] of Object.entries(allowed))if(values.includes(raw.choices?.[key]))r.choices[key]=raw.choices[key];
      r.interactionState.equipment=[...new Set((Array.isArray(raw.interactionState?.equipment)?raw.interactionState.equipment:[]).filter(k=>eqids.includes(k)))];
      if(D.destinations?.some(x=>x.id===raw.interactionState?.purpose))r.interactionState.purpose=raw.interactionState.purpose;
      for(const [key,values] of Object.entries(def?.components||{}))r.interactionState.components[key]=[...new Set((Array.isArray(raw.interactionState?.components?.[key])?raw.interactionState.components[key]:[]).filter(x=>values.includes(x)))];
      for(const node of def?.scenes||[]){
        const kind=D.scenes[node]?.module;
        if(kind&&M.modules[kind]&&Object.hasOwn(raw.interactionState?.values||{},kind))r.interactionState.values[kind]=M.modules[kind].normalize(raw.interactionState.values[kind]);
      }
      const route=def?.scenes||[];
      for(const [index,node] of route.entries()){
        const scene=D.scenes[node],kind=scene.module,branch=scene.choices?.[0]?.set[0];
        if(route.indexOf(r.sceneId)<=index)break;
        if((kind&&!M.modules[kind].ready(M.modules[kind].normalize(r.interactionState.values[kind]),r.choices))||(branch&&!r.choices[branch])){
          r.sceneId=node;raw={...raw,line:0};break;
        }
      }
      r.reflection=typeof raw.reflection==='string'?raw.reflection.slice(0,500):'';
      r.line=Number.isInteger(raw.line)?Math.max(0,Math.min(raw.line,lines(D.scenes[r.sceneId],r).length-1)):0;
      for(const key of def?.requiredChoices||[])if(r.sceneId!==def.start&&!r.choices[key]){r.sceneId=def.start;r.line=0;}
      for(const gate of def?.gates||[])if(gate.after.includes(r.sceneId)&&r.interactionState.equipment.length<gate.items.length){r.sceneId=gate.scene;r.line=Math.min(1,lines(D.scenes[gate.scene],r).length-1);}
      // V1 explored supports before purpose selection existed. Preserve those visits, supply the original garden intent.
      if(r.interactionState.equipment.length&&!r.interactionState.purpose)r.interactionState.purpose='garden';
      return r;
    }
    function hydrate(raw){
      if(!raw||typeof raw!=='object'||![2,3,4].includes(raw.version))throw Error('Unrecognized save');
      const migrate=(r,id)=>{
        if(raw.version===4||id!=='S01'||!r||!Number.isInteger(r.line))return r;
        const maps=raw.version===2?{'S01-02':[0,4],'S01-03':[1,2],'S01-04':[0],'S01-05':[0,2,3],'S01-07':[0,3]}:{'S01-04':[0,0],'S01-05':[0,0,1,2,3,4]};
        return {...r,line:maps[r.sceneId]?.[r.line]??r.line};
      };
      const s=fresh();s.prologueDone=raw.prologueDone===true;s.prologue=safeRecord(raw.prologue,'P');
      for(const id of ids){const r=raw.stories?.[id];if(r?.completed===true)s.stories[id]={...safeRecord(migrate(r,id),id),completed:true,completedAt:typeof r.completedAt==='string'?r.completedAt:null};if(r?.completed!==true&&typeof r?.reflection==='string')s.stories[id].reflection=r.reflection.slice(0,500);if(raw.drafts?.[id])s.drafts[id]=safeRecord(migrate(raw.drafts[id],id),id);}
      if(raw.active==='P')s.active='P';else if(ids.includes(raw.active)&&!s.stories[raw.active].completed&&s.drafts[raw.active]&&s.prologueDone&&D.chapters.find(c=>c.id===raw.active)?.available)s.active=raw.active;
      s.lastCompleted=ids.includes(raw.lastCompleted)&&s.stories[raw.lastCompleted].completed?raw.lastCompleted:ids.find(id=>s.stories[id].completed)||null;
      if(['hub','landing','completed','scene','finale','ending'].includes(raw.screen))s.screen=raw.screen;
      if(s.screen==='scene'&&!s.active)s.screen=s.prologueDone?'hub':'landing';if(s.screen==='hub'&&!s.prologueDone)s.screen='landing';if(s.screen==='completed'&&!s.lastCompleted)s.screen=s.prologueDone?'hub':'landing';
      const x=raw.settings||{};s.settings={muted:x.muted!==false,music:x.music!==false,textSize:[1,1.12,1.25].includes(x.textSize)?x.textSize:1,reducedMotion:x.reducedMotion===true};
      // Finale flags are accepted only after all distinct story IDs are complete.
      if(ids.every(id=>s.stories[id].completed)){
        const f=raw.finale;
        if(f&&Number.isInteger(f.step)&&f.step>=0&&f.step<=12)s.finale={step:f.step,visit:['sit','life','room'].includes(f.visit)?f.visit:null,value:ids.includes(f.value)?f.value:null,pledge:typeof f.pledge==='string'?f.pledge.slice(0,500):''};
        s.finalDone=raw.finalDone===true;}
      s.valueChoice=ids.includes(raw.valueChoice)?raw.valueChoice:null;
      s.pledge=typeof raw.pledge==='string'?raw.pledge.slice(0,500):'';
      if((s.screen==='finale'&&!s.finale)||(s.screen==='ending'&&!s.finalDone))s.screen=s.prologueDone?'hub':'landing';
      s.exhibitVote=ids.includes(raw.exhibitVote)?raw.exhibitVote:null;
      s.exhibitNote=typeof raw.exhibitNote==='string'?raw.exhibitNote.slice(0,500):'';
      s.exhibitPledge=typeof raw.exhibitPledge==='string'?raw.exhibitPledge.slice(0,500):'';
      return s;
    }
    class Engine{
      constructor(storage,now=()=>new Date().toISOString()){this.storage=storage;this.now=now;this.warning='';this.listeners=[];this.state=fresh();try{const saved=storage?.getItem(D.CONFIG.moduleKey);if(saved)this.state=hydrate(JSON.parse(saved));}catch{this.warning='無法讀取先前紀錄，已安全回到故事館。本次仍可試玩。';}}
      subscribe(fn){this.listeners.push(fn);return()=>this.listeners=this.listeners.filter(x=>x!==fn);}
      save(){try{if(!this.storage)throw Error('No storage');this.storage.setItem(D.CONFIG.moduleKey,JSON.stringify(this.state));}catch{this.warning='此瀏覽器無法保存進度；關閉頁面後，本次紀錄可能不保留。';}}
      emit(){this.save();for(const fn of this.listeners)fn(this.state);}
      get record(){return this.state.active==='P'?this.state.prologue:this.state.drafts[this.state.active];}
      get scene(){return this.record?D.scenes[this.record.sceneId]:null;}
      get lines(){return this.scene?lines(this.scene,this.record):[];}
      get atEnd(){return !!this.scene&&this.record.line===this.lines.length-1;}
      get count(){return ids.filter(id=>this.state.stories[id]?.completed).length;}
      get canUnlock(){return ids.every(id=>this.state.stories[id]?.completed===true);}
      get requirementsMet(){const def=story(this.state.active);return (def?.scenes||[]).every(id=>{const kind=D.scenes[id]?.module;return !kind||M.modules[kind].ready(this.moduleValue(kind),this.record.choices);}) && (def?.requirements?.equipment||[]).every(id=>this.record?.interactionState.equipment.includes(id))&&Object.entries(def?.requirements?.components||{}).every(([key,values])=>values.every(v=>this.record?.interactionState.components[key]?.includes(v)));}
      get canAdvance(){if(!this.scene||!this.atEnd)return !!this.scene;if(this.scene.choices||this.scene.interaction==='reflection')return false;if(this.scene.module)return M.modules[this.scene.module].ready(this.moduleValue(this.scene.module),this.record.choices);if(this.scene.interaction==='equipment')return (this.scene.items||story(this.state.active)?.requirements?.equipment||eqids).every(id=>this.record.interactionState.equipment.includes(id));if(this.scene.interaction==='component')return (this.scene.items||[]).every(id=>this.record.interactionState.components[this.scene.component]?.includes(id));return !!this.scene.next;}
      moduleValue(kind=this.scene?.module){return M.modules[kind]?.normalize(this.record?.interactionState.values[kind]);}
      updateModule(key,value,quiet=false){
        const kind=this.scene?.module;
        if(!kind||!this.atEnd)return false;
        const result=M.modules[kind].change(this.moduleValue(kind),key,value);
        if(result===null)return false;
        this.record.interactionState.values[kind]=result;
        if(quiet)this.save();else this.emit();
        return true;
      }
      startFinale(replay=false){
        if(!this.canUnlock||!D.CONFIG.finaleAvailable)return false;
        if(this.state.finalDone&&!replay&&!this.state.finale){this.state.screen='ending';this.emit();return true;}
        if(replay||!this.state.finale)this.state.finale={step:0,visit:null,value:null,pledge:''};
        this.state.active=null;this.state.screen='finale';this.emit();return true;
      }
      stepFinale(patch={},advance=true){
        if(!this.canUnlock||this.state.screen!=='finale'||!this.state.finale)return false;
        const f=this.state.finale;
        if(['sit','life','room'].includes(patch.visit))f.visit=patch.visit;
        if(patch.value===null||ids.includes(patch.value))f.value=patch.value;
        if(typeof patch.pledge==='string')f.pledge=patch.pledge.slice(0,500);
        if(!advance){this.save();return true;}
        if(f.step===12){
          this.state.finalDone=true;this.state.valueChoice=f.value;this.state.pledge=f.pledge.trim();
          this.state.finale=null;this.state.screen='ending';
        }else f.step++;
        this.emit();return true;
      }
      returnToBedside(){
        const {screen,finale}=this.state;
        if(screen!=='finale'||finale?.step!==3)return false;
        finale.step=2;
        finale.visit=null;
        this.emit();
        return true;
      }
      saveExhibit(value,note='',pledge=''){
        if(value&&!ids.includes(value))return false;
        this.state.exhibitVote=value||null;
        this.state.exhibitNote=String(note).slice(0,500);
        this.state.exhibitPledge=String(pledge).slice(0,500);
        this.save();return true;
      }
      editFinal(value,pledge){
        if(!this.state.finalDone&&!this.state.valueChoice&&!this.state.pledge)return false;
        this.state.valueChoice=ids.includes(value)?value:null;
        this.state.pledge=String(pledge).slice(0,500);this.emit();return true;
      }
      startPrologue(replay=false){if(replay)this.state.prologue=emptyRecord('P00');this.state.active='P';this.state.screen='scene';this.emit();}
      resume(){this.state.screen=this.state.active&&this.record?'scene':this.state.prologueDone?'hub':'landing';this.emit();}
      landing(){this.state.screen='landing';this.emit();}
      hub(){this.state.screen=this.state.prologueDone?'hub':'landing';this.state.active=null;this.emit();}
      recollect(){
        if(!this.state.finalDone||this.state.screen!=='ending'||!this.canUnlock)return false;
        for(const id of ids)this.state.stories[id]={completed:false,reflection:this.state.stories[id].reflection||''};
        Object.assign(this.state,{drafts:{},lastCompleted:null,finalDone:false,finale:null});
        this.hub();
        return true;
      }
      startStory(id,replay=false){if(!D.chapters.find(c=>c.id===id)?.available||!story(id)?.start||!this.state.prologueDone||this.state.stories[id]?.completed)return false;if(replay||!this.state.drafts[id])this.state.drafts[id]={...emptyRecord(first(id)),reflection:this.state.stories[id].reflection||''};this.state.active=id;this.state.screen='scene';this.emit();return true;}
      next(){if(!this.scene)return false;if(!this.atEnd){this.record.line++;this.emit();return true;}if(!this.canAdvance)return false;const next=this.scene.next;if(next==='HUB'){this.state.prologueDone=true;this.state.active=null;this.state.screen='hub';}else{if(!D.scenes[next])return false;this.record.sceneId=next;this.record.line=0;}this.emit();return true;}
      previousLine(){if(this.scene&&this.record.line>0){this.record.line--;this.emit();return true;}return false;}
      choose(id){if(!this.scene||!this.atEnd)return false;const c=this.scene.choices?.find(c=>c.id===id);if(!c)return false;this.record.choices[c.set[0]]=c.set[1];this.record.sceneId=c.next;this.record.line=0;this.emit();return true;}
      selectPurpose(id){if(this.scene?.interaction!=='equipment'||!this.atEnd||!D.destinations.some(x=>x.id===id))return false;this.record.interactionState.purpose=id;this.emit();return true;}
      explore(id){if(this.scene?.interaction!=='equipment'||!this.atEnd||!(this.scene.items||story(this.state.active)?.requirements?.equipment||eqids).includes(id))return false;const list=this.record.interactionState.equipment;if(!list.includes(id))list.push(id);if(!this.record.interactionState.purpose)this.record.interactionState.purpose='garden';this.emit();return true;}
      interact(key,id){if(this.scene?.interaction!=='component'||!this.atEnd||this.scene.component!==key||!this.scene.items.includes(id))return false;const list=this.record.interactionState.components[key]??=[];if(!list.includes(id))list.push(id);this.emit();return true;}
      setReflection(text){if(this.scene?.interaction!=='reflection')return false;this.record.reflection=String(text).slice(0,500);this.save();return true;}
      finish(text=''){const id=this.state.active;if(!ids.includes(id)||this.scene?.interaction!=='reflection'||!this.atEnd||!this.requirementsMet)return false;this.state.stories[id]={...clone(this.record),reflection:String(text).trim().slice(0,500),completed:true,completedAt:this.now()};delete this.state.drafts[id];this.state.lastCompleted=id;this.state.active=null;this.state.screen='completed';this.emit();return true;}
      editReflection(text,id=this.state.lastCompleted||'S01'){if(!this.state.stories[id]?.completed&&!this.state.stories[id]?.reflection)return false;this.state.stories[id].reflection=String(text).slice(0,500);this.emit();return true;}
      completeFinale(value,pledge=''){if(!this.canUnlock||!D.CONFIG.finaleAvailable)return false;this.state.finalDone=true;this.state.valueChoice=String(value).slice(0,100);this.state.pledge=String(pledge).slice(0,500);this.emit();return true;}
      exportSave(){return JSON.stringify({format:'care-island-progress',exportedAt:this.now(),state:this.state},null,2);}
      importSave(text){try{const raw=JSON.parse(text),incoming=hydrate(raw.format==='care-island-progress'?raw.state:raw),current=this.state;for(const id of ids)if(current.stories[id].completed&&!incoming.stories[id].completed)incoming.stories[id]=clone(current.stories[id]);if(!incoming.exhibitVote&&!incoming.exhibitNote&&!incoming.exhibitPledge){
        incoming.exhibitVote=current.exhibitVote;incoming.exhibitNote=current.exhibitNote;incoming.exhibitPledge=current.exhibitPledge;
      }
      if(current.finalDone&&!incoming.finalDone&&ids.every(id=>incoming.stories[id].completed)){
        incoming.finalDone=true;incoming.valueChoice=current.valueChoice;incoming.pledge=current.pledge;
      }
      if(incoming.stories[incoming.active]?.completed){
        incoming.active=null;
        if(incoming.screen==='scene')incoming.screen=incoming.prologueDone?'hub':'landing';
      }
      this.state=incoming;this.emit();return true;}catch{return false;}}
      settings(patch){for(const [k,v] of Object.entries(patch)){if(k==='muted'||k==='music'||k==='reducedMotion')this.state.settings[k]=!!v;if(k==='textSize'&&[1,1.12,1.25].includes(v))this.state.settings.textSize=v;}this.emit();}
      clear(){try{this.storage?.removeItem(D.CONFIG.moduleKey);}catch{this.warning='此瀏覽器無法移除儲存紀錄。';return false;}this.state=fresh();for(const fn of this.listeners)fn(this.state);return true;}
    }
    return {Engine,fresh,hydrate,safeRecord,data:D};
  }
  return {...createEngine(defaultData),createEngine};
});


