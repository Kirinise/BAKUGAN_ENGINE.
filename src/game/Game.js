import { GameRenderer } from "./GameRenderer.js";
const $=s=>document.querySelector(s);
const canvas=$("#game"),status=$("#status"),hp=$("#player-hp"),enemyHp=$("#enemy-hp"),enemyName=$("#enemy-name"),combatTag=$("#combat-tag"),autoToggle=$("#auto-abilities"),exploreToggle=$("#auto-explore"),skill=$("#skill"),toast=$("#toast"),joystick=$("#joystick"),stick=$("#stick");
const levelLabel=$("#level-label"),xpLabel=$("#xp-label"),xpFill=$("#xp-fill"),evolutionOpen=$("#evolution-open"),evolutionPanel=$("#evolution-panel"),evolutionClose=$("#evolution-close"),evolutionCurrent=$("#evolution-current");
const startScreen=$("#character-start"),slotGrid=$("#character-slots"),startSpecies=$("#start-species"),startAttribute=$("#start-attribute"),slotStatus=$("#slot-status"),enterCharacter=$("#character-enter"),deleteCharacter=$("#character-delete"),attributeSelect=$("#attribute");
const garage=$("#bakugan-select-panel"),garageOpen=$("#bakugan-select-open"),garageClose=$("#bakugan-select-close"),speciesSelect=$("#player-bakugan-select"),previewBall=$("#preview-ball"),previewOpen=$("#preview-open"),previewLabel=$("#garage-preview-label"),confirmBakugan=$("#confirm-bakugan");
let chosenSpecies="Infinity Dragonoid",previewForm="ball";
function updateGarage(){speciesSelect.value=chosenSpecies;previewBall.classList.toggle("active",previewForm==="ball");previewOpen.classList.toggle("active",previewForm==="open");previewLabel.textContent="Previewing "+chosenSpecies+" · "+(previewForm==="ball"?"Ball Form":"Open Form");world.playerSpecies=chosenSpecies;world.previewForm=previewForm;world.formOpen=previewForm==="open"?1:0;formOpen=world.formOpen;if(startPreviewRenderer&&!startScreen.hidden){startPreviewRenderer.resize();startPreviewRenderer.renderPreview(world);}}
garageOpen.addEventListener("click",()=>{garage.hidden=false;requestAnimationFrame(()=>{updateGarage();});});
garageClose.addEventListener("click",()=>{garage.hidden=true;});
garage.addEventListener("click",e=>{if(e.target===garage)garage.hidden=true;});
speciesSelect.addEventListener("change",()=>{chosenSpecies=speciesSelect.value;updateGarage();});
previewBall.addEventListener("click",()=>{previewForm="ball";updateGarage();});
previewOpen.addEventListener("click",()=>{previewForm="open";updateGarage();});
confirmBakugan.addEventListener("click",()=>{world.playerSpecies=chosenSpecies;world.formOpen=previewForm==="open"?1:0;formOpen=world.formOpen;garage.hidden=true;setToast(chosenSpecies+" selected");});
const renderer=new GameRenderer(canvas);
const startPreviewCanvas=$("#start-preview-canvas"),startPreviewRenderer=startPreviewCanvas?new GameRenderer(startPreviewCanvas):null;
const startPreviewBall=$("#start-preview-ball"),startPreviewOpen=$("#start-preview-open");
const palette={
 PYRUS:{primary:[.88,.18,.08],secondary:[1,.78,.10]},
 AQUOS:{primary:[.06,.40,.82],secondary:[.28,.88,1]},
 VENTUS:{primary:[.12,.58,.24],secondary:[.58,1,.20]},
 DARKUS:{primary:[.30,.16,.52],secondary:[.78,.30,.92]},
 HAOS:{primary:[.88,.82,.62],secondary:[1,.96,.24]},
 SUBTERRA:{primary:[.58,.34,.16],secondary:[.96,.68,.22]}
};
const world={player:{x:0,z:0,hp:100},cameraYaw:0,cameraZoom:1,autoHeading:[0,1],attributeColor:palette.PYRUS.primary,secondaryAttributeColor:palette.PYRUS.secondary,attribute:"PYRUS",trees:[],enemies:[]};
for(let i=0;i<14;i++){const a=i*2.399,r=10+(i%5)*6;world.trees.push({x:Math.cos(a)*r,z:Math.sin(a)*r});}
const enemyAttributes=["VENTUS","AQUOS","DARKUS","HAOS","SUBTERRA","PYRUS"];
let currentWave=0,waveSpawnTimer=0,nextEnemyId=0;
function spawnWave(){
 currentWave++;
 const count=Math.min(3+Math.floor((currentWave-1)/2),6);
 const enemyLevel=Math.max(1,level+(currentWave-1)*3),enemyHp=150+enemyLevel*2.2;
 const routeStart=(currentWave*7)%exploreRoute.length;
 for(let i=0;i<count;i++){
  const point=exploreRoute[(routeStart+i*Math.max(1,Math.floor(exploreRoute.length/count)))%exploreRoute.length];
  const attribute=enemyAttributes[(currentWave+i-1)%enemyAttributes.length],colors=palette[attribute];
  const roster=["Infinity Dragonoid","Tigrerra","Blade Tigrerra","Preyas","Gorem","Skyress","Reaper","Gargonoid","Serpenoid","Rattleoid","Falconeer","Siege","Robotallion","Mantris","Wormquake","Ravenoid","Centipoid","Fear Ripper","Saurus","Griffon","Juggernoid","Laserman","Tuskor","Hynoid","El Condor","Stinglash","Terrorclaw","Bee Striker","Limulus","Warius","Monarus","Harpus","Cycloid","Manion","Fourtress","Tentaclear","Sirenoid","Hydranoid","Delta Dragonoid","Dual Hydranoid","Naga","Wavern"];const species=roster[(currentWave+i-1)%roster.length];
  world.enemies.push({id:nextEnemyId++,x:point[0],z:point[1],level:enemyLevel,hp:enemyHp,maxHp:enemyHp,alive:true,species,attribute,palette:colors,color:colors.primary,mode:i%3===0?"hunter":"territorial",cooldown:0,attack:0,wave:currentWave});
 }
 setToast("WAVE "+currentWave+" · LV "+enemyLevel+" · "+count+" ENEMIES APPROACHING");
}
let activeEnemy=null,combat=false,autoAbilities=true,autoExplore=false,last=performance.now(),move={x:0,y:0},drag=null,routeIndex=0,manualOverride=0;
let level=1,xp=0,selectedCard=0,playerDown=false,respawnTimer=0,playerAttackTimer=0,enemyAttackTimer=0,combatElapsed=0,formOpen=0;
const cards=[{name:"POWER",damage:12,cooldown:7},{name:"BURST",damage:16,cooldown:11},{name:"GUARD",damage:0,cooldown:14},{name:"SURGE",damage:24,cooldown:18}];
const cardCooldowns=[0,0,0,0];
updateGarage();
spawnWave();
// A broad scenic loop through Green Valley. The renderer clears a corridor around it.
let exploreRoute=[[-34,-18],[-30,-27],[-21,-33],[-9,-35],[5,-34],[18,-30],[29,-23],[35,-12],[36,1],[32,14],[25,25],[14,32],[1,35],[-13,34],[-26,29],[-34,20],[-37,8],[-35,-5],[-28,-15],[-17,-20],[-5,-21],[8,-18],[19,-12],[25,-2],[24,9],[17,17],[6,21],[-6,20],[-17,15],[-23,6],[-23,-5],[-17,-14],[-7,-17],[5,-15],[14,-9],[17,0],[13,9],[4,13],[-7,12],[-14,6],[-14,-3],[-8,-10],[1,-10],[8,-5],[9,3],[3,7],[-4,5],[-6,-2],[0,-6]];
world.travelPath=exploreRoute;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function setToast(s){toast.textContent=s;toast.classList.add("show");clearTimeout(setToast.timer);setToast.timer=setTimeout(()=>toast.classList.remove("show"),1500);}
function hasClearLineOfSight(ax,az,bx,bz){
 const obstacles=renderer.collisionObstacles??[];
 for(const o of obstacles){
  const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz||1;
  const t=clamp(((o.x-ax)*dx+(o.z-az)*dz)/len,0,1);
  const qx=ax+dx*t,qz=az+dz*t;
  if(Math.hypot(o.x-qx,o.z-qz)<o.r+.35)return false;
 }
 return true;
}
function nearest(){let best=null,d=Infinity;for(const e of world.enemies){if(!e.alive)continue;const q=Math.hypot(e.x-world.player.x,e.z-world.player.z);if(q<d){best=e;d=q;}}return {enemy:best,distance:d};}
function startCombat(e){if(combat)return;combat=true;world.combat=true;world.combatFormStarted=performance.now();combatElapsed=0;playerAttackTimer=0;enemyAttackTimer=0;activeEnemy=e;world.activeEnemy=e;world.activeEnemyId=e.id;combatTag.textContent="AUTO COMBAT";combatTag.classList.add("active");enemyName.textContent=e.mode==="hunter"?"HUNTER BAKUGAN":"TERRITORIAL BAKUGAN";setToast("Enemy encounter!");}
const EVOLUTION_STAGES=[
 {level:1,name:"Dragonoid",short:"BASE DRAGONOID"},
 {level:60,name:"Delta Dragonoid",short:"DELTA DRAGONOID"},
 {level:120,name:"Ultimate Dragonoid",short:"ULTIMATE DRAGONOID"},
 {level:180,name:"Infinity Dragonoid",short:"INFINITY DRAGONOID"},
 {level:240,name:"Perfect Dragonoid",short:"PERFECT DRAGONOID · FINAL SEASON 1 FORM"}
];
function currentEvolution(){let stage=EVOLUTION_STAGES[0];for(const s of EVOLUTION_STAGES)if(level>=s.level)stage=s;return stage;}
function nextEvolution(){return EVOLUTION_STAGES.find(s=>s.level>level)??null;}
function xpNeeded(){return 100+level*25;}
const SAVE_KEY="bakugan-engine-character-slots-v1",MAX_CHARACTER_SLOTS=6;
let characterSlots=loadCharacterSlots(),selectedSlot=0,selectedSavedCharacter=false,gameEntered=false;
function loadCharacterSlots(){try{const data=JSON.parse(localStorage.getItem(SAVE_KEY)||"[]");return Array.from({length:MAX_CHARACTER_SLOTS},(_,i)=>data[i]??null);}catch{return Array(MAX_CHARACTER_SLOTS).fill(null);}}
function persistSlots(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(characterSlots));}catch{slotStatus.textContent="Save failed: browser storage is unavailable.";}}
function renderCharacterSlots(){
 slotGrid.innerHTML="";
 characterSlots.forEach((entry,i)=>{const b=document.createElement("button");b.type="button";b.className="character-slot"+(selectedSlot===i?" selected":"");b.innerHTML=entry?"<b>Slot "+(i+1)+" · "+entry.species+"</b><small>LV "+entry.level+" · "+entry.attribute+"</small>":"<b>Slot "+(i+1)+" · EMPTY</b><small>Create a new Bakugan</small>";b.addEventListener("click",()=>selectCharacterSlot(i));slotGrid.append(b);});
 deleteCharacter.disabled=!characterSlots[selectedSlot];enterCharacter.disabled=!!characterSlots[selectedSlot]&&!selectedSavedCharacter;enterCharacter.textContent=characterSlots[selectedSlot]?"LOAD CHARACTER":"CREATE CHARACTER";
}
function selectCharacterSlot(i){
 selectedSlot=i;const entry=characterSlots[i];selectedSavedCharacter=!!entry;
 if(entry){startSpecies.value=entry.species;startAttribute.value=entry.attribute;slotStatus.textContent="Saved character selected · LV "+entry.level+". Press LOAD CHARACTER to continue.";}
 else slotStatus.textContent="Empty slot selected. Choose species and attribute, then create your character.";
 renderCharacterSlots();
}
function saveCurrentCharacter(){
 if(!gameEntered)return;
 characterSlots[selectedSlot]={species:world.playerSpecies??"Infinity Dragonoid",attribute:world.attribute??"PYRUS",level,xp,map:world.currentMap??"GREEN VALLEY"};
 persistSlots();
}
function enterWorld(entry=null){
 if(entry){chosenSpecies=entry.species;world.attribute=entry.attribute;level=entry.level??1;xp=entry.xp??0;world.currentMap=entry.map??"GREEN VALLEY";}
 else{chosenSpecies=startSpecies.value;world.attribute=startAttribute.value;level=1;xp=0;world.currentMap="GREEN VALLEY";}
 const colors=palette[world.attribute]??palette.PYRUS;world.attributeColor=colors.primary;world.secondaryAttributeColor=colors.secondary;world.playerSpecies=chosenSpecies;world.formOpen=0;formOpen=0;attributeSelect.value=world.attribute;updateProgress();gameEntered=true;startScreen.hidden=true;saveCurrentCharacter();setToast("WELCOME · "+chosenSpecies+" · "+world.attribute);
}
enterCharacter.addEventListener("click",()=>{const entry=characterSlots[selectedSlot];if(entry){if(!selectedSavedCharacter)return;enterWorld(entry);}else{characterSlots[selectedSlot]={species:startSpecies.value,attribute:startAttribute.value,level:1,xp:0,map:"GREEN VALLEY"};persistSlots();enterWorld(characterSlots[selectedSlot]);renderCharacterSlots();}});
deleteCharacter.addEventListener("click",()=>{if(!characterSlots[selectedSlot])return;if(!window.confirm("Permanently delete this character from this device?"))return;characterSlots[selectedSlot]=null;persistSlots();selectedSavedCharacter=false;slotStatus.textContent="Character deleted. The slot is now empty.";renderCharacterSlots();});
startSpecies.addEventListener("change",()=>{selectedSavedCharacter=false;chosenSpecies=startSpecies.value;updateGarage();renderCharacterSlots();});
startAttribute.addEventListener("change",()=>{selectedSavedCharacter=false;world.attribute=startAttribute.value;const colors=palette[world.attribute];world.attributeColor=colors.primary;world.secondaryAttributeColor=colors.secondary;updateGarage();renderCharacterSlots();});
startPreviewBall.addEventListener("click",()=>{previewForm="ball";updateGarage();startPreviewBall.classList.add("active");startPreviewOpen.classList.remove("active");});
startPreviewOpen.addEventListener("click",()=>{previewForm="open";updateGarage();startPreviewOpen.classList.add("active");startPreviewBall.classList.remove("active");});
renderCharacterSlots();selectCharacterSlot(0);
function updateProgress(){levelLabel.textContent="LV "+level;xpLabel.textContent=xp+" / "+xpNeeded()+" XP";xpFill.style.width=(xp/xpNeeded()*100)+"%";const stage=currentEvolution(),next=nextEvolution();evolutionCurrent.textContent="CURRENT FORM · "+stage.short+(next?" · NEXT "+next.name+" AT LV "+next.level:" · FINAL EVOLUTION");}
const TEMP_XP_MULTIPLIER=1000; // Temporary evolution-testing boost; restore to 1 after testing.
function awardXp(amount){
 xp+=amount*TEMP_XP_MULTIPLIER;
 const unlocked=[];
 while(level<240&&xp>=xpNeeded()){
  xp-=xpNeeded();level++;
  const stage=EVOLUTION_STAGES.find(s=>s.level===level);
  if(stage&&stage.level>1)unlocked.push(stage);
 }
 if(level>=240)xp=0;
 updateProgress();saveCurrentCharacter();
 if(unlocked.length){
  const names=unlocked.map(s=>s.name).join(" → ");
  if(unlocked.some(s=>s.level===120)){
   world.currentMap="VESTROIA";
   exploreRoute=[[-34,-16],[-30,-27],[-20,-34],[-7,-36],[8,-33],[23,-27],[34,-16],[37,-2],[32,13],[22,27],[8,35],[-8,36],[-23,29],[-34,17],[-38,2],[-32,-12],[-20,-19],[-5,-20],[10,-16],[23,-6],[27,8],[18,20],[2,24],[-14,19],[-24,7],[-22,-7],[-10,-13],[4,-10],[12,0],[7,10],[-5,12],[-13,4],[-8,-5],[2,-4]];
   world.travelPath=exploreRoute;routeIndex=0;
   setToast("NEW WORLD · VESTROIA");
  }
  evolutionCurrent.textContent="EVOLUTION CONFIRMED · "+currentEvolution().short;
  evolutionPanel.hidden=false;
  setToast("EVOLUTION CONFIRMED · "+names);
  toast.classList.add("evolution-toast");
  clearTimeout(setToast.timer);
  setToast.timer=setTimeout(()=>{toast.classList.remove("show","evolution-toast");},6000);
 }else{
  setToast("LEVEL UP · LEVEL "+level);
 }
}
function defeatEnemy(e){if(!e.alive)return;e.alive=false;awardXp(35);if(activeEnemy===e)endCombat();}
function activateCard(index,e){if(cardCooldowns[index]>0)return false;const card=cards[index];world.playerAttackPulse=1;playerAttackTimer=.48;if(index===2){world.player.hp=Math.min(100,world.player.hp+18);setToast("GUARD card · HP restored");}else if(e&&e.alive){e.hp=Math.max(0,e.hp-card.damage);setToast(card.name+" card activated!");if(e.hp<=0)defeatEnemy(e);}else{return false;}cardCooldowns[index]=card.cooldown;return true;}
function updateCardUI(){document.querySelectorAll(".card-slot").forEach((el,i)=>{const left=cardCooldowns[i];el.querySelector("small").textContent=left>0?left.toFixed(1)+"s":"READY";el.classList.toggle("selected",i===selectedCard);});}
function endCombat(){combat=false;world.combat=false;world.combatFormStarted=0;combatElapsed=0;playerAttackTimer=0;enemyAttackTimer=0;activeEnemy=null;world.activeEnemy=null;world.activeEnemyId=null;combatTag.textContent="EXPLORATION";combatTag.classList.remove("active");enemyHp.style.width="0%";setToast("Enemy defeated · wave "+currentWave+" continues");}
function update(dt){const p=world.player;if(!combat&&!playerDown&&world.enemies.every(e=>!e.alive)){if(waveSpawnTimer<=0){waveSpawnTimer=4;}else{waveSpawnTimer-=dt;if(waveSpawnTimer<=0)spawnWave();}}else if(world.enemies.some(e=>e.alive)){waveSpawnTimer=0;}if(playerDown){respawnTimer-=dt;if(respawnTimer<=0){playerDown=false;p.hp=100;setToast("BAKUGAN RECOVERED · RESUME EXPLORATION");}else{hp.style.width="0%";status.textContent="RECOVERING · "+respawnTimer.toFixed(1)+"s";skill.disabled=true;return;}}const forward=[Math.sin(world.cameraYaw),Math.cos(world.cameraYaw)],right=[Math.cos(world.cameraYaw),-Math.sin(world.cameraYaw)];let vx=right[0]*move.x+forward[0]*move.y,vz=right[1]*move.x+forward[1]*move.y;const manualLength=Math.hypot(vx,vz);if(manualLength>.12)manualOverride=.7;else manualOverride=Math.max(0,manualOverride-dt);if(autoExplore&&manualOverride<=0&&manualLength<.12){
 // AUTO EXPLORE follows the marked, obstacle-cleared travel trail.
 let target,arrivalRadius;
 target=exploreRoute[routeIndex];arrivalRadius=2.0;
 let dx=target[0]-p.x,dz=target[1]-p.z,d=Math.hypot(dx,dz);
 if(d<arrivalRadius){routeIndex=(routeIndex+1)%exploreRoute.length;target=exploreRoute[routeIndex];dx=target[0]-p.x;dz=target[1]-p.z;d=Math.hypot(dx,dz);}
 if(d>arrivalRadius){const desiredX=dx/d,desiredZ=dz/d;const heading=world.autoHeading??[Math.sin(world.cameraYaw),Math.cos(world.cameraYaw)];const currentAngle=Math.atan2(heading[0],heading[1]);const desiredAngle=Math.atan2(desiredX,desiredZ);let delta=Math.atan2(Math.sin(desiredAngle-currentAngle),Math.cos(desiredAngle-currentAngle));delta=clamp(delta,-1.65*dt,1.65*dt);const angle=currentAngle+delta;world.autoHeading=[Math.sin(angle),Math.cos(angle)];vx=world.autoHeading[0];vz=world.autoHeading[1];world.cameraYaw=angle;}
}if(combat){vx=0;vz=0;}const len=Math.hypot(vx,vz);if(len>1){vx/=len;vz/=len;}const previousX=p.x,previousZ=p.z;if(!combat)renderer.movePlayer(world,vx*5.2*dt,vz*5.2*dt);
 // A Bakugan ball rolls by the distance travelled: one full circumference equals one full revolution.
 const travelX=p.x-previousX,travelZ=p.z-previousZ,travel=Math.hypot(travelX,travelZ);
 if(travel>1e-5){p.rollAxis=[travelZ/travel,-travelX/travel];p.roll=(p.roll??0)+travel/.48;}
 p.roll??=0;p.rollAxis??=[1,0];
 let {enemy,distance}=nearest();
 // Enemies do not path through scenery. They remain at their spawn points until
 // the player reaches them with an unobstructed line of sight.
 ({enemy,distance}=nearest());
 if(!combat&&enemy&&hasClearLineOfSight(p.x,p.z,enemy.x,enemy.z)&&
   ((enemy.mode==="hunter"&&distance<2.8)||(enemy.mode==="territorial"&&distance<2.15)))startCombat(enemy);
 if(combat&&activeEnemy){const e=activeEnemy;if(!e.alive||Math.hypot(e.x-p.x,e.z-p.z)>18){endCombat();return;}const d=Math.hypot(e.x-p.x,e.z-p.z);/* Both Bakugans hold their combat positions. Enemy attacks are animated in place. */e.attack-=dt;if(d<3.4&&e.attack<=0){p.hp=Math.max(0,p.hp-(5+Math.floor((e.level??level)/30)));e.attack=2.0;world.enemyAttackPulse=1;enemyAttackTimer=.52;}e.cooldown-=dt;if(d<2.5&&e.cooldown<=0){e.hp=Math.max(0,e.hp-5);e.cooldown=1.25;}if(autoAbilities&&d<3.2){if(p.hp<=55&&cardCooldowns[2]<=0)activateCard(2,e);else{const ready=cardCooldowns.findIndex((v,i)=>v<=0&&i!==2);if(ready>=0)activateCard(ready,e);}}if(e.hp<=0){defeatEnemy(e);}}
 if(p.hp<=0&&!playerDown){p.hp=0;playerDown=true;respawnTimer=3;endCombat();setToast("BAKUGAN DOWN · RECOVERING");}
 for(let i=0;i<cardCooldowns.length;i++)cardCooldowns[i]=Math.max(0,cardCooldowns[i]-dt);
 hp.style.width=p.hp+"%";if(combat&&activeEnemy)enemyHp.style.width=(activeEnemy.hp/activeEnemy.maxHp*100)+"%";playerAttackTimer=Math.max(0,playerAttackTimer-dt);enemyAttackTimer=Math.max(0,enemyAttackTimer-dt);combatElapsed=combat?combatElapsed+dt:0;formOpen=clamp(formOpen+(combat?dt/0.85:-dt/0.75),0,1);world.formOpen=formOpen;world.combatElapsed=combatElapsed;world.playerAttackTimer=playerAttackTimer;world.enemyAttackTimer=enemyAttackTimer;world.combatFormTime=combat?Math.max(0,(performance.now()-world.combatFormStarted)/1000):0;status.textContent=combat?"COMBAT · ATTACK ANIMATIONS":autoExplore?("FOLLOWING "+(world.currentMap==="VESTROIA"?"VESTROIA":"GREEN VALLEY")+" TRAIL"):("EXPLORING "+(world.currentMap==="VESTROIA"?"VESTROIA":"GREEN VALLEY"));skill.textContent=cardCooldowns[selectedCard]>0?cards[selectedCard].name+" · "+cardCooldowns[selectedCard].toFixed(1)+"s":cards[selectedCard].name+" READY";skill.disabled=cardCooldowns[selectedCard]>0;updateCardUI();
}
let renderFailed=false;
function frame(now){if(renderFailed)return;try{const dt=Math.min(.05,(now-last)/1000);last=now;update(dt);renderer.render(world);if(startScreen&&!startScreen.hidden&&startPreviewRenderer){startPreviewRenderer.renderPreview(world);}requestAnimationFrame(frame);}catch(error){renderFailed=true;status.textContent="RENDER ERROR";console.error("BAKUGAN ENGINE render failure",error);let panel=document.querySelector("#startup-error");if(!panel){panel=document.createElement("section");panel.id="startup-error";panel.style.cssText="position:absolute;z-index:30;left:14px;right:14px;top:42%;padding:16px;background:#101a22;color:white;border:2px solid #e66a56;border-radius:12px;font:14px/1.5 system-ui;overflow-wrap:anywhere";canvas.parentElement.append(panel);}panel.textContent="RENDER ERROR: "+(error?.message||String(error));}}
requestAnimationFrame(frame);
function setMove(e){const r=joystick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),m=Math.min(1,l/38);move={x:l?dx/l*m:0,y:l?-dy/l*m:0};stick.style.transform=`translate(${move.x*28}px,${-move.y*28}px)`;}
joystick.addEventListener("pointerdown",e=>{joystick.setPointerCapture(e.pointerId);setMove(e);});joystick.addEventListener("pointermove",e=>{if(joystick.hasPointerCapture(e.pointerId))setMove(e);});const stopMove=()=>{move={x:0,y:0};stick.style.transform="translate(0,0)";};joystick.addEventListener("pointerup",stopMove);joystick.addEventListener("pointercancel",stopMove);
canvas.addEventListener("wheel",e=>{e.preventDefault();world.cameraZoom=clamp(world.cameraZoom+Math.sign(e.deltaY)*.08,.65,1.8);},{passive:false});
canvas.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener("pointermove",e=>{if(!drag)return;world.cameraYaw+=(e.clientX-drag.x)*.006;drag={x:e.clientX,y:e.clientY};});canvas.addEventListener("pointerup",()=>drag=null);canvas.addEventListener("pointercancel",()=>drag=null);
autoToggle.addEventListener("change",()=>{autoAbilities=autoToggle.checked;setToast(autoAbilities?"Automatic ability cards ON":"Automatic ability cards OFF");});
exploreToggle.addEventListener("change",()=>{autoExplore=exploreToggle.checked;manualOverride=0;setToast(autoExplore?"Automatic exploration ON":"Automatic exploration OFF");});
skill.addEventListener("click",()=>{const {enemy,distance}=nearest();if(selectedCard!==2&&(!enemy||distance>4)){setToast("No enemy in range");return;}if(!activateCard(selectedCard,enemy))setToast("Card is recharging");});
document.querySelectorAll(".card-slot").forEach((el,i)=>el.addEventListener("click",()=>{selectedCard=i;updateCardUI();skill.textContent=cards[i].name+(cardCooldowns[i]>0?" · "+cardCooldowns[i].toFixed(1)+"s":" READY");}));
evolutionOpen.addEventListener("click",()=>{evolutionPanel.hidden=false;});
evolutionClose.addEventListener("click",()=>{evolutionPanel.hidden=true;});
attributeSelect.addEventListener("change",()=>{const a=attributeSelect.value;world.attribute=a;world.attributeColor=palette[a].primary;world.secondaryAttributeColor=palette[a].secondary;saveCurrentCharacter();});
evolutionPanel.addEventListener("click",e=>{if(e.target===evolutionPanel)evolutionPanel.hidden=true;});
updateProgress();updateCardUI();
$("#attribute").addEventListener("change",e=>{world.attribute=e.target.value;world.attributeColor=palette[e.target.value].primary;world.secondaryAttributeColor=palette[e.target.value].secondary;setToast(e.target.value+" attribute selected");});
const zoomControl=$("#zoom");if(zoomControl)zoomControl.addEventListener("input",e=>{document.documentElement.style.setProperty("--zoom",e.target.value);});
new ResizeObserver(()=>renderer.resize()).observe(canvas);
window.addEventListener("error",e=>{status.textContent="ERROR: "+e.message;});
