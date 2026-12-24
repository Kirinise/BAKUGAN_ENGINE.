// Classic Pyrus Dragonoid — readable open-form reconstruction pass.
// Anime silhouette is the design authority; the printable Ultimate Dragonoid reference informs mechanical grouping only.
const part=(id,shape,position,scale,color,rotation=[0,0,0])=>({id,shape,position,scale,color,rotation});
const RED=[0.78,0.055,0.035], RED_LIGHT=[0.94,0.105,0.055], RED_DARK=[0.43,0.025,0.02], GOLD=[1,0.52,0.055], GOLD_LIGHT=[1,0.70,0.18], METAL=[0.22,0.25,0.29];
export const DRAGONOID_CLOSED_PARTS=[
part("closed-core","ellipsoid",[0,0,0],[0.72,0.72,0.72],RED_DARK),
part("closed-front-shell","shell",[0,0,0.015],[0.75,0.75,0.75],RED_LIGHT),
part("closed-rear-shell","shell",[0,0,-0.01],[0.75,0.75,0.75],RED,[0,Math.PI,0]),
part("closed-left-shell","shell",[0,0,0],[0.75,0.75,0.75],RED,[0,-Math.PI/2,0]),
part("closed-right-shell","shell",[0,0,0],[0.75,0.75,0.75],RED_LIGHT,[0,Math.PI/2,0]),
part("closed-top-shell","shell",[0,0,0],[0.75,0.75,0.75],RED_LIGHT,[-Math.PI/2,0,0]),
part("closed-bottom-shell","shell",[0,0,0],[0.75,0.75,0.75],RED_DARK,[Math.PI/2,0,0]),
part("closed-latch","ellipsoid",[0,0.02,0.755],[0.13,0.10,0.045],GOLD),
part("closed-pyrus-mark","ellipsoid",[0,-0.28,0.72],[0.11,0.11,0.025],GOLD_LIGHT)];
// Open layout: central chassis, head toward +Z, tail toward -Z; bilateral parts mirrored across X=0.
export const DRAGONOID_OPEN_PARTS=[
part("central-chassis","ellipsoid",[0,-0.20,0],[0.47,0.24,0.62],RED_DARK),
part("chest-armor","ellipsoid",[0,-0.015,0.30],[0.40,0.22,0.34],RED_LIGHT),
part("neck-assembly","taper",[0,0.12,0.47],[0.23,0.28,0.25],RED,[0.42,0,0]),
part("dragon-head","dragonHead",[0,0.29,0.70],[0.34,0.34,0.40],RED_LIGHT,[0.10,0,0]),
part("left-horn","taper",[-0.20,0.52,0.67],[0.09,0.25,0.09],GOLD,[-0.25,0,-0.30]),
part("right-horn","taper",[0.20,0.52,0.67],[0.09,0.25,0.09],GOLD,[-0.25,0,0.30]),
part("tail-root","taper",[0,-0.06,-0.48],[0.18,0.40,0.18],RED,[1.10,0,0]),
part("tail-fin","wingPanel",[0,0.12,-0.80],[0.26,0.48,0.14],RED_LIGHT,[0.18,0,0]),
part("left-wing-main","wingPanel",[-0.57,0.16,-0.10],[0.72,0.66,0.18],RED_LIGHT,[0.05,0,-0.10]),
part("right-wing-main","wingPanel",[0.57,0.16,-0.10],[0.72,0.66,0.18],RED_LIGHT,[0.05,0,0.10]),
part("left-wing-inner","wingPanel",[-0.38,0.05,-0.02],[0.43,0.43,0.13],RED,[0.02,0,-0.08]),
part("right-wing-inner","wingPanel",[0.38,0.05,-0.02],[0.43,0.43,0.13],RED,[0.02,0,0.08]),
part("left-wing-mark","taper",[-0.67,0.22,0.015],[0.075,0.23,0.035],GOLD,[0,0,-0.20]),
part("right-wing-mark","taper",[0.67,0.22,0.015],[0.075,0.23,0.035],GOLD,[0,0,0.20]),
part("left-front-limb","taper",[-0.27,-0.43,0.30],[0.16,0.34,0.17],RED_LIGHT,[-0.30,0,-0.16]),
part("right-front-limb","taper",[0.27,-0.43,0.30],[0.16,0.34,0.17],RED_LIGHT,[-0.30,0,0.16]),
part("left-rear-limb","taper",[-0.28,-0.42,-0.32],[0.17,0.32,0.18],RED,[-0.25,0,-0.18]),
part("right-rear-limb","taper",[0.28,-0.42,-0.32],[0.17,0.32,0.18],RED,[-0.25,0,0.18]),
part("left-foot-plate","plate",[-0.28,-0.61,0.40],[0.23,0.09,0.25],RED_DARK,[0.10,0,-0.10]),
part("right-foot-plate","plate",[0.28,-0.61,0.40],[0.23,0.09,0.25],RED_DARK,[0.10,0,0.10]),
part("left-wing-pivot","ellipsoid",[-0.34,0.04,-0.06],[0.09,0.09,0.09],METAL),
part("right-wing-pivot","ellipsoid",[0.34,0.04,-0.06],[0.09,0.09,0.09],METAL),
part("front-lock","plate",[0,-0.03,0.56],[0.13,0.10,0.08],GOLD_LIGHT)];
export const DRAGONOID_RIG={name:"Classic Pyrus Dragonoid",source:"Season 1 anime design; ArtStation BAKUGAN - DRAGO used only as mechanical construction reference",stage:"open-form silhouette and bilateral layout rebuild; prototype pending browser review",forms:["closed-ball","open-ball"],closedParts:DRAGONOID_CLOSED_PARTS,openParts:DRAGONOID_OPEN_PARTS,mechanism:"Centered chassis, forward head, rear tail, paired wings and paired lower assemblies. Shared closed/open part identity and animated hinge transforms remain future work."};