// Classic Pyrus Dragonoid — modular Bakugan toy assembly.
// The reference image is used for construction logic: segmented spherical shell,
// paired arched shell doors, central armored chassis, lower armor pods and tail.
// This is an original reconstruction, not a copy of the artist's exact mesh.
const part=(id,shape,position,scale,color,rotation=[0,0,0],pivot=null)=>({id,shape,position,scale,color,rotation,pivot});
const RED=[0.78,0.055,0.035], RED2=[0.91,0.09,0.045], DARK=[0.24,0.035,0.03], GOLD=[0.96,0.49,0.055], GOLD2=[1,0.68,0.16], METAL=[0.30,0.33,0.37], BLACK=[0.075,0.085,0.10];

// Each panel has one stable identity. Its closed/open transforms are paired below.
export const DRAGONOID_COMPONENTS=[
 {id:"closed-ball-core",shape:"ellipsoid",color:RED,closed:{position:[0,0,0],scale:[.72,.72,.72],rotation:[0,0,0]},open:{position:[0,0,0],scale:[.001,.001,.001],rotation:[0,0,0]}},
 {id:"crown-shell",shape:"shellPanel",color:RED2,closed:{position:[0,.43,0],scale:[.48,.35,.48],rotation:[0,0,0]},open:{position:[0,.47,-.20],scale:[.48,.35,.48],rotation:[-.95,0,0]},joint:{pivot:[0,.22,-.12],axis:[1,0,0],closedAngle:0,openAngle:-1.05,order:1}},
 {id:"left-arch-shell",shape:"shellPanel",color:RED,closed:{position:[-.30,.10,0],scale:[.36,.40,.48],rotation:[0,0,-.55]},open:{position:[-.63,.48,-.10],scale:[.48,.34,.45],rotation:[-.10,0,-1.45]},joint:{pivot:[-.30,.12,-.10],axis:[0,0,1],closedAngle:0,openAngle:-1.05,order:2}},
 {id:"right-arch-shell",shape:"shellPanel",color:RED2,closed:{position:[.30,.10,0],scale:[.36,.40,.48],rotation:[0,0,.55]},open:{position:[.63,.48,-.10],scale:[.48,.34,.45],rotation:[-.10,0,1.45]},joint:{pivot:[.30,.12,-.10],axis:[0,0,1],closedAngle:0,openAngle:1.05,order:2}},
 {id:"rear-shell",shape:"shellPanel",color:DARK,closed:{position:[0,-.10,-.28],scale:[.55,.40,.34],rotation:[Math.PI,0,0]},open:{position:[0,.28,-.48],scale:[.54,.32,.28],rotation:[1.55,0,0]},joint:{pivot:[0,-.04,-.28],axis:[1,0,0],closedAngle:0,openAngle:1.55,order:3}},
 {id:"front-shell",shape:"shellPanel",color:RED,closed:{position:[0,-.12,.28],scale:[.55,.40,.34],rotation:[0,0,0]},open:{position:[0,.04,.45],scale:[.48,.30,.28],rotation:[-.65,0,0]},joint:{pivot:[0,-.08,.25],axis:[1,0,0],closedAngle:0,openAngle:-.65,order:3}},
 {id:"left-side-door",shape:"shellPanel",color:RED2,closed:{position:[-.42,-.02,0],scale:[.27,.39,.39],rotation:[0,0,-1.2]},open:{position:[-.68,.02,-.05],scale:[.25,.48,.42],rotation:[0,0,-2.15]},joint:{pivot:[-.35,0,0],axis:[0,0,1],closedAngle:0,openAngle:-.95,order:4}},
 {id:"right-side-door",shape:"shellPanel",color:RED,closed:{position:[.42,-.02,0],scale:[.27,.39,.39],rotation:[0,0,1.2]},open:{position:[.68,.02,-.05],scale:[.25,.48,.42],rotation:[0,0,2.15]},joint:{pivot:[.35,0,0],axis:[0,0,1],closedAngle:0,openAngle:.95,order:4}},
 {id:"central-chassis",shape:"plate",color:DARK,closed:{position:[0,0,0],scale:[.42,.34,.48],rotation:[0,0,0]},open:{position:[0,-.18,.03],scale:[.44,.32,.52],rotation:[0,0,0]}},
 {id:"chest-armor",shape:"shellPanel",color:RED2,closed:{position:[0,-.08,.28],scale:[.35,.20,.18],rotation:[0,0,0]},open:{position:[0,.02,.40],scale:[.40,.22,.20],rotation:[-.25,0,0]}},
 {id:"front-lock",shape:"plate",color:GOLD,closed:{position:[0,.02,.54],scale:[.12,.12,.06],rotation:[0,0,0]},open:{position:[0,.03,.60],scale:[.14,.11,.07],rotation:[0,0,0]}},
 {id:"left-lower-pod",shape:"shellPanel",color:RED,closed:{position:[-.25,-.40,.03],scale:[.28,.25,.27],rotation:[0,0,-.2]},open:{position:[-.29,-.48,.20],scale:[.29,.34,.28],rotation:[-.25,0,-.18]},joint:{pivot:[-.22,-.28,.08],axis:[1,0,0],closedAngle:0,openAngle:-.28,order:5}},
 {id:"right-lower-pod",shape:"shellPanel",color:RED2,closed:{position:[.25,-.40,.03],scale:[.28,.25,.27],rotation:[0,0,.2]},open:{position:[.29,-.48,.20],scale:[.29,.34,.28],rotation:[-.25,0,.18]},joint:{pivot:[.22,-.28,.08],axis:[1,0,0],closedAngle:0,openAngle:-.28,order:5}},
 {id:"left-lower-fin",shape:"plate",color:METAL,closed:{position:[-.34,-.42,-.05],scale:[.12,.22,.10],rotation:[0,0,-.4]},open:{position:[-.40,-.56,.04],scale:[.13,.26,.10],rotation:[0,0,-.6]}},
 {id:"right-lower-fin",shape:"plate",color:METAL,closed:{position:[.34,-.42,-.05],scale:[.12,.22,.10],rotation:[0,0,.4]},open:{position:[.40,-.56,.04],scale:[.13,.26,.10],rotation:[0,0,.6]}},
 {id:"tail-segment",shape:"taper",color:RED,closed:{position:[0,.02,-.50],scale:[.15,.25,.15],rotation:[1.4,0,0]},open:{position:[0,.10,-.72],scale:[.14,.42,.14],rotation:[1.7,0,0]}},
 {id:"tail-blade",shape:"plate",color:RED2,closed:{position:[0,.12,-.63],scale:[.08,.24,.18],rotation:[.3,0,0]},open:{position:[0,.23,-.98],scale:[.09,.34,.20],rotation:[.5,0,0]}}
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
