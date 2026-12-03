'use strict';
/* Small, dependency-free 3D geometry and walking-route primitives. */
(() => {
  const TAU=Math.PI*2;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const rotate=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return [v[0]*c-v[2]*s,v[1],v[0]*s+v[2]*c];};
  function random(seed=941){return ()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  class Geometry {
    constructor(){this.faces=[];this.tag=null;this.layer=3;}
    face(vertices,color,center=null,glow=false){
      const product=cross(sub(vertices[1],vertices[0]),sub(vertices[2],vertices[0]));
      if(Math.hypot(...product)<1e-9)return; // Cone tips have no cap surface.
      let n=norm(product);
      const average=vertices.reduce((a,v)=>add(a,v),[0,0,0]).map(v=>v/vertices.length);
      if(center&&dot(n,sub(average,center))<0){vertices=vertices.slice().reverse();n=n.map(v=>-v);}
      this.faces.push({v:vertices,n,c:color,center:average,tag:this.tag,glow,layer:this.layer});
    }
    solid(vertices,indices,color,center=null,glow=false){
      center??=vertices.reduce((a,v)=>add(a,v),[0,0,0]).map(v=>v/vertices.length);
      for(const face of indices)this.face(face.map(i=>vertices[i]),color,center,glow);
    }
    box(x,y,z,w,h,d,color,angle=0,glow=false){
      const vs=[[-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,-h/2,d/2],[-w/2,-h/2,d/2],[-w/2,h/2,-d/2],[w/2,h/2,-d/2],[w/2,h/2,d/2],[-w/2,h/2,d/2]].map(v=>add(rotate(v,angle),[x,y,z]));
      this.solid(vs,[[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],color,[x,y,z],glow);
    }
    cylinder(x,y,z,rt,rb,h,sides,color,angle=0,glow=false){
      const vs=[];
      for(let layer=0;layer<2;layer++)for(let i=0;i<sides;i++){const a=angle+i*TAU/sides,r=layer?rt:rb;vs.push([x+Math.cos(a)*r,y+(layer?.5:-.5)*h,z+Math.sin(a)*r]);}
      const faces=[Array.from({length:sides},(_,i)=>i),Array.from({length:sides},(_,i)=>i+sides)];
      for(let i=0;i<sides;i++){const j=(i+1)%sides;faces.push([i,j,j+sides,i+sides]);}
      this.solid(vs,faces,color,[x,y,z],glow);
    }
    roof(x,y,z,w,d,h,color){
      const vs=[[-w/2,0,-d/2],[w/2,0,-d/2],[-w/2,0,d/2],[w/2,0,d/2],[0,h,-d/2],[0,h,d/2]].map(v=>add(v,[x,y,z]));
      this.solid(vs,[[0,1,4],[2,3,5],[0,2,5,4],[1,3,5,4],[0,1,3,2]],color,[x,y+h/3,z]);
    }
    ico(x,y,z,sx,sy,sz,color){
      const t=(1+Math.sqrt(5))/2;
      const vertices=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>{v=norm(v);return[x+v[0]*sx,y+v[1]*sy,z+v[2]*sz];});
      this.solid(vertices,[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]],color,[x,y,z]);
    }
    beam(a,b,w,h,color){const d=sub(b,a),len=Math.hypot(d[0],d[2]);this.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,len,h,w,color,Math.atan2(d[2],d[0]));}
    flat(points,y,color){const vertices=points.map(p=>[p[0],y,p[1]]);this.face(vertices,color,[points[0][0],y-1,points[0][1]]);}
  }
  class Camera {
    constructor(width,height){this.width=width;this.height=height;this.y=0;Object.assign(this,this.overview());this.panel=false;this.update();}
    overview(){return {x:-9,z:14,yaw:.58,pitch:.82,zoom:this.width<=700?.88:.94};}
    update(){
      const sy=Math.sin(this.yaw),cy=Math.cos(this.yaw),sp=Math.sin(this.pitch),cp=Math.cos(this.pitch);
      this.right=[cy,0,-sy];this.up=[-sy*sp,cp,-cy*sp];this.forward=[sy*cp,sp,cy*cp];
      this.mobile=this.width<=700;
      this.scale=Math.min((this.width-(this.mobile?35:210))/(this.mobile?105:126),(this.height-(this.mobile?125:120))/84)*this.zoom;
      this.cx=this.width*(this.mobile?.455:this.panel?.60:.57);
      this.cy=this.height*(this.mobile?(this.panel?.245:.55):.53);
    }
    project(v){const p=[v[0]-this.x,v[1]-this.y,v[2]-this.z];return[this.cx+dot(p,this.right)*this.scale,this.cy-dot(p,this.up)*this.scale,dot(p,this.forward)];}
    pan(dx,dy){
      // Move the camera opposite the pointer so the ground stays under the hand.
      // Screen Y points down; the horizontal forward axis projects downward.
      const across=-dx/this.scale,forward=-dy/(this.scale*Math.max(.1,Math.sin(this.pitch)));
      this.x=clamp(this.x+this.right[0]*across+Math.sin(this.yaw)*forward,-90,90);
      this.z=clamp(this.z+this.right[2]*across+Math.cos(this.yaw)*forward,-80,85);
    }
  }
  function makeNetwork(places,offshoreBridges=[]){
    const nodes=new Map(),bridges=[];
    const node=(id,x,z)=>{nodes.set(id,{id,x,z,next:[]});return id;};
    const edge=(a,b)=>{const aa=nodes.get(a),bb=nodes.get(b),dist=Math.hypot(aa.x-bb.x,aa.z-bb.z);aa.next.push([b,dist]);bb.next.push([a,dist]);};
    for(const place of places){for(let i=0;i<6;i++){const a=i*TAU/6;node(`${place.id}:${i}`,place.x+Math.cos(a)*10,place.z+Math.sin(a)*10);}for(let i=0;i<6;i++)edge(`${place.id}:${i}`,`${place.id}:${(i+1)%6}`);node(place.id,place.x,place.z+6.7);edge(place.id,`${place.id}:1`);edge(place.id,`${place.id}:2`);}
    for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++){
      const a=places[i],b=places[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
      if(len<30){const angle=(Math.atan2(dz,dx)+TAU)%TAU,ia=Math.round(angle/(TAU/6))%6,ib=(ia+3)%6;const aid=`${a.id}:${ia}`,bid=`${b.id}:${ib}`;edge(aid,bid);bridges.push({a:nodes.get(aid),b:nodes.get(bid),from:a.id,to:b.id});}
    }
    for(const [from,to] of offshoreBridges){
      edge(from,to);
      bridges.push({a:nodes.get(from),b:nodes.get(to),from:from.split(':')[0],to:to.split(':')[0]});
    }
    return {nodes,bridges};
  }
  function route(network,from,to){
    const dist=new Map([[from,0]]),prev=new Map(),pending=new Set([from]),closed=new Set();
    while(pending.size){let best=null,bestD=Infinity;for(const id of pending){if(dist.get(id)<bestD){bestD=dist.get(id);best=id;}}if(best===to)break;pending.delete(best);closed.add(best);for(const [next,d] of network.nodes.get(best).next){if(closed.has(next))continue;const nd=bestD+d;if(nd<(dist.get(next)??Infinity)){dist.set(next,nd);prev.set(next,best);pending.add(next);}}}
    if(!dist.has(to))throw new Error(`No walking route from ${from} to ${to}`);
    const ids=[to];while(ids[0]!==from)ids.unshift(prev.get(ids[0]));
    const points=ids.map(id=>network.nodes.get(id)),segments=[];let length=0;
    for(let i=0;i<points.length-1;i++){const a=points[i],b=points[i+1],len=Math.hypot(b.x-a.x,b.z-a.z);segments.push({a,b,len,start:length});length+=len;}
    return {points,segments,length,from,to};
  }
  function pointOnRoute(r,distance,lane=0){
    distance=clamp(distance,0,r.length);let s=r.segments.at(-1);for(const part of r.segments){if(distance<=part.start+part.len){s=part;break;}}
    const t=clamp((distance-s.start)/s.len,0,1),dx=(s.b.x-s.a.x)/s.len,dz=(s.b.z-s.a.z)/s.len;
    return {x:mix(s.a.x,s.b.x,t)-dz*lane,z:mix(s.a.z,s.b.z,t)+dx*lane,heading:-Math.atan2(dx,dz)};
  }
  function pointInPolygon(x,y,vertices){let inside=false;for(let i=0,j=vertices.length-1;i<vertices.length;j=i++){const a=vertices[i],b=vertices[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;}
  window.IslandCore={TAU,add,sub,dot,cross,norm,mix,clamp,rotate,random,Geometry,Camera,makeNetwork,route,pointOnRoute,pointInPolygon};
})();
