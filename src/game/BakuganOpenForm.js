// Season-one Bakugan Open Ball Form roster patch.
// Each entry has a dedicated silhouette recipe. Geometry is original procedural
// game geometry built from the shared mechanical sphere primitive; it is not
// presented as a scanned or exact anime/toy mesh.
import { GameRenderer } from "./GameRenderer.js";

const ROSTER = {
  "Infinity Dragonoid": "dragon",
  "Tigrerra": "tiger",
  "Blade Tigrerra": "blade-tiger",
  "Preyas": "aquatic",
  "Gorem": "golem",
  "Skyress": "phoenix",
  "Hydranoid": "hydra",
  "Reaper": "reaper",
  "Gargonoid": "gargoyle",
  "Serpenoid": "serpent",
  "Rattleoid": "serpent",
  "Falconeer": "falcon",
  "Siege": "knight",
  "Robotallion": "robot",
  "Mantris": "mantis",
  "Wormquake": "worm",
  "Ravenoid": "raven",
  "Centipoid": "centipede",
  "Fear Ripper": "reaper",
  "Saurus": "dinosaur",
  "Griffon": "griffin",
  "Juggernoid": "turtle",
  "Laserman": "robot",
  "Tuskor": "mammoth",
  "Hynoid": "wolf",
  "El Condor": "condor",
  "Stinglash": "scorpion",
  "Terrorclaw": "crab",
  "Bee Striker": "wasp",
  "Limulus": "horseshoe-crab",
  "Warius": "knight",
  "Monarus": "butterfly",
  "Harpus": "harpy",
  "Cycloid": "cyclops",
  "Manion": "beast",
  "Fourtress": "fortress",
  "Tentaclear": "octopus",
  "Sirenoid": "mermaid",
  "Delta Dragonoid": "dragon",
  "Dual Hydranoid": "hydra",
  "Naga": "serpent-dragon",
  "Wavern": "celestial-dragon",
  "Dragonoid": "dragon",
  "Riper": "reaper"
};

const C = {
  dark:[.105,.12,.16], metal:[.48,.53,.58], gold:[.94,.69,.19],
  pale:[.86,.84,.69], glow:[.28,.88,1], black:[.045,.055,.07]
};

