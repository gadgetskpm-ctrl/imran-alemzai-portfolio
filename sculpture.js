// Vector operations from oframe/ogl (Unlicense), revision 385ce65c352c70734a36dc98c787fdd1d30ddb3b
import {normalize,subtract} from './Vec3Func.js';
const canvas=document.querySelector('#sculpture'),ctx=canvas.getContext('2d'),stage=canvas.parentElement;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const {sin,cos,PI}=Math;
let x=0,y=0,tx=0,ty=0,frame=0,visible=true;
function point(t){
 const r=1.61+.66*cos(3*t),a=2*t+.25,b=.28+y,c=.12+x;
 const X=r*cos(a),Y=r*sin(a),Z=1.14*sin(3*t);
 const u=X*cos(c)-Z*sin(c),v=X*sin(c)+Z*cos(c);
 return [u,Y*cos(b)-v*sin(b),Y*sin(b)+v*cos(b)]
}
function draw(){
 frame=0;
 const w=canvas.width;
 ctx.setTransform(w/6,0,0,w/6,w*.5,w*.49);ctx.clearRect(-3,-3,6,6.2);
 let list=[];
 for(let i=0;i<216;i++){
  const t=i*PI/108,p=point(t),n=normalize([],subtract([],point(t+.001),point(t-.001)));
  list.push({p,n,i});
 }
 list.sort((a,b)=>a.p[2]-b.p[2]);
 for(const {p:[a,b,z],n,i} of list){
  const s=6/(6-z*.34),r=.576*s;
  ctx.save();ctx.translate(a*s,b*s);
  const angle=Math.atan2(n[1],n[0]);ctx.rotate(angle);
  ctx.scale(Math.max(.08,Math.abs(n[2]))*r,r);
  const lime=i>=12&&i<26||i>=154&&i<171;
  const gradient=ctx.createLinearGradient(0,-1,0,1);
  const palette=lime?['#547601','#daff76','#a6ec00','#3b5b00','#9de100','#e1ff9f','#669300']:['#505354','#fafbf5','#888d88','#181a1c','#686e71','#f4f8f7','#383b3e'];
  [0,.105,.24,.55,.76,.93,1].forEach((v,j)=>gradient.addColorStop(v,palette[j]));
  ctx.beginPath();ctx.arc(0,0,1,0,PI*2);
  ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle=lime?'#243800':'#08090b';ctx.lineWidth=.038;ctx.stroke();
  ctx.fillStyle='rgba(0,0,0,'+Math.max(0,.16-z*.122)+')';ctx.fill();ctx.restore()
 }
}
function move(){x+=(tx-x)*.16;y+=(ty-y)*.16;draw();if(visible&&Math.abs(tx-x)+Math.abs(ty-y)>.002)frame=requestAnimationFrame(move)}
function update(){if(!frame&&visible)frame=requestAnimationFrame(move)}
function resize(){canvas.width=canvas.height=Math.min(1300,Math.round(stage.clientWidth*Math.min(devicePixelRatio,2)));draw()}
new ResizeObserver(resize).observe(stage);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)update()}).observe(stage);
stage.addEventListener('pointermove',e=>{if(reduce.matches||e.pointerType==='touch')return;
const box=stage.getBoundingClientRect();tx=(e.clientX-box.left)/box.width-.5;ty=(e.clientY-box.top)/box.height-.5;update()});
stage.addEventListener('pointerleave',()=>{tx=ty=0;update()});
stage.addEventListener('click',()=>{tx=x>.15?-.4:.55;ty=y>.1?-.21:.35;if(reduce.matches){x=tx;y=ty;draw()}else update()});
resize();stage.classList.add('rendered');stage.disabled=false;
