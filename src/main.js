import { Renderer } from "./engine/Renderer.js";
const canvas=document.querySelector("#game"),status=document.querySelector("#engine-status"),fpsElement=document.querySelector("#fps"),errorElement=document.querySelector("#error"),formButton=document.querySelector("#form-toggle"),formLabel=document.querySelector("#form-label");
try{
 const renderer=new Renderer(canvas);status.textContent="RENDERER ONLINE";
 formButton.addEventListener("click",()=>{const open=renderer.form!=="open";renderer.setForm(open?"open":"closed");formLabel.textContent=open?"OPEN BALL FORM":"CLOSED BALL FORM";formButton.textContent=open?"CLOSE BALL":"OPEN BALL";});
 let dragging=false,px=0,py=0,frames=0,last=performance.now();
 canvas.addEventListener("pointerdown",e=>{dragging=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!dragging)return;renderer.rotationY+=(e.clientX-px)*.008;renderer.rotationX=Math.max(-1.3,Math.min(1.3,renderer.rotationX+(e.clientY-py)*.008));px=e.clientX;py=e.clientY;});
 const stop=()=>dragging=false;canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
 canvas.addEventListener("wheel",e=>{e.preventDefault();renderer.zoom=Math.max(2.4,Math.min(8,renderer.zoom+e.deltaY*.005));},{passive:false});
 let pinch=null;canvas.addEventListener("touchmove",e=>{if(e.touches.length!==2)return;const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(pinch!==null)renderer.zoom=Math.max(2.4,Math.min(8,renderer.zoom+(pinch-d)*.015));pinch=d;},{passive:true});canvas.addEventListener("touchend",()=>pinch=null,{passive:true});
 new ResizeObserver(()=>renderer.resize()).observe(canvas);
 let renderFailed=false;
 function frame(now){
  if(renderFailed)return;
  try{
   renderer.render(now);
   frames++;
   if(now-last>=500){fpsElement.textContent=String(Math.round(frames*1000/(now-last)));frames=0;last=now;}
   requestAnimationFrame(frame);
  }catch(e){
   renderFailed=true;status.textContent="RENDER ERROR";errorElement.hidden=false;
   errorElement.textContent=e instanceof Error?(e.stack||e.message):String(e);
  }
 }
 requestAnimationFrame(frame);
}catch(e){status.textContent="ENGINE ERROR";errorElement.hidden=false;errorElement.textContent=e instanceof Error?e.message:String(e);}
