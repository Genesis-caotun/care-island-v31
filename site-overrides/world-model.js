'use strict';
/* All buildings, trees, bridges and people are original, editable 3D geometry. */
(() => {
  const {Geometry,TAU,random,makeNetwork}=IslandCore;
  const GROUND=1.05;
  const AXIAL={care:[0,0],home:[1,-1],family:[0,-1],supply:[1,0],invoice:[-1,1],volunteer:[0,1],education:[-1,0],corporate:[1,1]};
  const MUSEUM_ISLAND={x:-48,z:44};
  const grass=['#b9cd9c','#c5d6a6','#d1d9ad','#cfcca1','#dfd2a7','#c6d1a0','#b9cfaa','#bad0a0','#d0d7b0'];
  const {tree,bench,flowers,lamp,bridge,sign,terrain,hedge,rock}=CareGardenModels;
  const {building}=CareBuildingModels;
  const {actor,vehicle,sailboat}=CareLifeModels;
  function build(content){
    const rand=random(70422),g=new Geometry(),lamps=[];g.layer=0;
    const places=content.places.map((place,i)=>{
      if(place.id==='museum')return {...place,...MUSEUM_ISLAND,grass:grass[i]};
      const [q,r]=AXIAL[place.id];
      return {...place,x:28.8*(q+r/2),z:24.9415*r,grass:grass[i]};
    });
    const network=makeNetwork(places,[['invoice:2','museum:0']]);
    // A distant, imagined Nantou hillside. It contains no additional service locations.
    g.flat([[-180,-150],[180,-150],[180,-77],[115,-65],[75,-71],[30,-62],[-15,-73],[-75,-65],[-180,-83]],.25,'#c4d0b5');
    for(let i=0;i<20;i++){const x=-190+i*21,z=-94-rand()*23;g.cylinder(x,10+rand()*6,z,0,17+rand()*8,24+rand()*17,5,i%2?'#a0b397':'#92a78c',rand());}
    for(let i=0;i<60;i++){const x=-160+rand()*320,z=-72-rand()*46;tree(g,x,z,.7+rand()*1.1,true);}
    for(const place of places){
      g.tag=place.id;g.layer=1;const {x,z}=place;
      terrain(g,x,z,place.grass);
      g.layer=2;for(let i=0;i<6;i++){const a=i*TAU/6,b=(i+1)*TAU/6;g.beam([x+Math.cos(a)*10,GROUND+.015,z+Math.sin(a)*10],[x+Math.cos(b)*10,GROUND+.015,z+Math.sin(b)*10],1.45,.035,'#eee9d5');}
      for(const i of [1,2]){const a=i*TAU/6;g.beam([x,GROUND+.023,z+6.7],[x+Math.cos(a)*10,GROUND+.023,z+Math.sin(a)*10],1.25,.04,'#eee9d5');}
      // Cached ground shadow, then depth-sorted garden props.
      g.cylinder(x+.8,GROUND+.007,z-1.3,6,6,.008,10,'#adba91');
      g.layer=3;
      hedge(g,x,z-7.2,9);
      for(const side of [-1,1])flowers(g,x+side*7.5,z+.3,1.8);
      for(let k=0;k<5;k++){
        const a=(k+.4)*TAU/6;
        rock(g,x+Math.cos(a)*12,z+Math.sin(a)*12,.45);
      }
      g.layer=3;for(let i=0;i<7;i++){const angle=(i+.45)*TAU/7,xx=x+Math.cos(angle)*11.3,zz=z+Math.sin(angle)*11.3;tree(g,xx,zz,.7+rand()*.35,i%4===0);}
      building(g,place);
      bench(g,x-6.8,z+4.8,-.2);bench(g,x+5.9,z+6.6,.3);
      lamp(g,x-5.1,z+7.4,lamps);lamp(g,x+7.4,z+2.5,lamps);
      // A tiny wayfinding sign and paving stones at each entrance.
      sign(g,x+3.4,z+5,place.color);
      for(let k=0;k<4;k++)g.box(x-.6+(k%2)*1.2,GROUND+.055,z+3.4+Math.floor(k/2)*.9,1.05,.06,.7,'#f1e5cb');
      g.tag=null;
    }
    for(const item of network.bridges)bridge(g,item.a,item.b);
    // Small wooded islets frame the care network without adding service locations.
    g.tag=null;g.layer=1;
    for(const [xx,zz,rr] of [[-62,-12,6],[68,-28,5.5],[16,68,6.3],[-30,-51,5]]){
      g.cylinder(xx,-1.0,zz,rr,rr*.91,1.5,8,'#d7c7a6');
      g.cylinder(xx,-.18,zz,rr*.94,rr*.94,.2,8,'#e9dfc0');
      g.cylinder(xx,-.04,zz,rr*.79,rr*.79,.13,8,'#bacb9c');
      g.layer=3;tree(g,xx-1.6,zz,.8);tree(g,xx+1.8,zz+.6,.64,true);g.layer=1;
    }
    return {faces:g.faces,places,network,lamps,ground:GROUND};
  }
  window.IslandModel={build,actor,vehicle,sailboat,GROUND};
})();
