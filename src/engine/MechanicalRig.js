// Mechanical rig metadata is kept separate from imported source geometry.
// Pivots and limits affect transforms only; vertex positions remain untouched.
export class MechanicalRig {
  constructor(model) {
    this.model=model;
    this.joints=new Map();
    this.form="closed";
    this.progress=0;
  }
  addJoint({id,nodeName,pivot=[0,0,0],axis=[1,0,0],closedAngle=0,openAngle=0}) {
    if(this.joints.has(id)) throw new Error(`Duplicate joint: ${id}`);
    this.joints.set(id,{id,nodeName,pivot:[...pivot],axis:[...axis],closedAngle,openAngle,angle:closedAngle});
  }
  setForm(form) {
    if(form!=="closed" && form!=="open") throw new Error("Form must be closed or open.");
    this.form=form;
    for(const joint of this.joints.values()) joint.angle=form==="open"?joint.openAngle:joint.closedAngle;
  }
  getJointStates() {
    return [...this.joints.values()].map(j=>({...j,pivot:[...j.pivot],axis:[...j.axis]}));
  }
}
