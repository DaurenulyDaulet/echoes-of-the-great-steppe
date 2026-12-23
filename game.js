const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(68,1,.05,160)
const renderer=new THREE.WebGLRenderer({antialias:true})
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth,innerHeight)
}
onresize=resize
resize()
scene.background=new THREE.Color(0x8fcbd5)
scene.fog=new THREE.FogExp2(0xffdfad,.019)
scene.add(new THREE.HemisphereLight(0xfff8da,0xf6bc97,1.85))
const sun=new THREE.DirectionalLight(0xffe9bf,2.1)
sun.position.set(-12,18,9)
scene.add(sun)
renderer.shadowMap.enabled=true
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-23,right:23,top:23,bottom:-23,far:70})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.0005
const clay=0xc47949, sand=0xe8b87a, teal=0x147979, wood=0x673b2b
const blocks=[],cube=new THREE.BoxGeometry(),materials=new Map()
function mesh(g,c,x,y,z){
  if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,flatShading:true}))
  const m=new THREE.Mesh(g,materials.get(c))
  scene.add(m)
  m.position.set(x,y,z)
  m.castShadow=m.receiveShadow=true
  return m
}
function box(x,y,z,w,h,d,c,solid=false){
  const m=mesh(cube,c,x,y,z)
  m.scale.set(w,h,d)
  if(solid)blocks.push([x,z,w/2+.32,d/2+.32])
  return m
}
function round(x,y,z,r,t,h,c){
  return mesh(new THREE.CylinderGeometry(t,r,h,16),c,x,y,z)
}
box(0,-.1,0,150,.2,150,sand).castShadow=false
for(let i=0;i<36;i++){
  const a=i*2.4
  mesh(new THREE.ConeGeometry(12,10+7*Math.sin(i),6),0x997966,46*Math.cos(a),2,46*Math.sin(a))
}
for(let i=0;i<220;i++){
  const x=13*Math.sin(i*24.5),z=13*Math.cos(i*13.7)
  box(x,.005,z,.15+i%5*.06,.01,.1,0xd6a46e).rotation.y=i
}
// A stylized plaza inspired by the trading oasis, not a surveyed reconstruction.
for(const s of [-1,1]){
  box(s*13,2,0,1,4,28,clay,true)
  box(0,2,13*s,26,4,1,clay,true)
  for(let j=-12;j<=12;j+=2){
    box(s*13,4.3,j,1,.6,1,clay)
    box(j,4.3,s*13,1,.6,1,clay)
  }
  for(let z of [-9,0,9]){
    const x=s*10,h=z===0?4:5
    box(x,h/2,z,5,h,5,clay,true)
    box(x,h,z,5.3,.3,5.3,sand)
    box(x-s*2.51,1,z,.08,2,1.3,wood)
    for(let i=-2;i<=2;i++)box(x-s*2.6,h-.5,z+i,.55,.18,.19,wood)
    if(z===-9)mesh(new THREE.SphereGeometry(2.1,20,10,0,Math.PI*2,0,Math.PI/2),teal,x,h,z)
  }
  round(5*s,3.5,-10,1.25,.9,7,clay)
  for(let h of [5.8,6.3,7])round(5*s,h,-10,1.08,1.08,.2,teal)
  round(5*s,7.9,-10,1.2,.05,1.65,teal)
  blocks.push([5*s,-10,1.5,1.5])
}
box(0,3,-11,8,6,2,clay,true)
box(0,2,-9.96,3.7,4,.1,wood)
for(let i=-5;i<=5;i++){
  const a=i*Math.PI/10
  box(2*Math.sin(a),3.7+2*Math.cos(a),-9.8,.63,.5,.4,i%2?teal:sand).rotation.z=-a
}
for(let i of [-1,1])box(i*2,1.85,-9.8,.5,3.7,.4,teal)
const sites=[
 [-4,2,'The market','Merchants knew Otrar by several names, including Farab. It was the centre of an oasis.'],
 [4,-1,'The caravan','Trade routes connected Otrar to Taraz in the east. Travellers also carried knowledge, including techniques for making paper.'],
 [0,-7,'The city gate','A route from Otrar crossed the Kyzylkum Desert to reach Khorezm in the southwest.']
]
const marks=sites.map(([x,z],i)=>{
  box(x,.45,z,2,.9,1,wood,true)
  for(let k=-1;k<=1;k++){
    round(x+k*.55,1.16,z,.19,.32,.52,i===1?teal:clay)
    round(x+k*.55,1.5,z,.32,.14,.18,sand)
  }
  if(i!==2){
    for(const s of [-1,1])box(x+s*1.35,1.4,z,.1,2.8,.1,wood,true)
    for(let j=-3;j<=3;j++){
      const c=j%2?0xffdf99:i?teal:0xa63929
      box(x+j*.45,2.8,z,.45,.12,2,c)
      box(x+j*.45,2.6,z+1,.45,.37,.07,c)
    }
  }
  const marker=mesh(new THREE.OctahedronGeometry(.34),0xffbd21,x,3.5,z)
  marker.material=new THREE.MeshBasicMaterial({color:0xffcf46})
  return marker
})
const keys=new Set(),seen=new Set(),panel=document.querySelector('aside')
const task=document.querySelector('#task'),hint=document.querySelector('#hint')
let yaw=0,near=-1,drag=null,last=0,finished=false
camera.position.set(0,1.65,9)
function closePanel(){panel.hidden=true;keys.clear()}
function modal(html){
  keys.clear()
  panel.innerHTML=html
  panel.hidden=false
}
function inspect(){
  if(!panel.hidden||near<0)return
  seen.add(near)
  marks[near].material.color.set(0x83ffcf)
  const site=sites[near]
  modal('<b>FIELD NOTES / '+seen.size+' OF 3</b><h1>'+site[2]+'</h1><p>'+site[3]+'</p><button id="next">'+(seen.size===3?'Test your knowledge':'Continue')+'</button>')
  panel.querySelector('button').onclick=seen.size===3?quiz:closePanel
}
function quiz(){
  modal('<b>FINAL QUESTION</b><h1>Which city lay east of Otrar?</h1><button>Khorezm</button><button>Taraz</button><p></p>')
  panel.querySelectorAll('button')[0].onclick=()=>panel.querySelector('p').textContent='Khorezm was a region to the southwest. Try again.'
  panel.querySelectorAll('button')[1].onclick=()=>{
    finished=true
    modal('<b>JOURNEY COMPLETE</b><h1>Taraz lies to the east.</h1><p>You collected all three notes. This imagined square illustrates real trade connections.</p><p><a href="https://whc.unesco.org/en/tentativelists/6568/" target="_blank" rel="noopener">Read the UNESCO entry ↗</a></p><button>Explore</button><button>Restart</button>')
    panel.querySelector('button').onclick=closePanel
    panel.querySelectorAll('button')[1].onclick=()=>location.reload()
  }
}
onkeydown=e=>{
  if(e.code==='Escape')closePanel()
  if(e.code==='KeyE'&&!e.repeat)inspect()
  if(panel.hidden)keys.add(e.code)
}
onkeyup=e=>keys.delete(e.code)
onblur=()=>{keys.clear();drag=null}
const canvas=renderer.domElement
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX}
canvas.onpointermove=e=>{if(drag!==null&&panel.hidden){yaw-=(e.clientX-drag)*.006;drag=e.clientX}}
canvas.onlostpointercapture=()=>drag=null
for(const button of document.querySelectorAll('#pad button')){
  button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);keys.add(button.dataset.k)}
  button.onlostpointercapture=()=>keys.delete(button.dataset.k)
}
hint.onclick=inspect
function free(x,z){return !blocks.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}
function frame(t){
  const dt=Math.min(.05,(t-last)/1000)
  last=t
  const p=camera.position
  if(panel.hidden){
    yaw+=dt*2*(keys.has('ArrowLeft')-keys.has('ArrowRight'))
    camera.rotation.y=yaw
    const f=keys.has('KeyW')-keys.has('KeyS'),r=keys.has('KeyD')-keys.has('KeyA')
    const dx=(r*Math.cos(yaw)-f*Math.sin(yaw))*dt*4
    const dz=(-f*Math.cos(yaw)-r*Math.sin(yaw))*dt*4
    if(free(p.x+dx,p.z))p.x+=dx
    if(free(p.x,p.z+dz))p.z+=dz
  }
  const distances=sites.map(([x,z])=>Math.hypot(x-p.x,z-p.z))
  near=distances.findIndex(d=>d<3)
  const target=distances.map((_,i)=>i).filter(i=>!seen.has(i)).sort((a,b)=>distances[a]-distances[b])[0]
  task.textContent=finished?'Journey complete':seen.size+' / 3 notes · '+(target===undefined?'Inspect a stall to take the quiz':sites[target][2]+' · '+Math.ceil(distances[target])+' m')
  const message=near<0?'Walk to a golden diamond':'E · '+sites[near][2]
  if(hint.textContent!==message)hint.innerHTML=near<0?message:'<button>'+message+'</button>'
  marks.forEach((m,i)=>{m.rotation.y=t*.002;m.position.y=3.52+.13*Math.sin(t*.003+i)})
  renderer.render(scene,camera)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