function drawForm(renderer, species, x, z, yaw, primary, secondary, vp, attack=0, scale=1) {
  const c=Math.cos(yaw), s=Math.sin(yaw);
  const p=(lx,ly,lz,sx,sy,sz,color=primary,metal=.28)=>{
    const wx=x+lx*c+lz*s, wz=z-lx*s+lz*c;
    renderer.draw(renderer.sphere,
      new Float32Array([sx*scale,0,0,0, 0,sy*scale,0,0, 0,0,sz*scale,0, wx,.02+ly*scale,wz,1]),
      color,vp,{roughness:.34,metallic:metal});
  };
  const pair=(fn)=>{fn(-1);fn(1);};
  const body=(w=.34,h=.42,d=.27,col=primary)=>p(0,.70,0,w,h,d,col,.36);
  const head=(w=.23,h=.24,d=.22,col=primary)=>p(0,1.22,.10,w,h,d,col,.32);
  const arms=(col=C.metal)=>pair(side=>p(side*.43,.72,.02,.13,.34,.14,col,.48));
  const legs=(col=primary)=>pair(side=>{p(side*.20,.26,.02,.15,.28,.16,col,.34);p(side*.20,.10,.10,.18,.09,.22,secondary,.3);});
  const wings=(col=secondary,span=.85)=>pair(side=>{
    p(side*.48,.98,-.10,.17,.48,.10,C.metal,.55);
    p(side*span,1.17,-.16,.43,.38,.075,col,.35);
    p(side*(span+.16),.88,-.10,.27,.20,.07,col,.32);
  });
  const horns=(col=C.gold)=>pair(side=>p(side*.14,1.55,.02,.055,.20,.055,col,.55));
  const tail=(col=secondary,len=4)=>{for(let i=0;i<len;i++)p(0,.42-i*.045,-.34-i*.18,.095-i*.012,.095-i*.012,.15,col,.35);};
  const eyes=(col=C.glow,y=1.27,z=.30)=>pair(side=>p(side*.13,y,z,.045,.045,.025,col,.6));

  switch(ROSTER[species]??"humanoid") {
    case "dragon":
      body(.34,.40,.30); p(0,.78,.28,.29,.24,.20,secondary,.38); head(.22,.22,.25);
      p(0,1.15,.35,.15,.10,.18,C.gold,.5); horns(); wings(primary,1.02);
      arms(primary); legs(primary); tail(secondary,5); eyes(C.gold,1.27,.31); break;
    case "tiger": case "blade-tiger": case "wolf": case "beast":
      p(0,.57,0,.46,.31,.65,primary,.34);p(0,.91,.43,.28,.25,.30,primary,.32);
      p(0,.80,.66,.20,.12,.18,secondary,.3);
      pair(side=>{p(side*.33,.28,.34,.13,.25,.14,secondary);p(side*.33,.28,-.38,.13,.25,.14,primary);p(side*.18,1.06,.40,.07,.17,.07,secondary);});
      tail(secondary,3); eyes(C.gold,.92,.66);
      if(ROSTER[species]==="blade-tiger") pair(side=>p(side*.58,.83,.12,.075,.36,.055,C.gold,.6));
      break;
    case "phoenix": case "falcon": case "raven": case "condor": case "griffin": case "harpy":
      p(0,.76,0,.28,.36,.28,primary,.35);p(0,1.15,.12,.22,.22,.22,primary,.32);
      wings(secondary,1.05);p(0,1.10,.38,.07,.08,.28,C.gold,.5);
      legs(C.metal);tail(secondary,3);eyes(C.gold,1.19,.30);
      if(ROSTER[species]==="griffin") p(0,.48,-.22,.35,.24,.34,C.gold,.32);
      break;
    case "hydra":
      body(.43,.34,.42);p(0,.48,-.08,.38,.22,.32,secondary,.35);legs(primary);
      for(let i=0;i<3;i++){const side=i-1;p(side*.25,1.00,.28+Math.abs(side)*.02,.16,.17,.20,primary,.32);p(side*.25,1.00,.47,.045,.045,.025,C.gold,.6);p(side*.25,1.10,.29,.045,.12,.045,secondary,.4);}
      tail(secondary,5);break;
    case "serpent": case "worm": case "serpent-dragon":
      for(let i=0;i<8;i++){const a=i/7*1.65;p(Math.sin(a)*.35,.35+i*.075,Math.cos(a)*.26,.15,.15,.20-i*.012,primary,.32);}
      p(0,1.02,.66,.23,.18,.28,primary,.32);eyes(C.gold,1.06,.88);
      if(ROSTER[species]==="serpent-dragon"){wings(secondary,.78);horns();}
      tail(secondary,2);break;
    case "aquatic": case "mermaid":
      body(.34,.43,.25);head(.24,.23,.22,secondary);arms(secondary);
      pair(side=>p(side*.48,.72,0,.28,.11,.08,secondary,.32));
      p(0,.35,-.42,.16,.22,.38,secondary,.35);p(0,.18,-.66,.25,.08,.20,primary,.32);
      eyes(C.glow,1.26,.31);
      if(ROSTER[species]==="mermaid") pair(side=>p(side*.30,1.05,-.08,.08,.26,.08,C.gold,.5));
      break;
    case "golem":
      body(.50,.52,.34);p(0,1.30,.02,.35,.28,.30,primary,.5);arms(primary);
      pair(side=>{p(side*.22,.24,0,.20,.28,.20,C.metal,.65);p(side*.20,.12,.12,.22,.10,.24,secondary,.45);});
      p(0,.72,.34,.28,.20,.08,secondary,.5);eyes(C.gold,1.34,.27);break;
    case "reaper": case "gargoyle":
      body(.30,.42,.24);head(.22,.24,.20);arms(C.metal);legs(primary);
      wings(ROSTER[species]==="gargoyle"?primary:C.dark,1.0);
      pair(side=>p(side*.62,.70,.18,.08,.42,.06,C.metal,.6));
      horns();p(0,.45,-.28,.16,.26,.14,C.dark,.3);eyes(C.glow,1.28,.30);break;
    case "robot": case "knight": case "cyclops":
      body(.35,.42,.29);head(.25,.26,.22,secondary);arms(C.metal);legs(C.metal);
      p(0,.75,.30,.25,.20,.07,C.gold,.65);
      pair(side=>p(side*.34,1.02,.03,.12,.13,.12,C.metal,.65));
      if(ROSTER[species]==="cyclops")p(0,1.25,.31,.09,.08,.035,C.glow,.7);
      else horns(C.gold);break;
    case "mantis": case "wasp": case "butterfly": case "centipede":
      body(.28,.38,.24);head(.22,.20,.20,secondary);
      pair(side=>{p(side*.48,.82,.08,.34,.08,.10,C.metal,.55);p(side*.66,.53,.10,.30,.07,.08,primary,.45);p(side*.40,.27,-.10,.09,.25,.09,C.metal,.55);});
      if(ROSTER[species]==="butterfly") wings(secondary,1.05);
      if(ROSTER[species]==="wasp") {p(0,.45,-.45,.12,.13,.35,primary);tail(C.gold,2);}
      if(ROSTER[species]==="centipede") for(let i=0;i<6;i++)p(0,.30,-.30-i*.17,.14,.12,.14,primary,.35);
      p(0,1.42,.18,.05,.22,.05,C.gold,.5);break;
    case "scorpion":
      body(.34,.34,.40);head(.22,.18,.24);pair(side=>{p(side*.45,.45,0,.09,.28,.09,C.metal,.6);p(side*.62,.52,.10,.22,.07,.08,primary);});
      tail(secondary,5);p(0,.98,-.55,.13,.15,.16,C.gold,.6);break;
    case "crab": case "horseshoe-crab": case "turtle":
      body(.48,.27,.54);p(0,.43,.40,.24,.18,.24,primary,.4);
      pair(side=>{p(side*.48,.30,.20,.30,.10,.10,C.metal,.55);p(side*.32,.12,.12,.12,.20,.12,secondary,.4);});
      if(ROSTER[species]==="turtle")p(0,.66,-.08,.50,.27,.54,secondary,.45);
      if(ROSTER[species]==="horseshoe-crab")p(0,.18,-.58,.08,.08,.44,C.gold,.5);
      eyes(C.gold,.50,.61);break;
    case "mammoth":
      body(.48,.40,.56);head(.34,.30,.35);p(0,.48,.62,.12,.25,.15,secondary,.3);
      pair(side=>{p(side*.26,.24,.20,.14,.27,.14,primary);p(side*.22,.55,.72,.055,.23,.055,C.pale,.5);});
      tail(secondary,2);break;
    case "octopus":
      body(.30,.38,.28);head(.28,.27,.26,secondary);eyes(C.gold,1.20,.30);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;p(Math.cos(a)*.40,.24,Math.sin(a)*.40,.09,.11,.36,secondary,.35);}
      break;
    case "fortress":
      body(.48,.48,.34);head(.30,.25,.26);arms(C.metal);legs(C.metal);
      pair(side=>{p(side*.52,1.08,-.05,.16,.42,.16,secondary,.55);p(side*.52,.66,-.05,.22,.16,.20,C.gold,.6);});
      p(0,1.48,0,.18,.18,.18,C.gold,.65);break;
    case "dinosaur":
      body(.48,.36,.62);head(.28,.24,.34);p(0,.80,.50,.22,.13,.25,secondary);
      pair(side=>{p(side*.32,.26,.32,.14,.25,.14,primary);p(side*.32,.26,-.38,.15,.27,.15,primary);});
      tail(secondary,5);eyes(C.gold,.94,.70);break;
    default:
      body();head();arms();legs();wings();tail();eyes();
  }
  if(attack>0){p(0,.88,.12,.38,.08,.30,[1,.72,.20],.15);}
}

GameRenderer.prototype.drawSeasonOneOpenForm = function(species,x,z,yaw,primary,secondary,vp,attack=0,scale=1) {
  drawForm(this,species,x,z,yaw,primary,secondary,vp,attack,scale);
};

export const SEASON_ONE_OPEN_FORM_ROSTER = Object.freeze(Object.keys(ROSTER));
export const SEASON_ONE_OPEN_FORM_STATUS = Object.freeze({
  modelType:"procedural-mechanical-blockout",
  uniqueSpecies:SEASON_ONE_OPEN_FORM_ROSTER.length,
  sharedClosedBallParts:"renderer shell panels",
  limitation:"anime/toy silhouette pass; per-species source meshes and measured hinge pivots remain future asset work"
});
