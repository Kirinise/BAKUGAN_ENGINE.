// Provisional animation pose for the supplied Infinity Dragonoid V2 STL assembly.
// Pivot positions are estimates, not manufacturer CAD data. Source mesh vertices are never edited.
const joints = {
  inside_hinge: { pivot:[0,0,0], axis:[0,1,0], closed:0 },
  left_wing: { pivot:[3.9,0,5.8], axis:[0,1,0], closed:-1.42 },
  right_wing: { pivot:[-3.9,0,5.8], axis:[0,1,0], closed:1.42 },
  neck: { pivot:[0,1.5,2.4], axis:[1,0,0], closed:-0.62 },
  left_head: { pivot:[1.4,3.8,7], axis:[1,0,0], closed:0.28 },
  right_head: { pivot:[-1.4,3.8,7], axis:[1,0,0], closed:0.28 },
  horn: { pivot:[0,3.8,7], axis:[1,0,0], closed:0.28 },
  left_foot: { pivot:[7.8,0,-8], axis:[1,0,0], closed:-0.72 },
  right_foot: { pivot:[-7.8,0,-8], axis:[1,0,0], closed:-0.72 },
  left_body: { pivot:[5.5,0,-4.5], axis:[0,1,0], closed:-0.18 },
  right_body: { pivot:[-5.5,0,-4.5], axis:[0,1,0], closed:0.18 }
};
export function infinityDragonoidPose(openAmount=1) {
  const t=Math.max(0,Math.min(1,Number(openAmount)||0));
  return Object.fromEntries(Object.entries(joints).map(([name,j])=>[name,{
    pivot:[...j.pivot],axis:[...j.axis],angle:j.closed*(1-t)
  }]));
}
export const INFINITY_DRAGONOID_RIG_STATUS=Object.freeze({
  rigged:true,pivotTransformsVerified:false,pivotStatus:"estimated",
  sourceGeometryModified:false
});
