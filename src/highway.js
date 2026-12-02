import * as THREE from 'three';

// Lightweight, procedural highway environment; shared geometries and materials keep it mobile-friendly.
export function createHighway(scene, {paint, weather='Clear', timeOfDay='Day', destination}) {
  scene.background = new THREE.Color('#a8d4ed');
  scene.fog = new THREE.Fog('#d5e4dd', weather === 'Fog' ? 40 : 190, weather === 'Fog' ? 150 : 420);
  const ambient = new THREE.HemisphereLight(0xdcefff, 0x8c7851, 1.8);scene.add(ambient);
  const sun = new THREE.DirectionalLight(0xfff3d8, 2.0);
  sun.position.set(-60, 95, 35); scene.add(sun);
  // Gradient sky is fixed around the player, so daytime stays visible on long routes.
  const sky = new THREE.Mesh(new THREE.SphereGeometry(490,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false, uniforms:{top:{value:new THREE.Color('#428cc5')},bottom:{value:new THREE.Color('#e4f0eb')}},vertexShader:'varying vec3 vPos; void main(){vPos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main(){float h=clamp(normalize(vPos).y*1.4+0.12,0.0,1.0); gl_FragColor=vec4(mix(bottom,top,h),1.0);}' }));scene.add(sky);
  const materials = new Map();
  const material = (color, extra={}) => {
    const key = color + JSON.stringify(extra);
    if (!materials.has(key)) materials.set(key,new THREE.MeshStandardMaterial({color,roughness:.8,...extra}));
    return materials.get(key);
  };
  const geometry = new Map();
  const cube = (group,w,h,d,color,x,y,z,extra={}) => {
    const key = `${w},${h},${d}`;
    if (!geometry.has(key)) geometry.set(key,new THREE.BoxGeometry(w,h,d));
    const mesh=new THREE.Mesh(geometry.get(key),material(color,extra));mesh.position.set(x,y,z);group.add(mesh);return mesh;
  };
  const wheelGeo=new THREE.CylinderGeometry(.48,.48,.34,16);
  const hubGeo=new THREE.CylinderGeometry(.22,.22,.35,12);
  function wheel(parent,x,z,r=.48) {
    const wheel=new THREE.Group(); wheel.position.set(x,r,z);wheel.rotation.z=Math.PI/2;
    const tire=new THREE.Mesh(wheelGeo,material('#202422'));wheel.add(tire);
    wheel.add(new THREE.Mesh(hubGeo,material('#a6aaa3',{metalness:.55,roughness:.4})));parent.add(wheel);return wheel;
  }
  // Repeating generated asphalt avoids large downloads and gives the road a less flat finish.
  let seed=29017; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const roadCanvas=document.createElement('canvas');roadCanvas.width=256;roadCanvas.height=256;const roadCtx=roadCanvas.getContext('2d');
  roadCtx.fillStyle='#515957';roadCtx.fillRect(0,0,256,256);
  for(let i=0;i<6500;i++){const shade=68+Math.floor(random()*45);roadCtx.fillStyle=`rgba(${shade},${shade+3},${shade+1},${.12+random()*.24})`;roadCtx.fillRect(random()*256,random()*256,1+random()*2,1+random()*2)}
  const roadTexture=new THREE.CanvasTexture(roadCanvas);roadTexture.wrapS=roadTexture.wrapT=THREE.RepeatWrapping;roadTexture.repeat.set(3,90);roadTexture.colorSpace=THREE.SRGBColorSpace;
  cube(scene,440,.1,1000,'#a9b68a',0,-.16,-200);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(21,1000),new THREE.MeshStandardMaterial({map:roadTexture,roughness:.95}));road.rotation.x=-Math.PI/2;road.position.set(0,.002,-200);scene.add(road);
  cube(scene,1.15,.1,1000,'#b7ab8b',-10.4,.01,-200);
  cube(scene,1.15,.1,1000,'#b7ab8b',10.4,.01,-200);
  cube(scene,.15,.03,1000,'#e9e4c9',-9.55,.025,-200);
  cube(scene,.15,.03,1000,'#e9e4c9',9.55,.025,-200);
  // Low-poly distant hills create a horizon without external textures.
  for(let i=0;i<15;i++) {
    const hill=new THREE.Mesh(new THREE.ConeGeometry(20+(i%4)*7,17+(i%3)*6,5),material(i%2?'#8c9886':'#9ca58f'));
    hill.position.set(-180+i*26,5,-235-(i%3)*18);hill.rotation.y=i;scene.add(hill);
  }
  const markings=[];
  for(let z=-360;z<40;z+=12){const g=new THREE.Group();cube(g,.18,.03,6,'#e0c574',0,.03,0);cube(g,.13,.03,6,'#ebe6d2',-4.7,.03,0);cube(g,.13,.03,6,'#ebe6d2',4.7,.03,0);g.position.z=z;scene.add(g);markings.push(g);}
  // Soft contact patches ground vehicles without expensive real-time shadow maps.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=64;shadowCanvas.height=64;const shadowCtx=shadowCanvas.getContext('2d');
  const gradient=shadowCtx.createRadialGradient(32,32,2,32,32,32);gradient.addColorStop(0,'rgba(0,0,0,.42)');gradient.addColorStop(1,'rgba(0,0,0,0)');shadowCtx.fillStyle=gradient;shadowCtx.fillRect(0,0,64,64);
  const shadowTexture=new THREE.CanvasTexture(shadowCanvas);const shadowMaterial=new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false});const shadowGeometry=new THREE.PlaneGeometry(1,1);
  const addShadow=(parent,w,d)=>{const shadow=new THREE.Mesh(shadowGeometry,shadowMaterial);shadow.rotation.x=-Math.PI/2;shadow.scale.set(w,d,1);shadow.position.y=.025;parent.add(shadow)};
  const roadside=[];
  const foliage=new THREE.SphereGeometry(1,7,5);
  const post=(group,x,z)=>{cube(group,.16,1.2,.16,'#ece6d2',x,.6,z);cube(group,.18,.25,.18,'#222b27',x,1,z)};
  function tree(group,x,z,variant){
    cube(group,.35,3,.35,'#735740',x,1.5,z);
    const leaf=new THREE.Mesh(foliage,material(variant?'#5b7652':'#71875a'));leaf.position.set(x,3.8,z);leaf.scale.set(2.4,2,2.3);group.add(leaf);
    const leaf2=new THREE.Mesh(foliage,material('#6c8358'));leaf2.position.set(x+.8,3.5,z+.2);leaf2.scale.set(1.4,1.4,1.4);group.add(leaf2);
  }
  function sign(group,x,z){
    cube(group,.15,4,.15,'#a3a59a',x,2,z);
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=160;const ctx=canvas.getContext('2d');
    ctx.fillStyle='#276047';ctx.fillRect(0,0,512,160);ctx.strokeStyle='#f5f2dd';ctx.lineWidth=6;ctx.strokeRect(7,7,498,146);ctx.fillStyle='#fffbed';ctx.font='bold 46px sans-serif';ctx.fillText(destination.toUpperCase().slice(0,15),26,70);ctx.font='28px sans-serif';ctx.fillText('MOTORWAY  →',26,122);
    const texture=new THREE.CanvasTexture(canvas);const signMat=new THREE.MeshStandardMaterial({map:texture,roughness:1});
    const face=new THREE.Mesh(new THREE.PlaneGeometry(5,1.55),signMat);face.position.set(x,4.2,z+.1);group.add(face);
  }
  for(let i=0;i<26;i++){
    const group=new THREE.Group();group.position.z=-i*16;scene.add(group);post(group,-10.8,0);post(group,10.8,0);
    if(i%2===0){cube(group,.14,.15,15,'#9fa9a3',-11.7,.85,-6);cube(group,.14,.15,15,'#9fa9a3',11.7,.85,-6);cube(group,.12,.85,.12,'#8b9792',-11.7,.42,-2);cube(group,.12,.85,.12,'#8b9792',11.7,.42,-2);tree(group,-17-(i%3)*3,-4,i%4===0);}
    if(i%3===0)tree(group,17+(i%4)*2,-2,i%2===0);
    if(i===5||i===18)sign(group,-15,-2);
    if(i===10||i===21){ // roadside dhaba shelter
      cube(group,7,2.7,4,'#ddc39a',18,1.35,-2);cube(group,7.7,.3,4.7,'#8d4e37',18,2.85,-2);
      cube(group,2,1.8,.08,'#395446',18,.9,.05);cube(group,5,.16,.4,'#d1b672',18,3.1,.1);
    }
    roadside.push(group);
  }
  const truck=new THREE.Group();truck.position.x=2.5;scene.add(truck);addShadow(truck,5,10);
  const part=(w,h,d,c,x,y,z,opts)=>cube(truck,w,h,d,c,x,y,z,opts);
  part(2.65,.5,7.8,'#252b28',0,.75,.1);part(2.7,2.4,2.2,paint,0,2.25,-2.55,{metalness:.12,roughness:.45});
  part(2.5,2.55,5.05,'#d5d8d3',0,2.32,1.1);part(2.62,.18,5.1,'#c69b62',0,3.34,1.1);
  part(2.5,.20,5.0,'#244f68',0,3.45,1.1);part(2.4,.12,5,'#526d69',0,3.56,1.1);
  part(2.7,.28,5.15,'#263e4c',0,1.12,1.1);part(2.7,.12,5.15,'#d1b16c',0,1.65,1.1);part(2.7,.07,5.15,'#bd644a',0,2.92,1.1);
  for(let z=-.9;z<3.3;z+=.75){part(.12,2.08,.12,'#c3945a',-1.28,2.2,z);part(.12,2.08,.12,'#c3945a',1.28,2.2,z)}
  for(let x of [-1.34,1.34]){part(.04,.15,4.65,'#285c7f',x,2.35,1.1);part(.04,.06,4.65,'#deb573',x,2.05,1.1)}
  for(let x of [-1.34,1.34]){part(.12,.25,2.1,'#1b4659',x,1.18,-2.4);part(.08,.08,2.1,'#deb168',x,1.42,-2.4);part(.12,.75,.85,'#497c8b',x,2.55,-2.38);part(.06,.04,1.6,'#e3af65',x,1.95,-2.4);}
  part(2.2,.9,.05,'#779aa2',0,2.65,-3.68,{metalness:.25,roughness:.25});part(.06,.93,.08,'#d7ad68',0,2.65,-3.72);part(2.5,.3,.12,'#e7be6f',0,3.49,-3.67);part(2.8,.15,.5,'#236f73',0,3.62,-3.5);part(2.65,.08,.15,'#deb573',0,3.7,-3.68);
  part(2.7,.27,.18,'#ccc1a7',0,1.15,-3.75,{metalness:.7,roughness:.25});part(1.8,.5,.12,'#26312d',0,1.55,-3.72);for(let y=1.37;y<1.8;y+=.12)part(1.55,.025,.04,'#a2aaa2',0,y,-3.8);part(2.55,.22,.12,'#208b88',0,.91,-3.8);part(2.4,.05,.04,'#e4aa5b',0,.92,-3.88);
  for(let x of [-.95,.95]){part(.38,.2,.1,'#f6de9e',x,1.32,-3.8,{emissive:'#86652e',emissiveIntensity:.4});part(.45,.48,.1,'#1f2926',x*1.5,2.9,-2.7);part(.09,.65,.09,'#969d96',x*1.4,2.65,-2.7)}
  part(2.6,.34,.15,'#dbc497',0,1.1,3.7);part(2.4,.16,.12,'#d85e3b',0,1.54,3.7);
  const tailCanvas=document.createElement('canvas');tailCanvas.width=512;tailCanvas.height=256;const tailCtx=tailCanvas.getContext('2d');tailCtx.fillStyle='#174b69';tailCtx.fillRect(0,0,512,256);tailCtx.strokeStyle='#f0bb58';tailCtx.lineWidth=15;tailCtx.strokeRect(10,10,492,236);tailCtx.fillStyle='#f7df9c';tailCtx.font='bold 56px sans-serif';tailCtx.textAlign='center';tailCtx.fillText('EURO',256,104);tailCtx.font='bold 43px sans-serif';tailCtx.fillText('HAULAGE',256,165);tailCtx.fillStyle='#e7654b';tailCtx.fillRect(35,195,442,12);
  const tailTexture=new THREE.CanvasTexture(tailCanvas);tailTexture.colorSpace=THREE.SRGBColorSpace;const tail=new THREE.Mesh(new THREE.PlaneGeometry(2.25,1.18),new THREE.MeshStandardMaterial({map:tailTexture,roughness:.7}));tail.position.set(0,2.7,3.68);truck.add(tail);
  for(let x of [-1.05,1.05])part(.3,.18,.12,'#ba382e',x,1.32,3.78,{emissive:'#7b1d10',emissiveIntensity:.4});
  for(let x of [-1.24,1.24]){part(.11,.18,4.7,'#78918b',x,.62,.95);part(.12,.18,4.7,'#b7ad92',x,.85,.95)}
  const wheels=[];for(const x of [-1.36,1.36])for(const z of [-2.5,1.3,2.8])wheels.push(wheel(truck,x,z));
  function trafficVehicle(i){
    const group=new THREE.Group(), isTruck=i%3===0;addShadow(group,3.6,isTruck?7:5);
    if(isTruck){cube(group,2.35,.7,5.8,'#303834',0,.75,0);cube(group,2.2,2.4,3.7,i%2?'#9b7251':'#859c93',0,2.2,1);cube(group,2.2,2,1.8,'#d5d3bb',0,1.9,-1.85);cube(group,2.1,.15,.1,'#e6be75',0,1.05,2.9)}
    else {cube(group,2.1,.7,4,i%2?'#e6e1d3':'#9a4d40',0,.9,0);cube(group,1.85,.75,2,'#727f7c',0,1.55,-.15);cube(group,1.8,.12,.1,'#b73e31',0,1.03,2.03)}
    for(let x of [-1.05,1.05])for(let z of [-1.2,1.25])wheel(group,x,z);
    group.position.set(i%2?2.5:7,0,-55-i*40);scene.add(group);return group;
  }
  const headlights = new THREE.SpotLight(0xffedc8,0,75,Math.PI/5,.6,1);headlights.position.set(0,1.6,-3.7);headlights.target.position.set(0,.1,-30);truck.add(headlights,headlights.target);
  let rain=null;
  if(weather==='Rain'||weather==='Auto'){
    const positions=new Float32Array(1000*3);for(let i=0;i<1000;i++){positions[i*3]=(random()-.5)*60;positions[i*3+1]=random()*35;positions[i*3+2]=-random()*150+20}
    const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xc8ddec,size:.13,transparent:true,opacity:.7,depthWrite:false}));scene.add(rain);
  }
  let elapsed=0,lightState=-1,wetness=weather==='Rain'?1:0,fogAmount=weather==='Fog'?1:0;
  function lighting(night){
    const n=Math.max(0,Math.min(1,night));ambient.intensity=1.8-n*1.35;sun.intensity=2-n*1.85;headlights.intensity=n*100;
    sky.material.uniforms.top.value.set('#428cc5').lerp(new THREE.Color('#0d1831'),n);
    sky.material.uniforms.bottom.value.set('#e4f0eb').lerp(new THREE.Color('#37485c'),n);
    scene.fog.color.set('#d5e4dd').lerp(new THREE.Color('#28374b'),n);scene.background.copy(scene.fog.color);
  }
  lighting(timeOfDay==='Night'?1:0);
  return {truck,wheels,trafficVehicle,weatherName(){return fogAmount>.45?'FOG':wetness>.3?'RAIN':'CLEAR'},update(motion,speed,dt){
    elapsed+=dt;if(timeOfDay==='Cycle'){const phase=(1-Math.cos(elapsed*Math.PI*2/180))/2;if(Math.abs(phase-lightState)>.01){lighting(phase);lightState=phase}}
    if(weather==='Auto'){
      const phase=elapsed%120;
      const targetRain=phase<20?0:phase<35?(phase-20)/15:phase<60?1:phase<75?1-(phase-60)/15:0;
      const targetFog=phase<70?0:phase<85?(phase-70)/15:phase<105?1:1-(phase-105)/15;
      wetness+=(targetRain-wetness)*Math.min(1,dt*.5);fogAmount+=(targetFog-fogAmount)*Math.min(1,dt*.5);
      scene.fog.near=190-150*fogAmount;scene.fog.far=420-270*fogAmount;
    }
    if(rain){rain.material.opacity=.7*wetness;rain.visible=wetness>.01;if(rain.visible){const positions=rain.geometry.attributes.position;for(let i=0;i<positions.count;i++){let y=positions.getY(i)-dt*15;positions.setY(i,y<0?35:y)}positions.needsUpdate=true;}}
    road.material.roughness=.95-wetness*.28;
    markings.forEach(g=>{g.position.z+=motion;if(g.position.z>45)g.position.z-=408;if(g.position.z< -363)g.position.z+=408});
    roadside.forEach(g=>{g.position.z+=motion;if(g.position.z>40)g.position.z-=416;if(g.position.z< -376)g.position.z+=416});
    wheels.forEach(w=>w.rotation.x-=speed*.012);
  }};
}
