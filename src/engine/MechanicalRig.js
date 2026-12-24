// Mechanical rig with deterministic, interpolated hinge motion.
// Geometry is never edited by the rig: only component transforms are evaluated.
const clamp01 = value => Math.max(0, Math.min(1, value));
const smoothstep = value => { const t=clamp01(value); return t*t*(3-2*t); };
const mix = (a,b,t) => a+(b-a)*t;

export class MechanicalRig {
  constructor({duration=650}={}) {
    this.duration=Math.max(1,duration);
    this.joints=new Map();
    this.form="closed";
    this.from="closed";
    this.progress=1;
    this.elapsed=this.duration;
  }

  addJoint({id,nodeName,pivot=[0,0,0],axis=[1,0,0],closedAngle=0,openAngle=0,order=0}) {
    if(!id || this.joints.has(id)) throw new Error(`Invalid or duplicate joint: ${id}`);
    if(!nodeName) throw new Error(`Joint ${id} requires a nodeName.`);
    const length=Math.hypot(...axis);
    if(length<1e-8) throw new Error(`Joint ${id} has a zero-length axis.`);
    this.joints.set(id,{id,nodeName,pivot:[...pivot],axis:axis.map(v=>v/length),closedAngle,openAngle,order});
    return this;
  }

  setForm(form,{duration=this.duration}={}) {
    if(form!=="closed" && form!=="open") throw new Error("Form must be closed or open.");
    if(form===this.form && this.progress===1) return;
    this.from=this.form;
    this.form=form;
    this.duration=Math.max(1,duration);
    this.elapsed=0;
    this.progress=0;
  }

  update(deltaMs) {
    if(this.progress>=1) return false;
    this.elapsed=Math.min(this.duration,this.elapsed+Math.max(0,deltaMs));
    this.progress=clamp01(this.elapsed/this.duration);
    return this.progress<1;
  }

  getJointStates() {
    const t=smoothstep(this.progress);
    const fromOpen=this.from==="open",toOpen=this.form==="open";
    return [...this.joints.values()].sort((a,b)=>a.order-b.order).map(j=>{
      const start=fromOpen?j.openAngle:j.closedAngle;
      const end=toOpen?j.openAngle:j.closedAngle;
      return {...j,pivot:[...j.pivot],axis:[...j.axis],angle:mix(start,end,t)};
    });
  }

  get isAnimating(){return this.progress<1;}
}
