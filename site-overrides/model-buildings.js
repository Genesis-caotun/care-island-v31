'use strict';
/* Original care-island architectural miniatures. Units share the scene's metre-like grid. */
(() => {
  const Y=1.05, {Geometry}=IslandCore;
  const C={plaster:'#f5edda',trim:'#fff8e9',stone:'#d8cdb4',timber:'#ac7752',dark:'#48645d',glass:'#84b8bb',glassShade:'#659caa',terra:'#cf7956',sage:'#8eac89',ink:'#3e675e',cream:'#e8d1a0'};
  function slab(g,x,z,w,d,y=0,h=.2,color=C.stone){g.box(x,Y+y+h/2,z,w,h,d,color);}
  function block(g,x,z,w,d,h,color=C.plaster,y=0){g.box(x,Y+y+h/2,z,w,h,d,color);}
  function pane(g,x,z,w=1,h=1,y=1.4,side=false){
    if(side){g.box(x,Y+y,z,.10,h+.2,w+.2,C.trim);g.box(x+.065,Y+y,z,.035,h,w,C.glassShade,0,true);g.box(x+.09,Y+y,z,.04,.055,w,C.trim);}
    else{g.box(x,Y+y,z,w+.2,h+.2,.11,C.trim);g.box(x,Y+y,z+.07,w,h,.035,C.glass,0,true);g.box(x,Y+y,z+.10,.06,h,.035,C.trim);g.box(x,Y+y,z+.10,w,.055,.035,C.trim);g.box(x,Y+y-h*.5-.14,z+.13,w+.38,.14,.4,C.stone);}
  }
  function door(g,x,z,y=0,w=1.2,h=2.15){
    g.box(x,Y+y+h/2,z,w+.24,h+.18,.16,C.trim);g.box(x,Y+y+h/2,z+.10,w,h,.07,C.dark);
    g.box(x,Y+y+h*.65,z+.15,w*.7,h*.44,.035,C.glass,0,true);g.box(x+w*.31,Y+y+h*.43,z+.21,.07,.12,.07,'#e8bf76');
  }
  function roof(g,x,z,w,d,h,color=C.terra,base=3){
    slab(g,x,z,w+.5,d+.5,base-.13,.20,C.trim);g.roof(x,Y+base,z,w+.8,d+.8,h,color);
    g.box(x,Y+base+h+.05,z,.20,.17,d+.9,color);
    for(const side of [-1,1])g.box(x+side*(w/2+.3),Y+base-.13,z,.15,.16,d+.5,C.timber);
  }
  function flatRoof(g,x,z,w,d,y,color=C.sage){
    slab(g,x,z,w+.55,d+.55,y,.24,C.trim);slab(g,x,z,w-.3,d-.3,y+.24,.09,color);
    for(const side of [-1,1]){g.box(x+side*(w/2+.16),Y+y+.43,z,.13,.48,d+.5,C.trim);g.box(x,Y+y+.43,z+side*(d/2+.16),w+.4,.48,.13,C.trim);}
  }
  function steps(g,x,z,w=2.5){slab(g,x,z,w,1.2,0,.13);slab(g,x,z-.22,w,.8,.13,.13,C.trim);}
  function canopy(g,x,z,w,d,y,color){slab(g,x,z,w,d,y,.18,color);for(const side of [-1,1])g.box(x+side*(w/2-.15),Y+y/2,z+d/2-.15,.11,y,.11,C.timber);}
  function badge(g,x,z,y,color,kind='leaf'){
    g.box(x,Y+y,z,1.55,1.05,.15,color);const zz=z+.10;
    if(kind==='leaf'){g.box(x,Y+y,zz,.07,.66,.045,C.trim);g.ico(x-.22,Y+y+.06,zz,.28,.15,.07,'#e6e9b9');g.ico(x+.20,Y+y+.25,zz,.27,.15,.07,'#e6e9b9');}
    else if(kind==='heart'){g.ico(x-.18,Y+y+.13,zz,.25,.26,.08,C.trim);g.ico(x+.18,Y+y+.13,zz,.25,.26,.08,C.trim);g.face([[x-.4,Y+y+.12,zz+.03],[x,Y+y-.39,zz+.03],[x+.4,Y+y+.12,zz+.03]],C.trim,[x,Y+y,z]);}
    else if(kind==='book'){g.box(x-.23,Y+y,zz,.4,.57,.07,C.trim,-.1);g.box(x+.23,Y+y,zz,.4,.57,.07,C.cream,.1);}
    else{for(let i=0;i<3;i++)g.box(x,Y+y+.22-i*.23,zz,.73,.065,.04,C.trim);}
  }
  function planter(g,x,z,w=2,y=0){slab(g,x,z,w,.75,y,.5,'#c08f70');slab(g,x,z,w-.12,.62,y+.5,.05,'#80946c');for(const side of [-1,1])g.ico(x+side*w*.25,Y+y+.85,z,w*.30,.5,.46,'#9db27c');}
  function solar(g,x,z,y,w=2.6){g.box(x,Y+y,z,w,.12,1.4,'#536f7b');for(let i=0;i<4;i++)g.box(x-w/2+.17+i*w/4,Y+y+.075,z,.035,.02,1.36,'#b2c6c4');g.box(x,Y+y+.075,z,w,.02,.04,'#b2c6c4');}
  function house(g,x,z,w,d,h,color){slab(g,x,z,w+.5,d+.5,0,.2);block(g,x,z,w,d,h);roof(g,x,z,w,d,1.7,color,h);door(g,x,z+d/2+.04);for(const side of [-1,1])pane(g,x+side*w*.31,z+d/2+.05,.85,.95,1.7);pane(g,x+w/2+.06,z,.8,.95,1.7,true);}
  const definitions=[
    {id:'care',title:'植物人安養院',note:'雙翼安養院・採光中庭・屋頂療癒花園',color:'#789b7b'},
    {id:'home',title:'到宅服務據點',note:'綠屋頂服務據點・雨庇・出勤裝備',color:'#679e99'},
    {id:'family',title:'家庭支持屋',note:'雙棟暖色小屋・連廊・家庭庭院',color:'#cd8867'},
    {id:'supply',title:'物資補給所',note:'斜頂倉庫・裝卸雨棚・分類物資',color:'#c48d5c'},
    {id:'invoice',title:'發票小舖',note:'條紋雨棚・愛心發票箱・展示櫥窗',color:'#c39d54'},
    {id:'volunteer',title:'義工集合所',note:'開放木構涼亭・集合桌・義工背心',color:'#b77758'},
    {id:'education',title:'生命教育館',note:'書本形屋頂・通透展廊・故事角',color:'#739bab'},
    {id:'museum',title:'植物人照顧故事館',note:'紅瓦白牆・紅門・故事庭院（原創暫用建築）',color:'#bc725b'},
    {id:'corporate',title:'企業共好園',note:'綠建築・太陽能板・共好溫室',color:'#85a378'}
  ];
  function building(g,place){
    const x=place.x,z=place.z;const oldLayer=g.layer;g.layer=3;
    switch(place.id){
      case 'museum':{
        slab(g,x,z-1,10.4,8,0,.24);block(g,x,z-1.4,9.2,6.2,3.6,'#f3eddb');
        roof(g,x,z-1.4,9.2,6.2,2.1,'#b55e46',3.6);
        for(const side of [-1,1]){pane(g,x+side*2.8,z+1.76,1.4,1.55,2);g.box(x+side*3.95,Y+1.7,z+1.84,.16,3.4,.2,C.trim);}
        g.box(x,Y+1.3,z+1.9,1.6,2.6,.14,'#a24f3f');g.box(x+.52,Y+1.3,z+2.02,.09,.12,.07,'#e3c080');
        canopy(g,x,z+2.5,4.2,1.7,3.1,'#b97558');badge(g,x,z+1.94,4,'#657e60','book');
        steps(g,x,z+3.3,3.6);planter(g,x-4.6,z+3.2,2);planter(g,x+4.6,z+3.2,2);
        g.box(x-5.3,Y+.7,z+1.6,.14,1.4,.14,C.timber);g.box(x-5.3,Y+1.4,z+1.6,1.2,.9,.12,'#b67154');
        break;
      }

      case 'care':{
        slab(g,x,z-1,10,7.9,0,.22);block(g,x-3.35,z-1.8,2.8,5.7,5.5);block(g,x+3.35,z-1.8,2.8,5.7,5.5);block(g,x,z-3.3,4.2,2.7,5.1);
        flatRoof(g,x-3.35,z-1.8,2.8,5.7,5.5);flatRoof(g,x+3.35,z-1.8,2.8,5.7,5.5);flatRoof(g,x,z-3.3,4.2,2.7,5.1);
        for(const side of [-1,1])for(const yy of [1.5,3.7]){pane(g,x+side*3.35,z+1.08,1.35,1.25,yy);for(const zz of [-3.3,-1.2])pane(g,x+4.81,z+zz,.9,1.25,yy,true);}
        block(g,x,z-.1,3.8,3.5,2.8,'#e3e8d3');door(g,x,z+1.7,0,1.6,2.25);canopy(g,x,z+2.6,4.4,2.2,2.6,C.sage);badge(g,x,z+1.84,3.45,'#7c9d7a');steps(g,x,z+3.6,3.8);
        planter(g,x-3.3,z-2.8,1.8,5.75);planter(g,x+3.3,z-2.8,1.8,5.75);solar(g,x,z-3.3,5.6,2.5);
        for(const side of [-1,1]){g.box(x+side*2.8,Y+.5,z+2.9,.10,.8,2.3,'#97a59b');planter(g,x+side*4.2,z+2.5,1.4);}
        break;
      }
      case 'home':{
        house(g,x-1.7,z-1.8,5.7,5.2,3.3,'#70a498');block(g,x+3,z-1.5,3,4.6,2.7,'#e3e8d3');flatRoof(g,x+3,z-1.5,3,4.6,2.7,'#a8bd97');pane(g,x+3,z+.84,1.5,1.1,1.6);
        canopy(g,x-.5,z+1.7,5.8,1.6,2.7,'#8caf9a');badge(g,x-1.7,z+.91,3.5,'#648f85','heart');steps(g,x-1.7,z+3);g.box(x+3.4,Y+.55,z+2,1.8,1.1,1.2,'#eee5cf');g.box(x+3.4,Y+1.13,z+2,1.9,.13,1.3,'#c78864');
        planter(g,x-4.8,z+1.9,1.4);solar(g,x+3,z-1.5,3.08,1.8);break;
      }
      case 'family':{
        house(g,x-2.7,z-2.2,4.6,4.8,3,'#ce805c');house(g,x+2.8,z-1.7,4,4.2,2.7,'#dcad63');
        canopy(g,x,z+1.3,2.5,1.7,2.25,'#93aa87');badge(g,x,z+2.2,2.3,'#be805f','heart');
        for(let i=0;i<7;i++)g.box(x-4.5+i*.48,Y+.4,z+3.6,.22,.8,.16,'#f6eed8');g.box(x-3,Y+.52,z+3.6,3.6,.09,.12,'#f6eed8');
        planter(g,x+3.8,z+2.5,1.9);g.cylinder(x+.8,Y+.7,z+3.2,1.1,1.1,.13,8,C.timber);g.cylinder(x+.8,Y+.32,z+3.2,.1,.16,.64,6,C.dark);break;
      }
      case 'supply':{
        slab(g,x,z-1.5,9.5,7.7,0,.2);block(g,x-.5,z-2.1,8,5.4,3.8,'#e3cfa7');roof(g,x-.5,z-2.1,8,5.4,1.7,'#bd7e59',3.8);
        g.box(x-.8,Y+1.55,z+.66,3.2,3.1,.12,'#87a6a0');for(let i=0;i<8;i++)g.box(x-.8,Y+.3+i*.36,z+.75,3.15,.045,.035,'#d1dbcb');
        door(g,x+2.3,z+.69,0,1,2.1);pane(g,x-3.1,z+.69,1,1.1,2.3);badge(g,x-.8,z+.8,3.5,'#ae7c51','lines');
        canopy(g,x,z+2.2,8.7,2.3,3.15,'#9bb4a4');slab(g,x,z+1.9,7.8,2.4,0,.32,'#c7ba9d');
        for(const [dx,dz] of [[4.7,-1.8],[4.7,.4],[-3.2,2]]){
          if(window.CareGardenModels){CareGardenModels.pallet(g,x+dx,Y,z+dz);CareGardenModels.parcel(g,x+dx,Y+.2,z+dz,.8);}
        }break;
      }
      case 'invoice':{
        slab(g,x,z-1.1,8.6,6.4);block(g,x,z-1.9,7.2,4.8,3.5,'#f1dfb9');roof(g,x,z-1.9,7.2,4.8,1.8,'#c3a064',3.5);
        pane(g,x-1.9,z+.56,1.9,1.65,1.6);door(g,x+.8,z+.57,0,1.15,2.25);pane(g,x+2.5,z+.57,.8,1.2,1.8);
        for(let i=0;i<10;i++){const xx=x-3.6+i*.8;slab(g,xx,z+1.7,.8,2.5,2.75,.16,i%2?'#f4e9cf':'#8ca38b');g.box(xx,Y+2.6,z+2.94,.79,.24,.10,i%2?'#f4e9cf':'#8ca38b');}
        for(const side of [-1,1])g.box(x+side*3.55,Y+1.4,z+2.8,.10,2.8,.10,C.timber);
        badge(g,x,z+.65,3.65,'#b68c48','heart');g.cylinder(x+5,Y+.82,z+2.2,.62,.62,1.6,10,'#87a78c');g.cylinder(x+5,Y+1.68,z+2.2,.7,.7,.14,10,'#f0dcac');g.box(x+5,Y+1.79,z+2.2,.65,.035,.13,'#506c5e');g.box(x+5,Y+1,z+2.83,.62,.54,.035,'#f9f0d9');
        planter(g,x-4.5,z+1.8,1.2);break;
      }
      case 'volunteer':{
        slab(g,x,z-1,9.4,7.3,0,.22,'#d5bd96');
        for(const xx of [-3.8,3.8])for(const zz of [-3.7,1.7]){g.box(x+xx,Y+1.75,z+zz,.22,3.5,.22,C.timber);g.box(x+xx,Y+.28,z+zz,.38,.56,.38,C.stone);}
        const peak=[x,Y+5.7,z-1],corners=[[-4.5,-4.4],[4.5,-4.4],[4.5,2.4],[-4.5,2.4]];
        // Four hip-roof panels, with alternating clay and cream facets.
        for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4];g.face([[x+a[0],Y+3.5,z+a[1]],[x+b[0],Y+3.5,z+b[1]],peak],i%2?'#d7996b':'#edc392',[x,Y+2,z-1]);g.beam([x+a[0],Y+3.48,z+a[1]],[x+b[0],Y+3.48,z+b[1]],.19,.18,C.timber);}
        g.cylinder(x,Y+5.84,z-1,.10,.14,.45,6,C.timber);
        g.box(x,Y+.9,z-1,4.4,.2,1.6,'#c69767');for(const side of [-1,1]){g.box(x+side*1.65,Y+.42,z-1,.18,.85,1.25,C.dark);g.box(x,Y+.47,z-1+side*1.4,4.4,.18,.5,'#c69767');}
        g.box(x-3,Y+1.5,z-3.4,1.8,1.3,.15,'#557d6a');for(let i=0;i<3;i++)g.box(x-3,Y+1.8-i*.3,z-3.3,1.2,.08,.04,'#f5e9cd');
        g.cylinder(x+5,Y+2.5,z,.06,.09,5,6,C.timber);g.box(x+5.8,Y+4.2,z,1.6,1,.06,'#bf7855');badge(g,x+5.8,z+.08,4.2,'#bf7855','heart');break;
      }
      case 'education':{
        slab(g,x,z-1.3,10.1,7.5);block(g,x,z-1.9,9,5.7,3.7,'#e7e5d0');
        for(const xx of [-3,-1.4,.2,1.8,3.4])pane(g,x+xx,z+1.01,1.1,2.25,1.8);
        // An open-book roof: two pitched pages and a dark central spine.
        g.roof(x-2.4,Y+3.7,z-1.9,5.1,6.4,1.5,'#7a9d9e');g.roof(x+2.4,Y+3.7,z-1.9,5.1,6.4,1.5,'#9cb9b2');g.box(x,Y+3.85,z-1.9,.17,.22,6.5,'#5b7d80');
        door(g,x,z+1.15,0,1.4,2.5);badge(g,x,z+1.29,3.2,'#658e9a','book');steps(g,x,z+2.7,4.5);
        for(let i=0;i<3;i++){g.box(x-4.6,Y+.5+i*.25,z+2.6,1.5,.24,1.1,['#c38b65','#e5c274','#82a797'][i]);g.box(x-4.6,Y+.52+i*.25,z+3.18,1.22,.13,.035,C.trim);}
        planter(g,x+4.4,z+2.9,1.6);break;
      }
      case 'corporate':{
        slab(g,x,z-1.3,10.6,7.2);block(g,x-2.4,z-2,4.8,5.3,4.7,'#e5e7d1');flatRoof(g,x-2.4,z-2,4.8,5.3,4.7,'#afc19a');
        for(const yy of [1.4,3.3])for(const xx of [-3.5,-1.4])pane(g,x+xx,z+.7,1.2,1.2,yy);door(g,x-2.4,z+.83,0,1.2,2.1);solar(g,x-2.4,z-2.3,5.2,3.5);badge(g,x-2.4,z+.84,4.55,'#769572');
        block(g,x+2.9,z-1.6,4.2,5,2.9,'#a7c4b6');roof(g,x+2.9,z-1.6,4.2,5,1.8,'#bdd6c5',2.9);
        for(const xx of [1.4,2.9,4.4]){g.box(x+xx,Y+1.6,z+.94,.12,2.6,.10,C.trim);if(xx!==2.9)pane(g,x+xx,z+.97,.9,1.7,1.6);}
        g.box(x+2.9,Y+2.8,z+.96,4.2,.12,.12,C.trim);planter(g,x+2.9,z+2,3.6);for(const xx of [1.5,2.9,4.3])g.ico(x+xx,Y+1.3,z+2,.45,.65,.5,'#8aa774');
        steps(g,x-2.4,z+2,2.8);break;
      }
    }
    g.layer=oldLayer;
  }
  function asset(id){const g=new Geometry();g.tag=id;building(g,{id,x:0,z:0});return g;}
  window.CareBuildingModels={building,asset,definitions};
})();
