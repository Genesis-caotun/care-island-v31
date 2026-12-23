'use strict';
/* Original articulated miniature people, care van and sailboat. Units match the island paths. */
(() => {
  const {Geometry,rotate,add}=IslandCore,GROUND=1.05;
  const bodyCache=new Map();
  function ellipse(g,x,y,z,rx,rz,h,color,sides=8){
    const v=[];for(const yy of [y-h/2,y+h/2])for(let i=0;i<sides;i++){const a=i*Math.PI*2/sides;v.push([x+Math.cos(a)*rx,yy,z+Math.sin(a)*rz]);}
    const faces=[Array.from({length:sides},(_,i)=>i),Array.from({length:sides},(_,i)=>i+sides)];
    for(let i=0;i<sides;i++)faces.push([i,(i+1)%sides,(i+1)%sides+sides,i+sides]);g.solid(v,faces,color,[x,y,z]);
  }
  function liftFaces(g,faces,origin,angle,scale=1,tag=null){
    for(const f of faces)g.faces.push({...f,v:f.v.map(v=>add(rotate(v.map(n=>n*scale),angle),origin)),center:add(rotate(f.center.map(n=>n*scale),angle),origin),n:rotate(f.n,angle),tag});
  }
  function limb(g,x,y,z,w,length,depth,angle,color){
    const piece=new Geometry();piece.box(0,-length/2,0,w,length,depth,color);
    for(const f of piece.faces){const pose=v=>[v[0]+x,v[1]*Math.cos(angle)-v[2]*Math.sin(angle)+y,v[1]*Math.sin(angle)+v[2]*Math.cos(angle)+z];g.faces.push({...f,v:f.v.map(pose),center:pose(f.center),n:[f.n[0],f.n[1]*Math.cos(angle)-f.n[2]*Math.sin(angle),f.n[1]*Math.sin(angle)+f.n[2]*Math.cos(angle)]});}
  }
  function actorBody(person){
    const key=[person.color,person.skin,person.hair,person.hat,person.role].join(':');if(bodyCache.has(key))return bodyCache.get(key);
    const m=new Geometry(),uniform=person.role==='照顧團隊',volunteer=person.role.includes('義工'),shirt=person.color;
    // Slightly tapered, octagonal torso and an oversized faceted head.
    ellipse(m,0,1.39,0,.39,.25,.76,shirt);
    m.box(0,1.04,0,.6,.15,.4,'#6e8075');
    m.cylinder(0,1.87,0,.15,.15,.23,6,person.skin);
    m.ico(0,2.26,.015,.54,.55,.49,person.skin);
    // Hair is a sculpted crown, keeping the face visible from the front.
    const crown=[[-.46,2.43,-.22],[-.46,2.62,.18],[-.24,2.79,.29],[.24,2.79,.29],[.46,2.62,.18],[.46,2.43,-.22],[-.29,2.69,-.4],[.29,2.69,-.4]];
    m.solid(crown,[[0,1,2,6],[6,2,3,7],[7,3,4,5],[0,6,7,5],[1,4,3,2],[0,5,4,1]],person.hair,[0,2.6,0]);
    m.box(-.43,2.38,.05,.12,.32,.3,person.hair);m.box(.43,2.38,.05,.12,.32,.3,person.hair);
    // Eyes and a small warm nose read clearly when following a walker.
    m.box(-.16,2.28,.459,.065,.075,.034,'#434c43');m.box(.16,2.28,.459,.065,.075,.034,'#434c43');
    m.box(0,2.17,.49,.09,.09,.07,person.skin);
    m.box(0,2.075,.43,.12,.025,.028,'#a36f59');
    if(person.hat){ellipse(m,0,2.77,.015,.51,.46,.12,volunteer?'#ca9865':'#a6b291');ellipse(m,0,2.89,-.045,.36,.34,.2,volunteer?'#d6b17b':'#b5c29d');m.box(0,2.745,.47,.67,.055,.36,'#be9765');}
    if(uniform){
      m.box(0,1.63,.255,.47,.08,.035,'#7ba9a0');m.box(.18,1.42,.267,.14,.2,.035,'#628c84');m.box(.18,1.45,.29,.075,.06,.025,'#fff0cd');
    }else if(volunteer){
      for(const x of [-.24,.24])m.box(x,1.42,.25,.15,.6,.035,'#e2c791');
      m.box(-.24,1.4,.28,.13,.08,.03,'#f8edce');
    }else if(person.id%3===0){m.box(.17,1.37,.259,.16,.16,.035,'#ede2c4');}
    bodyCache.set(key,m.faces);return m.faces;
  }
  function actor(g,person,showCargo=true,emphasis=false){
    const m=new Geometry(),s=person.size||1,carrying=person.cargo&&showCargo,step=person.walking?Math.sin(person.step)*.57:0,bob=person.walking?Math.abs(Math.sin(person.step))*.035:0;
    m.faces.push(...actorBody(person));
    // Limbs pivot around the hips/shoulders; shoes and hands share those rotations.
    for(const side of [-1,1]){
      const a=step*side,x=side*.185;
      limb(m,x,1.05,0,.235,.95,.27,a,'#607c74');
      const shoeY=-.96*Math.cos(a),shoeZ=-.96*Math.sin(a);
      m.box(x,1.05+shoeY,shoeZ+.085,.29,.18,.43,'#e4dac1');
      const arm=carrying?-1.02:-a*.75,armX=side*.47;
      limb(m,armX,1.72,0,.23,.56,.27,arm,person.color);
      m.box(armX,1.72-.62*Math.cos(arm),-.62*Math.sin(arm),.21,.23,.22,person.skin);
    }
    if(carrying){
      m.box(0,1.23,.63,.79,.63,.7,'#c49667');m.box(0,1.55,.63,.14,.045,.72,'#f1d7a8');m.box(0,1.23,.987,.14,.61,.024,'#e5c698');m.box(.21,1.24,1,.17,.15,.024,'#f6e8c8');
    }
    const origin=[person.x,GROUND+bob,person.z];liftFaces(g,m.faces,origin,person.heading,s,`person:${person.id}`);
    const tag=g.tag,layer=g.layer;g.tag=null;g.layer=2;ellipse(g,person.x,GROUND+.035,person.z,.51*s,.44*s,.008,emphasis?'#ccb482':'#a5b59a',8);g.tag=tag;g.layer=layer;
  }
  let vanFaces=null;
  function makeVan(){
    const m=new Geometry(),cream='#f3ead5',teal='#7ba99c',glass='#779fa7',dark='#52665f';
    // An extruded side profile gives the hood, windshield and roof a real silhouette.
    const profile=[[-1.65,.46],[-1.65,1.72],[-1.3,1.98],[.7,1.98],[1.35,1.55],[1.72,1.45],[1.72,.46]];
    const vertices=[];for(const x of [-.9,.9])for(const [z,y] of profile)vertices.push([x,y,z]);
    const n=profile.length,indices=[Array.from({length:n},(_,i)=>i),Array.from({length:n},(_,i)=>i+n)];for(let i=0;i<n;i++)indices.push([i,(i+1)%n,(i+1)%n+n,i+n]);m.solid(vertices,indices,cream,[0,1.2,0]);
    m.box(0,.6,0,1.85,.3,3.3,teal);m.box(0,.4,0,1.6,.16,3.13,dark);
    // Glazing on all sides. The front glass follows the sloped cab.
    m.face([[-.75,1.91,.73],[.75,1.91,.73],[.75,1.57,1.24],[-.75,1.57,1.24]],glass,[0,1,0]);
    for(const side of [-1,1]){
      m.face([[side*.911,1.83,.08],[side*.911,1.83,.68],[side*.911,1.49,1.25],[side*.911,1.2,1.25],[side*.911,1.2,.08]],glass,[0,1,0]);
      m.box(side*.917,1.43,-.92,.035,.58,.86,glass);
      m.box(side*.93,1.1,.04,.035,1.28,.04,'#b5b9a1');m.box(side*.947,1.04,.42,.045,.06,.26,dark);
      m.box(side*.955,1.35,1.23,.18,.2,.3,teal);
      // Toy-like disc tires sit on the axle rather than rectangular wheel blocks.
      for(const z of [-1.05,1.02]){
        const wheel=new Geometry();wheel.cylinder(0,0,0,.37,.37,.2,10,dark);
        for(const f of wheel.faces){const p=v=>[side*.9+v[1],.4+v[0],z+v[2]];m.faces.push({...f,v:f.v.map(p),center:p(f.center),n:[f.n[1],f.n[0],f.n[2]]});}
        m.box(side*1.015,.4,z,.035,.24,.24,'#c5cdb7');
      }
      m.box(side*.93,.85,-.65,.03,.2,.85,'#e4ebd7');m.box(side*.953,.85,-.65,.024,.09,.45,teal);
    }
    m.box(0,1.35,-1.67,1.49,.55,.035,glass);m.box(0,1.05,-1.69,.045,1.25,.035,'#b8bda7');
    m.box(0,.65,1.744,.65,.15,.04,dark);m.box(0,.45,1.75,1.65,.12,.11,'#c5cbb5');
    for(const side of [-1,1]){m.box(side*.61,1.06,1.7,.31,.24,.05,'#ffe9b0',0,true);m.box(side*.7,.9,-1.69,.17,.31,.05,'#cc835e');}
    m.box(0,1.995,-.38,1.46,.06,1.55,'#e1dbc3');
    m.box(0,.53,-1.73,.43,.16,.035,'#e7d8b5');return m.faces;
  }
  function vehicle(g,van){vanFaces??=makeVan();liftFaces(g,vanFaces,[van.x,GROUND+.015,van.z],van.heading,1,'van');}
  let boatFaces=null;
  function makeBoat(){
    const m=new Geometry(),hull=[[-.85,.12,-1.7],[.85,.12,-1.7],[.95,.12,.85],[0,.12,2.05],[-.95,.12,.85],[-.52,-.48,-1.4],[.52,-.48,-1.4],[.58,-.48,.65],[0,-.48,1.45],[-.58,-.48,.65]];
    m.solid(hull,[[0,1,2,3,4],[5,9,8,7,6],[0,5,6,1],[1,6,7,2],[2,7,8,3],[3,8,9,4],[4,9,5,0]],'#c17f59',[0,-.15,0]);
    m.box(0,.18,-.35,1.5,.12,2.9,'#e4ca9b');m.box(0,.38,-.6,.9,.35,.85,'#f3e9cf');m.box(0,.58,-.6,.96,.1,.95,'#80a39b');
    m.cylinder(0,2.33,.35,.045,.06,4.4,6,'#947e5e');
    m.face([[0,.55,.46],[0,4.53,.46],[0,.62,2.23]],'#fff0ca',[-1,2,1]);
    m.face([[.02,.55,.46],[.02,4.53,.46],[.02,.62,2.23]],'#f5dfb2',[1,2,1]);
    m.face([[0,1.08,.25],[0,4.08,.25],[0,1.08,-1.7]],'#d79b6b',[-1,2,0]);
    m.face([[.02,1.08,.25],[.02,4.08,.25],[.02,1.08,-1.7]],'#e2b383',[1,2,0]);
    m.box(0,.5,1.2,.06,.06,2.05,'#a78d65');m.box(0,.78,-.6,.06,.06,2.0,'#a78d65');
    // A pennant and an inset stripe reinforce the crafted wooden toy feeling.
    m.face([[0,4.5,.35],[0,4.17,.35],[0,4.36,-.25]],'#6f9f93',[-1,4,0]);
    for(const side of [-1,1])m.box(side*.8,.03,-.5,.04,.09,2.15,'#f2d9aa');
    return m.faces;
  }
  function sailboat(g,time){boatFaces??=makeBoat();const t=time*.055;liftFaces(g,boatFaces,[-52+Math.sin(t)*7,-.55+Math.sin(time*1.5)*.065,19+Math.cos(t)*3],-.22+Math.sin(t)*.09);}
  window.CareLifeModels={actor,vehicle,sailboat};
})();
