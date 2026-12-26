// Classic Pyrus Dragonoid — modular Bakugan toy assembly.
// The reference image is used for construction logic: segmented spherical shell,
// paired arched shell doors, central armored chassis, lower armor pods and tail.
// This is an original reconstruction, not a copy of the artist's exact mesh.
const part=(id,shape,position,scale,color,rotation=[0,0,0],pivot=null)=>({id,shape,position,scale,color,rotation,pivot});
const RED=[0.78,0.055,0.035], RED2=[0.91,0.09,0.045], DARK=[0.24,0.035,0.03], GOLD=[0.96,0.49,0.055], GOLD2=[1,0.68,0.16], METAL=[0.30,0.33,0.37], BLACK=[0.075,0.085,0.10];

// Each panel has one stable identity. Its closed/open transforms are paired below.
export const DRAGONOID_COMPONENTS=[
 // Compact spherical shell core: visible only in the closed configuration.
 {id:"ball-core",shape:"ellipsoid",color:RED,closed:{position:[0,0,0],scale:[.73,.73,.73],rotation:[0,0,0]},open:{position:[0,0,0],scale:[.001,.001,.001],rotation:[0,0,0]}},
 // Open configuration: a readable central mechanical body.
 {id:"torso-chassis",shape:"ellipsoid",color:DARK,closed:{position:[0,0,0],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,-.08,0],scale:[.35,.43,.30],rotation:[0,0,0]}},
 {id:"chest-plate",shape:"shellPanel",color:RED2,closed:{position:[0,0,.001],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,-.10,.265],scale:[.31,.24,.075],rotation:[-.16,0,0]}},
 {id:"neck",shape:"taper",color:RED,closed:{position:[0,.02,.01],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,.22,.20],scale:[.14,.20,.14],rotation:[-1.10,0,0]}},
 {id:"head",shape:"dragonHead",color:RED2,closed:{position:[0,.04,.01],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,.39,.33],scale:[.23,.22,.25],rotation:[-.12,0,0]}},
 {id:"left-horn",shape:"taper",color:GOLD,closed:{position:[-.10,.10,0],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[-.16,.57,.30],scale:[.055,.16,.055],rotation:[-.35,0,-.55]}},
 {id:"right-horn",shape:"taper",color:GOLD,closed:{position:[.10,.10,0],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[.16,.57,.30],scale:[.055,.16,.055],rotation:[-.35,0,.55]}},
 // The paired swept panels form the characteristic broad upper silhouette.
 {id:"left-wing",shape:"wingPanel",color:RED,closed:{position:[-.28,.12,-.05],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[-.46,.22,-.12],scale:[.62,.65,.78],rotation:[-.12,.10,-.18]},joint:{pivot:[-.16,.12,-.10],axis:[0,0,1],closedAngle:0,openAngle:-.72,order:1}},
 {id:"right-wing",shape:"wingPanel",color:RED2,closed:{position:[.28,.12,-.05],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[.46,.22,-.12],scale:[-.62,.65,.78],rotation:[-.12,-.10,.18]},joint:{pivot:[.16,.12,-.10],axis:[0,0,1],closedAngle:0,openAngle:.72,order:1}},
 // Curved upper shell doors fold around the body to create the ball.
 {id:"crown-shell",shape:"shellPanel",color:RED2,closed:{position:[0,.40,-.02],scale:[.47,.34,.47],rotation:[0,0,0]},open:{position:[0,.43,-.35],scale:[.40,.27,.38],rotation:[-1.20,0,0]},joint:{pivot:[0,.20,-.12],axis:[1,0,0],closedAngle:0,openAngle:-1.20,order:2}},
 {id:"left-ball-shell",shape:"shellPanel",color:RED,closed:{position:[-.30,.05,0],scale:[.37,.42,.48],rotation:[0,0,-.48]},open:{position:[-.56,.38,-.16],scale:[.28,.35,.40],rotation:[-.30,0,-1.30]},joint:{pivot:[-.29,.04,-.10],axis:[0,0,1],closedAngle:0,openAngle:-1.30,order:2}},
 {id:"right-ball-shell",shape:"shellPanel",color:RED2,closed:{position:[.30,.05,0],scale:[.37,.42,.48],rotation:[0,0,.48]},open:{position:[.56,.38,-.16],scale:[.28,.35,.40],rotation:[-.30,0,1.30]},joint:{pivot:[.29,.04,-.10],axis:[0,0,1],closedAngle:0,openAngle:1.30,order:2}},
 {id:"front-ball-shell",shape:"shellPanel",color:DARK,closed:{position:[0,-.20,.20],scale:[.53,.32,.32],rotation:[0,0,0]},open:{position:[0,-.32,.42],scale:[.34,.20,.20],rotation:[-.70,0,0]},joint:{pivot:[0,-.12,.20],axis:[1,0,0],closedAngle:0,openAngle:-.70,order:3}},
 // Lower pair of armored feet keep the open pose grounded and symmetrical.
 {id:"left-leg",shape:"taper",color:RED,closed:{position:[-.20,-.35,.02],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[-.22,-.43,.16],scale:[.13,.25,.13],rotation:[-.18,0,-.12]}},
 {id:"right-leg",shape:"taper",color:RED2,closed:{position:[.20,-.35,.02],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[.22,-.43,.16],scale:[.13,.25,.13],rotation:[-.18,0,.12]}},
 {id:"left-foot-armor",shape:"shellPanel",color:GOLD,closed:{position:[-.22,-.55,.02],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[-.24,-.58,.22],scale:[.17,.12,.20],rotation:[-.22,0,-.10]}},
 {id:"right-foot-armor",shape:"shellPanel",color:GOLD,closed:{position:[.22,-.55,.02],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[.24,-.58,.22],scale:[.17,.12,.20],rotation:[-.22,0,.10]}},
 // Tail is a distinct rear assembly, not an extra limb.
 {id:"tail-root",shape:"taper",color:RED,closed:{position:[0,-.10,-.50],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,-.03,-.40],scale:[.12,.28,.12],rotation:[1.55,0,0]}},
 {id:"tail-blade",shape:"wingPanel",color:RED2,closed:{position:[0,-.20,-.55],scale:[.001,.001,.001],rotation:[0,0,0]},open:{position:[0,-.02,-.67],scale:[.22,.28,.30],rotation:[.20,0,0]}}
];

function pose(c,form){const p=c[form];return {...part(c.id,c.shape,p.position,p.scale,c.color,p.rotation,c.joint?.pivot??null),visible:p.scale.every(v=>v>.005)};}
export const DRAGONOID_CLOSED_PARTS=DRAGONOID_COMPONENTS.map(c=>pose(c,"closed"));
export const DRAGONOID_OPEN_PARTS=DRAGONOID_COMPONENTS.map(c=>pose(c,"open"));
export const DRAGONOID_RIG={
 name:"Classic Pyrus Dragonoid",
 source:"Season 1 anime appearance; user-supplied mechanical construction reference",
 forms:["closed-ball","open-ball"],
 components:DRAGONOID_COMPONENTS.map(c=>({id:c.id,shape:c.shape,joint:c.joint??null})),
 mechanism:"Shared component inventory with paired endpoint transforms. Shell doors, crown and lower pods are designed as mechanical hinged panels; renderer integration and browser validation are still required.",
 status:"reconstruction pass — not yet approved"
};
