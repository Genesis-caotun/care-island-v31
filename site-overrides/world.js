'use strict';
/* Camera, rendering and actual frame-rate-independent movement through the island. */
(() => {
  const {TAU,Geometry,Camera,random,dot,norm,mix,clamp,route,pointOnRoute,pointInPolygon}=IslandCore;
  const palettes={
    dawn:{top:'#d9e2d7',bottom:'#c1d9d5',light:[1.03,1.0,.88],wave:'#e8f1e6'},
    day:{top:'#8abac0',bottom:'#69a7b4',light:[1.0,1.0,.97],wave:'#cce8df'},
    sunset:{top:'#e6d4be',bottom:'#bdd2ce',light:[1.05,.9,.77],wave:'#f7e9d3'},
    night:{top:'#243e48',bottom:'#466b74',light:[.48,.59,.67],wave:'#729394'}
  };
  const light=norm([-.5,1,.4]),colorCache=new Map();
  function paint(face,time){
    if(face.paintTime===time)return face.paintStyle;
    if(face.c.startsWith('rgba'))return face.c;
    if(face.glow&&time==='night')return '#ffe3a0';
    const brightness=Math.round((.68+Math.max(0,dot(face.n,light))*.36)*24)/24,key=`${time}:${face.c}:${brightness}`;
    if(colorCache.has(key)){face.paintTime=time;face.paintStyle=colorCache.get(key);return face.paintStyle;}
    const c=face.c.slice(1),rgb=[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)],t=palettes[time].light;
    const result=`rgb(${rgb.map((v,i)=>Math.round(clamp(v*brightness*t[i],0,255))).join(',')})`;colorCache.set(key,result);face.paintTime=time;face.paintStyle=result;return result;
  }
  class CareIslandWorld {
    constructor(canvas,content,callbacks={}){
      this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw new Error('Canvas 2D unavailable');
      this.content=content;this.callbacks=callbacks;this.model=IslandModel.build(content);this.meshRenderer=null;
      if(window.CareMeshRenderer){try{this.meshRenderer=new CareMeshRenderer(1,1);this.meshRenderer.setStaticFaces(this.model.faces);}catch(error){this.meshRenderer?.destroy();this.meshRenderer=null;}}
      this.camera=new Camera(canvas.clientWidth,canvas.clientHeight);
      this.rand=random(10041);this.time='day';this.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;this.peopleVisible=true;this.cargoVisible=true;this.labelsVisible=true;this.linksVisible=false;this.selected=null;this.followId=null;this.bird=false;this.simTime=0;this.frame=0;this.running=true;this.lastStamp=0;this.lastDraw=0;this.lastDiagnostics=0;this.hitFaces=[];this.lastLabels=0;this.tween=null;this.activeNodes=content.times.day.nodes;
      this.people=this.makePeople();this.van=this.makeVan();this.groundBuffer=document.createElement('canvas');this.dirty=true;this.resize();this.bindControls();this.reducedQuery=matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedQuery.addEventListener('change',e=>{if(e.matches){this.setPaused(true);this.callbacks.onPause?.(true);}});
      this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);
      document.addEventListener('visibilitychange',()=>{this.lastStamp=0;});
      this.animation=requestAnimationFrame(stamp=>this.tick(stamp));
    }
    getPlace(id){return this.model.places.find(p=>p.id===id);}
    chooseDestination(person,from){
      const missions=person.cargo?['supply','care','home','corporate']:person.role==='照顧團隊'?['care','home','family']:person.role==='探視家屬'?['family','care']:this.model.places.map(p=>p.id);
      const next=missions.filter(id=>id!==from);return next[Math.floor(this.rand()*next.length)];
    }
    makePeople(){
      const ids=this.model.places.map(p=>p.id),colors=['#8ba57b','#c9b08b','#d2a58b','#9db7b1','#f2e9d3','#a7b98a','#7d9b8b'];
      const population=36;
      return Array.from({length:population},(_,i)=>{
        const cargo=i%5===0,role=cargo?'補給志工':i%7===0?'照顧團隊':i%6===0?'探視家屬':i%3===0?'社區志工':'同行旅人';
        const from=cargo?'supply':role==='照顧團隊'?'care':ids[i%ids.length];
        const person={id:i,role,cargo,from,to:null,route:null,distance:0,waiting:0,speed:1.65+this.rand()*.9,size:.97+this.rand()*.19,color:role==='照顧團隊'?'#f2ebd8':colors[i%colors.length],skin:i%4===0?'#c49a78':'#dfbb94',hair:['#6b5845','#4e4a40','#81705c'][i%3],hat:cargo||i%8===0,step:this.rand()*TAU,walking:true,lane:i%2?.24:-.24,heading:0,x:0,z:0};
        person.to=this.chooseDestination(person,from);person.route=route(this.model.network,from,person.to);person.distance=person.route.length*((i/population+this.rand()*.13)%1);Object.assign(person,pointOnRoute(person.route,person.distance,person.lane));return person;
      });
    }
    makeVan(){const r=route(this.model.network,'home','care'),p=pointOnRoute(r,r.length*.38);return {from:'home',to:'care',route:r,distance:r.length*.38,speed:2.7,wait:0,...p};}
    resize(){
      const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);this.width=r.width;this.height=r.height;this.dpr=dpr;
      this.canvas.width=Math.round(r.width*dpr);this.canvas.height=Math.round(r.height*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);
      this.camera.width=r.width;this.camera.height=r.height;this.camera.update();this.meshRenderer?.resize(this.canvas.width,this.canvas.height);this.staticKey=null;this.dirty=true;
    }
    personInfo(person){const a=this.getPlace(person.from),b=this.getPlace(person.to);return {id:person.id,role:person.role,color:person.color,from:person.from,to:person.to,fromName:a.name,toName:b.name,cargo:person.cargo};}
    updateTraveller(person,dt){
      if(person.waiting>0){person.waiting-=dt;person.walking=false;return;}
      person.walking=true;person.distance+=person.speed*dt;person.step+=person.speed*dt*4.2;
      if(person.distance>=person.route.length){
        const info=this.personInfo(person);this.callbacks.onJourney?.({...info,time:this.simTime});person.from=person.to;person.to=this.chooseDestination(person,person.from);person.route=route(this.model.network,person.from,person.to);person.distance=0;person.waiting=.8+this.rand()*.9;
      }
      const pos=pointOnRoute(person.route,person.distance,person.lane),delta=Math.atan2(Math.sin(pos.heading-person.heading),Math.cos(pos.heading-person.heading));person.heading+=delta*Math.min(1,dt*12);person.x=pos.x;person.z=pos.z;
    }
    update(dt){
      if(!this.paused&&!document.hidden){
        this.simTime+=dt;for(const person of this.people)this.updateTraveller(person,dt);
        const v=this.van;if(v.wait>0)v.wait-=dt;else{v.distance+=v.speed*dt;if(v.distance>=v.route.length){[v.from,v.to]=[v.to,v.from];v.route=route(this.model.network,v.from,v.to);v.distance=0;v.wait=2.2;}const pos=pointOnRoute(v.route,v.distance);v.x=pos.x;v.z=pos.z;const delta=Math.atan2(Math.sin(pos.heading-v.heading),Math.cos(pos.heading-v.heading));v.heading+=delta*Math.min(1,dt*9);}
      }
      if(this.tween){this.dirty=true;const a=this.tween;a.elapsed+=dt;const t=clamp(a.elapsed/a.duration,0,1),e=1-(1-t)**3;for(const key of ['x','z','zoom','pitch','yaw'])this.camera[key]=mix(a.from[key],a.to[key],e);if(t===1)this.tween=null;}
      if(this.followId!==null){const p=this.people[this.followId];this.camera.x=mix(this.camera.x,p.x,Math.min(1,dt*3));this.camera.z=mix(this.camera.z,p.z,Math.min(1,dt*3));if(this.frame%18===0)this.callbacks.onFollowUpdate?.(this.personInfo(p));}
      this.camera.update();
    }
    tick(stamp){
      if(!this.running)return;this.animation=requestAnimationFrame(t=>this.tick(t));
      if(!this.lastStamp)this.lastStamp=stamp;const elapsed=(stamp-this.lastStamp)/1000;
      if(stamp-this.lastDraw<1000/30)return;
      this.lastDraw=stamp;this.lastStamp=stamp;const dt=Math.min(elapsed,.1);this.update(dt);if(!this.paused||this.dirty||this.tween||this.followId!==null){this.render();this.frame++;this.dirty=false;}
      if(stamp-this.lastDiagnostics>350){this.lastDiagnostics=stamp;this.canvas.dataset.simTime=this.simTime.toFixed(2);this.canvas.dataset.frame=String(this.frame);this.canvas.dataset.renderMs=String(Math.round(this.lastRenderDuration??0));this.canvas.dataset.camera=[this.camera.yaw,this.camera.pitch,this.camera.zoom].map(v=>v.toFixed(2)).join(',');this.canvas.dataset.walkers=this.peopleVisible?String(this.people.length):'0';this.canvas.dataset.walkingSample=this.people.slice(0,3).map(p=>`${p.x.toFixed(2)},${p.z.toFixed(2)}`).join(';');}
      if(this.frame===1&&!this.ready){this.ready=true;this.callbacks.onReady?.();}
    }
    background(){
      const c=this.ctx,pal=palettes[this.time],grad=c.createLinearGradient(0,0,0,this.height);grad.addColorStop(0,pal.top);grad.addColorStop(1,pal.bottom);c.fillStyle=grad;c.fillRect(0,0,this.width,this.height);
      c.lineCap='round';c.strokeStyle=pal.wave;c.globalAlpha=this.time==='night'?.17:.26;c.lineWidth=1;
      for(let i=0;i<88;i++){const x=((i*31.717)%185)-91,z=((i*19.231)%155)-50,y=-.6,a=this.camera.project([x,y,z]);if(a[0]<-20||a[0]>this.width+20||a[1]<0||a[1]>this.height)continue;const len=2.2+Math.sin(i*.8+this.simTime*.6)*.9,b=this.camera.project([x+len,y,z]);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b[0])/2,a[1]+2,b[0],b[1]);c.stroke();}
      c.globalAlpha=1;
    }
    projectFaces(faces){
      const camera=this.camera,visible=[];
      for(const face of faces){
        if(dot(face.n,camera.forward)<.005)continue;
        const points=face.v.map(v=>camera.project(v));let minx=Infinity,maxx=-Infinity,miny=Infinity,maxy=-Infinity,depth=0;
        for(const p of points){minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1]);depth+=p[2];}
        if(maxx<-20||minx>this.width+20||maxy<-20||miny>this.height+20)continue;
        visible.push({face,points,depth:depth/points.length,minx,maxx,miny,maxy});
      }
      visible.sort((a,b)=>a.face.layer-b.face.layer||a.depth-b.depth);return visible;
    }
    drawFace(item,ctx=this.ctx){const {face,points}=item;ctx.beginPath();ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.closePath();ctx.fillStyle=paint(face,this.time);ctx.fill();}
    render(){
      const started=performance.now();this.background();const g=new Geometry(),camera=this.camera;
      const key=[camera.x,camera.z,camera.yaw,camera.pitch,camera.zoom,camera.cx,camera.cy,this.width,this.height,this.time].join(':');
      if(this.staticKey!==key){
        this.staticKey=key;const projected=this.projectFaces(this.model.faces);this.projectedProps=projected.filter(item=>item.face.layer>=3);this.projectedGroundHits=projected.filter(item=>item.face.layer<3&&item.face.tag);
        this.groundBuffer.width=this.canvas.width;this.groundBuffer.height=this.canvas.height;const gc=this.groundBuffer.getContext('2d');gc.setTransform(this.dpr,0,0,this.dpr,0,0);for(const item of projected)if(item.face.layer<3)this.drawFace(item,gc);
      }
      // Soft contact shadows sit below the land, preserving the water animation.
      const cshadow=this.ctx;
      for(const place of this.model.places){
        const p=camera.project([place.x,-2.1,place.z]),r=camera.scale*17;
        const shade=cshadow.createRadialGradient(p[0],p[1]+r*.16,r*.25,p[0],p[1]+r*.16,r);
        shade.addColorStop(0,'#254f5524');shade.addColorStop(1,'#254f5500');
        cshadow.fillStyle=shade;cshadow.save();cshadow.translate(p[0],p[1]);cshadow.scale(1,.65);cshadow.translate(-p[0],-p[1]);cshadow.fillRect(p[0]-r,p[1]-r,r*2,r*2);cshadow.restore();
      }
      if(!this.meshRenderer)this.ctx.drawImage(this.groundBuffer,0,0,this.width,this.height);
      if(this.peopleVisible)for(const person of this.people)IslandModel.actor(g,person,this.cargoVisible,person.id===this.followId);
      if(this.cargoVisible)IslandModel.vehicle(g,this.van);IslandModel.sailboat(g,this.simTime);
      if(this.meshRenderer){
        try{
          const mesh=this.meshRenderer.render(camera,g.faces,this.time);this.ctx.drawImage(mesh,0,0,this.width,this.height);
          // Project only selectable props; the GPU determines visible surfaces.
          this.hitFaces=[...this.projectedGroundHits,...this.projectedProps.filter(item=>item.face.tag),...this.projectFaces(g.faces.filter(f=>f.tag))];
          this.highlights();if(this.linksVisible)this.connections();if(this.followId!==null)this.followMarker();if(this.time==='night')this.lampGlows();
          this.canvas.dataset.renderer='depth';this.updateLabels();this.lastRenderDuration=performance.now()-started;return;
        }catch(error){this.meshRenderer.destroy();this.meshRenderer=null;this.ctx.drawImage(this.groundBuffer,0,0,this.width,this.height);}
      }
      this.canvas.dataset.renderer='canvas';
      const visible=[...this.projectedProps,...this.projectFaces(g.faces)];visible.sort((a,b)=>a.face.layer-b.face.layer||a.depth-b.depth);this.hitFaces=[...this.projectedGroundHits];
      const c=this.ctx;let highlightsDrawn=false;
      for(const item of visible){
        if(!highlightsDrawn&&item.face.layer>=3){this.highlights();highlightsDrawn=true;}
        this.drawFace(item);if(item.face.tag)this.hitFaces.push(item);
      }
      if(!highlightsDrawn)this.highlights();
      if(this.linksVisible)this.connections();
      if(this.followId!==null)this.followMarker();
      if(this.time==='night')this.lampGlows();
      this.updateLabels();this.lastRenderDuration=performance.now()-started;
    }
    highlights(){
      const c=this.ctx;
      for(const place of this.model.places){
        if(place.id!==this.selected&&!this.activeNodes.includes(place.id))continue;
        const points=Array.from({length:6},(_,i)=>this.camera.project([place.x+Math.cos(Math.PI/6+i*TAU/6)*13.25,1.13,place.z+Math.sin(Math.PI/6+i*TAU/6)*13.25]));
        c.beginPath();points.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.strokeStyle=place.id===this.selected?'#f6df9e':this.time==='night'?'#b5bd8a':'#c9b475';c.lineWidth=place.id===this.selected?3.2:1.7;c.globalAlpha=place.id===this.selected?1:.55;c.stroke();c.globalAlpha=1;
      }
    }
    connections(){
      const c=this.ctx;c.lineWidth=1.6;c.setLineDash([5,7]);c.lineDashOffset=-this.simTime*8;
      for(const [from,to] of this.content.links){
        const a=this.getPlace(from),b=this.getPlace(to),aa=this.camera.project([a.x,3,a.z+5]),bb=this.camera.project([b.x,3,b.z+5]);const highlighted=this.selected===from||this.selected===to;
        c.strokeStyle=highlighted?'#b2854a':'#6e987f';c.globalAlpha=highlighted?.9:.38;c.lineWidth=highlighted?2.6:1.4;c.beginPath();c.moveTo(aa[0],aa[1]);c.quadraticCurveTo((aa[0]+bb[0])/2,(aa[1]+bb[1])/2-35,bb[0],bb[1]);c.stroke();
      }
      c.setLineDash([]);c.globalAlpha=1;
    }
    followMarker(){
      const actor=this.people[this.followId],a=this.camera.project([actor.x,4,actor.z]),c=this.ctx,bob=Math.sin(this.simTime*3)*3;
      c.fillStyle='#e3b767';c.beginPath();c.moveTo(a[0]-5,a[1]-8+bob);c.lineTo(a[0]+5,a[1]-8+bob);c.lineTo(a[0],a[1]+bob);c.closePath();c.fill();
    }
    lampGlows(){const c=this.ctx;for(const point of this.model.lamps){const p=this.camera.project(point);if(p[0]<0||p[0]>this.width||p[1]<0||p[1]>this.height)continue;const r=clamp(this.camera.scale*1.2,5,15),gradient=c.createRadialGradient(p[0],p[1],0,p[0],p[1],r);gradient.addColorStop(0,'#ffe1a940');gradient.addColorStop(1,'#ffe1a900');c.fillStyle=gradient;c.fillRect(p[0]-r,p[1]-r,r*2,r*2);}}
    updateLabels(){
      const labels=this.labelElements;if(!labels)return;const occupied=[],mobile=this.width<=700;
      for(const place of this.model.places.slice().sort((a,b)=>Number(b.id===this.selected)-Number(a.id===this.selected))){
        const el=labels.get(place.id);if(!el)continue;
        const showLabel=this.labelsVisible||(mobile&&(place.id==='museum'||place.id===this.selected));
        const p=this.camera.project([place.x,1.35,place.z+5.8]),w=el.offsetWidth||120,h=el.offsetHeight||31;
        let x=mobile?clamp(p[0]-w/2,5,this.width-w-5):p[0]-w/2,y=p[1]+8;const positions=mobile?[0,32,-32,64,-64]:[0,15,-15,29,-29];
        for(const offset of positions){if(mobile&&(y+offset<=75||y+offset>=this.height-90))continue;if(!occupied.some(r=>x<r.x+r.w+3&&x+w+3>r.x&&y+offset<r.y+r.h+3&&y+offset+h+3>r.y)){y+=offset;break;}}
        const visible=showLabel&&p[0]>-w*.4&&p[0]<this.width+w*.4&&y>75&&y<this.height-(mobile?90:93);
        el.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`;el.setAttribute('aria-hidden',String(!visible));el.tabIndex=visible?0:-1;
        if(visible)occupied.push({x,y,w,h});
      }
    }
    setLabelElements(elements){this.labelElements=elements;}
    setPaused(value){this.paused=value;this.dirty=true;this.canvas.dataset.paused=String(value);}
    setTime(value){if(!palettes[value])return;this.time=value;this.activeNodes=this.content.times[value].nodes;this.dirty=true;}
    setSelected(id){this.selected=id;this.dirty=true;}
    setPanel(value){this.camera.panel=value;this.camera.update();this.dirty=true;}
    animateCamera(to,duration=.7){this.tween={from:{x:this.camera.x,z:this.camera.z,zoom:this.camera.zoom,pitch:this.camera.pitch,yaw:this.camera.yaw},to:{x:this.camera.x,z:this.camera.z,zoom:this.camera.zoom,pitch:this.camera.pitch,yaw:this.camera.yaw,...to},duration,elapsed:0};}
    focus(id){const place=this.getPlace(id);if(!place)return;this.follow(null);this.animateCamera({x:place.x,z:place.z+2,zoom:this.width<=700?2.05:1.48});}
    home(){this.follow(null);this.bird=false;this.animateCamera(this.camera.overview());}
    rotate(delta){this.tween=null;this.camera.yaw+=delta;this.camera.update();this.dirty=true;}
    zoomBy(factor){this.tween=null;this.camera.zoom=clamp(this.camera.zoom*factor,.55,4.4);this.dirty=true;}
    toggleBird(){this.bird=!this.bird;this.animateCamera({pitch:this.bird?1.42:.82,zoom:this.camera.overview().zoom});return this.bird;}
    follow(id){
      this.followId=id;if(id!==null){this.peopleVisible=true;this.tween=null;this.camera.zoom=Math.max(this.camera.zoom,this.width<=700?2.4:1.95);this.camera.pitch=.77;this.callbacks.onFollowUpdate?.(this.personInfo(this.people[id]));}
      this.callbacks.onFollowChange?.(id!==null);
    }
    followVolunteer(placeId=null){const person=this.people.find(p=>p.cargo&&(!placeId||p.from===placeId||p.to===placeId))??this.people.find(p=>p.cargo);this.follow(person.id);return this.personInfo(person);}
    surfaceAt(x,y){
      // Interpolate the actual surface depth, matching the depth-tested renderer.
      let result=null,nearest=-Infinity;
      for(const item of this.hitFaces){
        if(x<item.minx||x>item.maxx||y<item.miny||y>item.maxy||!pointInPolygon(x,y,item.points))continue;
        const a=item.points[0];let depth=null;
        for(let i=1;i<item.points.length-1;i++){
          const b=item.points[i],c=item.points[i+1],den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
          if(Math.abs(den)<1e-8)continue;
          const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den;
          if(u<-.00001||v<-.00001||u+v>1.00001)continue;
          depth=u*a[2]+v*b[2]+(1-u-v)*c[2];break;
        }
        if(depth!==null&&depth>=nearest){nearest=depth;result=item;}
      }
      return result;
    }
    pick(x,y){
      if(this.peopleVisible){const person=this.nearestPerson(x,y,this.width<=700?13:9);if(person){this.callbacks.onPerson?.(this.personInfo(person));return;}}
      const item=this.surfaceAt(x,y);
      if(item){
        const tag=item.face.tag;
        if(tag.startsWith('person:')){this.callbacks.onPerson?.(this.personInfo(this.people[Number(tag.slice(7))]));return;}
        if(tag==='van'){this.callbacks.onPlace?.('home');return;}
        this.callbacks.onPlace?.(tag);return;
      }
      if(this.peopleVisible){const person=this.nearestPerson(x,y,13);if(person)this.callbacks.onPerson?.(this.personInfo(person));}
    }
    nearestPerson(x,y,radius){
      let nearest=null;
      for(const person of this.people){
        const head=this.camera.project([person.x,IslandModel.GROUND+2.45*person.size,person.z]),feet=this.camera.project([person.x,IslandModel.GROUND+.35*person.size,person.z]);
        const yy=clamp(y,Math.min(head[1],feet[1]),Math.max(head[1],feet[1])),d=Math.hypot(head[0]-x,yy-y);if(d>=radius)continue;
        const center=this.camera.project([person.x,IslandModel.GROUND+2.3*person.size,person.z]);const visible=this.surfaceAt(center[0],center[1])?.face.tag===`person:${person.id}`;
        if(visible){radius=d;nearest=person;}
      }
      return nearest;
    }
    bindControls(){
      const canvas=this.canvas,pointers=new Map();let gesture=null,moved=false;
      document.addEventListener('click',()=>{this.dirty=true;});
      canvas.addEventListener('contextmenu',e=>e.preventDefault());
      const startGesture=()=>{const p=[...pointers.values()];if(p.length>=2)gesture={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,distance:Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y),angle:Math.atan2(p[1].y-p[0].y,p[1].x-p[0].x)};else if(p.length)gesture={...p[0]};};
      canvas.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,button:e.button});canvas.setPointerCapture(e.pointerId);startGesture();moved=false;this.tween=null;canvas.classList.add('dragging');});
      canvas.addEventListener('pointermove',e=>{
        if(!pointers.has(e.pointerId))return;const previous=pointers.get(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,button:previous.button});const list=[...pointers.values()];
        if(list.length>=2){
          const x=(list[0].x+list[1].x)/2,y=(list[0].y+list[1].y)/2,distance=Math.hypot(list[1].x-list[0].x,list[1].y-list[0].y),angle=Math.atan2(list[1].y-list[0].y,list[1].x-list[0].x);
          this.camera.pan(x-gesture.x,y-gesture.y);this.camera.zoom=clamp(this.camera.zoom*distance/Math.max(1,gesture.distance),.55,4.4);this.camera.yaw+=Math.atan2(Math.sin(angle-gesture.angle),Math.cos(angle-gesture.angle));gesture={x,y,distance,angle};moved=true;
        }else{
          const dx=e.clientX-previous.x,dy=e.clientY-previous.y;if(Math.abs(dx)+Math.abs(dy)>1)moved=true;
          if(previous.button===2||e.altKey){this.camera.yaw+=dx*.008;this.camera.pitch=clamp(this.camera.pitch+dy*.005,.35,1.48);}else this.camera.pan(dx,dy);
        }
        this.camera.update();this.dirty=true;if(moved)this.callbacks.onGesture?.();
      });
      const finish=e=>{const last=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(!moved&&last&&last.button===0){const r=canvas.getBoundingClientRect();this.pick(e.clientX-r.left,e.clientY-r.top);}if(pointers.size)startGesture();else{gesture=null;canvas.classList.remove('dragging');}};
      canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);gesture=null;canvas.classList.remove('dragging');});
      canvas.addEventListener('wheel',e=>{e.preventDefault();this.zoomBy(Math.exp(-e.deltaY*.001));this.callbacks.onGesture?.();},{passive:false});
      canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();this.tween=null;if(e.shiftKey){this.camera.pan(e.key==='ArrowLeft'?35:e.key==='ArrowRight'?-35:0,e.key==='ArrowUp'?35:e.key==='ArrowDown'?-35:0);}else if(e.key==='ArrowLeft')this.rotate(-.13);else if(e.key==='ArrowRight')this.rotate(.13);else this.camera.pitch=clamp(this.camera.pitch+(e.key==='ArrowUp'?.08:-.08),.35,1.48);this.dirty=true;this.callbacks.onGesture?.();}else if(e.key==='+'||e.key==='='){e.preventDefault();this.zoomBy(1.15);}else if(e.key==='-'){e.preventDefault();this.zoomBy(1/1.15);}});
    }
    destroy(){this.meshRenderer?.destroy();this.running=false;cancelAnimationFrame(this.animation);this.resizeObserver.disconnect();}
  }
  window.CareIslandWorld=CareIslandWorld;
})();

