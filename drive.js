// Small offline 2D test drive. Not a map, vehicle model, or real-world physics.
export function advance(state, input, elapsed) {
  const dt = Math.min(Math.max(elapsed,0),.05);
  const power = input.engine && input.gas ? 18 : 0;
  const brake = input.brake ? 38 : 0;
  const drag = state.speed > 0 ? 3 + state.speed*.02 : 0;
  state.speed = Math.max(0,Math.min(input.reverse ? 18 : 180,state.speed+(power-brake-drag)*dt));
  state.offset = Math.max(-1.5,Math.min(1.5,state.offset+(input.steer||0)*dt*(state.speed/75)*(input.reverse?-1:1)));
  state.distance += state.speed*dt/3600;
}
export function startDrive(from,to) {
  const root=document.querySelector('.drive-screen'),canvas=document.querySelector('#drive-canvas'),ctx=canvas.getContext('2d');
  const state={speed:0,offset:0,distance:0}, input={engine:false,gas:false,brake:false,steer:0,reverse:false};
  const $=s=>root.querySelector(s), listeners=[];
  const on=(el,event,fn,options)=>{el.addEventListener(event,fn,options);listeners.push(()=>el.removeEventListener(event,fn,options));};
  let active=true,last=performance.now(),frame=0,camera=0,steerWheel=0,steerKeys=0,audio;
  $('#drive-route-label').textContent=from+' → '+to;
  function size(){canvas.width=Math.max(1,Math.floor(canvas.clientWidth*devicePixelRatio));canvas.height=Math.max(1,Math.floor(canvas.clientHeight*devicePixelRatio));}
  function draw(){
    const w=canvas.width,h=canvas.height,sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#72a4c1');sky.addColorStop(.55,'#cfdfdd');sky.addColorStop(.56,'#8eaa6d');sky.addColorStop(1,'#607a4c');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const horizon=h*.39, shift=-state.offset*w*.09;ctx.fillStyle='#788c7d';ctx.beginPath();ctx.moveTo(0,horizon);for(let x=0;x<=w;x+=w/12)ctx.lineTo(x,horizon-h*(.05+.035*Math.sin(x*0.015)));ctx.lineTo(w,horizon);ctx.fill();
    ctx.fillStyle='#42494b';ctx.beginPath();ctx.moveTo(w*.45+shift,horizon);ctx.lineTo(w*.55+shift,horizon);ctx.lineTo(w*1.2+shift,h);ctx.lineTo(-w*.2+shift,h);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#e8e7db';ctx.lineWidth=w*.005;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(w*.5+shift+side*w*.047,horizon);ctx.lineTo(w*.5+shift+side*w*.67,h);ctx.stroke()}
    const phase=(state.distance*120)%1;ctx.strokeStyle='#e8e7db';ctx.lineWidth=w*.005;for(let j=0;j<7;j++){const t=((j/7+phase)%1);const t2=Math.min(1,t+.07);ctx.beginPath();ctx.moveTo(w*.5+shift,horizon+(h-horizon)*t*t);ctx.lineTo(w*.5+shift,horizon+(h-horizon)*t2*t2);ctx.stroke();}
    if(camera===0){ctx.fillStyle='#102b35';ctx.fillRect(w*.43,h*.71,w*.14,h*.19);ctx.fillStyle='#287180';ctx.fillRect(w*.435,h*.72,w*.13,h*.14);ctx.fillStyle='#13222a';ctx.fillRect(w*.44,h*.84,w*.12,h*.025);ctx.fillStyle='#e8c073';ctx.fillRect(w*.44,h*.875,w*.12,h*.008)}
    else {ctx.fillStyle='#24343a';ctx.fillRect(0,h*.9,w,h*.1);ctx.strokeStyle='#899fa0';ctx.lineWidth=w*.004;ctx.strokeRect(w*.28,h*.91,w*.44,h*.16)}
  }
  function tick(now){if(!active)return;const dt=(now-last)/1000;last=now;input.steer=Math.max(-1,Math.min(1,steerWheel+steerKeys));advance(state,input,dt);draw();$('#speed-value').textContent=Math.round(state.speed);$('#drive-status').textContent=(input.engine?'ENGINE ON':'ENGINE OFF')+' · '+(input.reverse?'R':'D');frame=requestAnimationFrame(tick);}
  function hold(id,key){const el=$(id);const clear=e=>{input[key]=false;if(e?.pointerId!==undefined&&el.hasPointerCapture?.(e.pointerId))el.releasePointerCapture(e.pointerId)};on(el,'pointerdown',e=>{e.preventDefault();input[key]=true;el.setPointerCapture(e.pointerId)});on(el,'pointerup',clear);on(el,'pointercancel',clear);on(el,'lostpointercapture',()=>{input[key]=false});}
  hold('#drive-gas','gas');hold('#drive-brake','brake');
  for(const [id,value] of [['#drive-left',-1],['#drive-right',1]]){const el=$(id);on(el,'pointerdown',e=>{e.preventDefault();steerKeys=value;el.setPointerCapture(e.pointerId)});for(const event of ['pointerup','pointercancel','lostpointercapture'])on(el,event,()=>steerKeys=0);}
  const wheel=$('#drive-wheel');let pointer=null,startX=0;
  on(wheel,'pointerdown',e=>{e.preventDefault();pointer=e.pointerId;startX=e.clientX;wheel.setPointerCapture(pointer)});
  on(wheel,'pointermove',e=>{if(e.pointerId!==pointer)return;steerWheel=Math.max(-1,Math.min(1,(e.clientX-startX)/60));wheel.style.transform=`rotate(${steerWheel*100}deg)`});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])on(wheel,event,()=>{pointer=null;steerWheel=0;wheel.style.transform=''});
  on($('#drive-engine'),'click',()=>input.engine=!input.engine);
  on($('#drive-gear'),'click',()=>{if(state.speed<1){input.reverse=!input.reverse;$('#drive-gear').textContent=input.reverse?'R':'D'}});
  on($('#drive-camera'),'click',()=>camera=(camera+1)%2);
  on($('#drive-horn'),'pointerdown',()=>{try {audio ||= new AudioContext();const oscillator=audio.createOscillator(),gain=audio.createGain();oscillator.type='sawtooth';oscillator.frequency.value=140;gain.gain.value=.035;oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+.25)}catch{}});
  on(window,'keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();const key=e.key.toLowerCase();if(key==='w'||key==='arrowup')input.gas=true;if(key==='s'||key==='arrowdown')input.brake=true;if(key==='a'||key==='arrowleft')steerKeys=-1;if(key==='d'||key==='arrowright')steerKeys=1;});
  on(window,'keyup',e=>{const key=e.key.toLowerCase();if(key==='w'||key==='arrowup')input.gas=false;if(key==='s'||key==='arrowdown')input.brake=false;if(['a','arrowleft','d','arrowright'].includes(key))steerKeys=0});
  on(window,'blur',()=>{input.gas=false;input.brake=false;steerKeys=0;steerWheel=0});
  on(document,'visibilitychange',()=>{if(document.hidden){input.gas=false;input.brake=false;steerKeys=0;steerWheel=0;}});
  on(window,'resize',size);on($('#drive-exit'),'click',stop);
  function stop(){active=false;cancelAnimationFrame(frame);listeners.forEach(fn=>fn());audio?.close();root.hidden=true;document.querySelector('#open-route').focus();}
  root.hidden=false;size();frame=requestAnimationFrame(tick);
}
