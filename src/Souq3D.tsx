import {useEffect,useRef,useState, type ReactNode} from 'react'
import * as T from 'three'
import {shops} from './shop'
import './souq3d.css'

// Local coordinates: the street runs along +X, front doors face +Z.
function bazaar(level:number,inside:boolean,stock:number[],stars:number){
  const scene=new T.Scene(),mall=level===5,w=[0,5,6,7,9,12][level]
  const stone=0xffdda6,cream=0xfff0cc,teal=0x007e73,deep=0x11494e,
    wood=0x924629,gold=0xf5a425,red=0xd94a28,glass=0x348eaa
  const colors=[red,teal,gold,0x93af34,0xa43951,0x4089cb,cream]
  const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16),new T.SphereGeometry(.5,10,7)]
  const batches=shapes.map(()=>[] as [T.Matrix4,number][])
  function part(x:number,y:number,z:number,a:number,b:number,c:number,color:number,shape=0,rx=0,ry=0,rz=0){
    batches[shape].push([new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(a,b,c)),color])
  }
  function sign(text:string,y:number,z:number,size:number){
    const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=160
    const g=sheet.getContext('2d')!
    g.fillStyle='#064a46';g.fillRect(0,0,1024,160)
    g.lineWidth=6;g.strokeStyle='#ffcb62';g.strokeRect(7,7,1010,146)
    g.fillStyle='#fff4c9';g.textAlign='center';g.direction='rtl';g.font='bold 102px sans-serif'
    g.fillText(text,512,108,930)
    for(const x of [70,954]){g.save();g.translate(x,80);g.rotate(.785);g.fillStyle='#ffc557';g.fillRect(-18,-18,36,36);g.restore()}
    const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(size,size/6.4),new T.MeshBasicMaterial({map}))
    mesh.position.set(0,y,z);scene.add(mesh)
  }
  function palm(x:number,z:number,h:number){
    part(x,h/2,z,.2,h,.2,wood,1)
    for(let i=0;i<9;i++){
      const a=i*2.4
      part(x+.53*Math.sin(a),h+.12*(i%3),z+.53*Math.cos(a),.44,.2,1.58,[0x277546,0x679735,0x399259][i%3],2,0,a)
      part(x+.94*Math.sin(a),h-.18,z+.94*Math.cos(a),.27,.53,.27,0x488b43,2)
    }
    part(x,.23,z,.86,.46,.86,0xc36738,1)
    part(x,.46,z,.95,.1,.95,stone,1)
  }
  function trader(x:number,z:number,color:number){
    part(x,.04,z,.66,.03,.43,0xbb8556,2)
    for(const d of [-1,1]){
      part(x+d*.1,.12,z,.13,.22,.21,wood)
      part(x+d*.206,.66,z,.105,.48,.13,color,1,0,0,d*.19)
    }
    part(x,.54,z,.39,.82,.34,color,1)
    part(x,1.1,z,.35,.42,.35,0x85482a,2)
    part(x,1.25,z,.422,.2,.4,cream,2)
    for(const d of [-1,1])part(x+d*.078,1.11,z+.165,.032,.04,.026,0x221414,2)
  }
  // Pavement, inlaid tiles and street edging
  part(0,-.22,.55,w+4,.36,7.9,0xc37d48)
  part(0,-.052,.55,w+4,.1,7.9,0xeab77c)
  for(let i=0;i<w+4;i++)for(let j=0;j<7;j++)
    part(i-(w+3)/2,.002,j-.0-2.5,.985,.016,.985,(i+j)%2?0xf9cf91:0xf4c383)
  for(let i=0;i<(w+4)*2;i++)part((i+.5)/2-w/2-2,.01,4.14,.49,.15,.25,i%2?cream:teal)
  for(const d of [-1,1])palm(d*(w/2+1),-.94,mall?4.6:3.26)
  part(0,1.38,-2.16,w,2.76,.18,stone)
  for(const d of [-1,1]){
    part(d*(w/2-.09),1.37,0,.18,2.74,4.3,stone)
    part(d*w/2,.27,0,.06,.5,4.35,teal)
    for(let j=0;j<3;j++){
      part(d*(w/2+.02),1.68,j*1.12-1.14,.07,1.27,.83,deep)
      for(let k=0;k<6;k++)part(d*(w/2+.07),1.18+k*.19,j*1.12-1.14,.07,.092,.78,teal)
    }
  }
  function rack(x:number,z:number,width:number,n:number){
    part(x,1,z-.18,width,2,.09,wood)
    for(let row=0;row<4;row++){
      const y=.18+.47*row
      part(x,y,z,width,.074,.47,0xcd773a)
      for(let j=0;j<Math.floor(width/.26);j++){
        const k=(j+n+row)%Math.max(1,stock.length)
        if(stock[k]===0)continue
        const u=x-width/2+.16+j*.26
        part(u,y+.19,z,.207,.315,.216,colors[(k+n)%7],row%2)
        part(u,y+.21,z+.11,.15,.09,.014,cream)
        if(row%2)part(u,y+.36,z,.14,.045,.14,gold,1)
      }
    }
  }
  const bays=Math.max(2,level)
  for(let i=0;i<bays;i++)rack((i+.5-bays/2)*(w-.5)/bays,-1.7,(w-.5)/bays-.09,i)
  if(inside)for(const d of [-1,1])rack(d*(w/2-.96),.18,1.33,2)
  trader(-.48,.46,cream)
  part(-.32,.42,1.25,2.12,.84,.68,teal)
  part(-.32,.87,1.25,2.25,.1,.78,wood)
  for(let j=0;j<7;j++)part(-1.22+j*.3,.43,1.6,.06,.65,.03,gold)
  part(-.83,1.046,1.23,.47,.29,.34,deep)
  part(-.83,1.1,1.41,.32,.09,.018,0xa5efcf)
  if(!inside){
    part(0,2.77,0,w+.28,.27,4.61,cream)
    part(0,2.97,0,w+.06,.16,4.42,teal)
    part(0,3.06,0,w-.38,.04,4,0xe7be85)
    for(let i=0;i<=bays;i++)part((i/bays-.5)*(w-.25),1.3,2,.15,2.6,.2,deep)
    if(level>=3){
      const floors=level-2
      for(let f=0;f<floors;f++){
        const y=3.98+f*2
        part(0,y,0,w,1.96,4.3,deep)
        for(let i=0;i<w;i++){
          const x=i+.5-w/2
          part(x,y,2.16,.93,1.68,.068,(i+f)%3?glass:0x58b2bb)
          part(x,y+.51,2.204,.91,.08,.025,0x99d9d7)
          part(x-.48,y,2.21,.06,1.84,.12,gold)
        }
        for(const d of [-1,1])for(let i=0;i<4;i++)part(d*w/2,y,i-1.5,.09,1.63,.93,glass)
        part(0,y+.95,0,w+.46,.17,4.6,cream)
        part(0,y+1.06,0,w+.35,.065,4.52,gold)
      }
      if(mall){
        part(0,5.83,2.33,3.3,5.94,.37,deep)
        for(let i=-2;i<=2;i++)part(i*.59,5.8,2.55,.52,5.9,.05,0x207987)
        for(const d of [-1,1])part(d*1.7,5.77,2.45,.2,6.1,.38,gold)
        part(0,9.1,0,3.45,1.52,3.45,0x3daaa0,2)
        part(0,9.92,0,.24,.46,.24,gold,1)
      }
    }
    for(let i=0;i<w*2;i++){
      const x=-w/2+.25+i*.5,c=i%2?cream:(mall?teal:red)
      part(x,2.43,2.56,.5,.1,1.27,c,0,.32)
      part(x,2.17,3.14,.5,.24,.09,c)
      part(x,2.06,3.14,.5,.22,.1,c,2)
    }
    const size=mall?7.2:Math.min(w-.22,5.25),y=mall?6.6:3.15,z=mall?2.89:2.43
    part(0,y,z-.16,size+.12,size/6.4+.12,.29,deep)
    sign(shops[level],y,z,size)
    for(let i=0;i<stars;i++)part((i-(stars-1)/2)*.38,y+size/12+.21,z-.08,.21,.21,.12,gold,0,0,0,.785)
  }
  for(const d of [-1,1]){
    for(let j=0;j<(mall?3:1);j++){
      const x=d*(w/2-.46-j*.91)
      part(x,.28,2.68,.87,.54,.79,wood)
      for(let k=0;k<3;k++)part(x,.1+k*.17,3.08,.88,.115,.045,0xd78b43)
      for(let k=0;k<12;k++)part(x+(k%4-1.5)*.198,.59+(k%3)*.035,2.48+Math.floor(k/4)*.2,.213,.23,.216,colors[(d>0?2:0)+j],2)
    }
  }
  if(level>1)trader(1.13,3.39,0xf2ab26)
  if(mall){trader(-2.1,3.52,0xc64631);trader(2.42,2.65,cream)}
  const material=new T.MeshStandardMaterial({roughness:.82})
  batches.forEach((list,i)=>{
    const mesh=new T.InstancedMesh(shapes[i],material,list.length)
    list.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,new T.Color(color))})
    mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
  })
  const sun=new T.DirectionalLight(0xffeed4,2.22)
  sun.position.set(-6,13,7);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.1,far:40})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.023
  scene.add(sun,new T.HemisphereLight(0xfffaff,0xffd5a5,1.85))
  return {scene,w,dispose(){
    scene.traverse(m=>{if(m instanceof T.Mesh){
      if(m instanceof T.InstancedMesh)m.dispose()
      m.geometry.dispose();m.material.map?.dispose();m.material.dispose()
    }})
    sun.shadow.dispose()
  }}
}
export function Souq3D({level,stars,stock,children}:{level:number;stars:number;stock:number[];children:ReactNode}){
  const [preview,setPreview]=useState(false),[inside,setInside]=useState(false),[failed,fail]=useState(false)
  const ref=useRef<HTMLCanvasElement>(null)
  const tier=preview?5:level
  const inventory=stock.join(',')
  useEffect(()=>{
    const canvas=ref.current
    if(!canvas)return
    let renderer:T.WebGLRenderer
    try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{fail(true);return}
    const model=bazaar(tier,inside,inventory.split(',').map(Number),stars)
    renderer.setPixelRatio(Math.min(2,window.devicePixelRatio))
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=T.PCFShadowMap
    const cam=new T.OrthographicCamera(-1,1,1,-1,.1,100)
    let angle=.34,drag:number|undefined
    const paint=()=>{
      const width=canvas.clientWidth,height=canvas.clientHeight
      if(!width||!height)return
      const tall=!inside&&tier>=3
      const y=inside?.92:tall?1.8+(tier-2)*.92:1.55
      const ratio=width/height
      const span=Math.max((model.w+5.25)/ratio,inside?8.7:tall?9+(tier-2)*2.1:8.7)
      Object.assign(cam,{top:span/2,bottom:-span/2,left:-span*ratio/2,right:span*ratio/2})
      cam.position.set(Math.sin(angle)*20,inside?21:10+y,Math.cos(angle)*20+.6)
      cam.lookAt(0,y,.6);cam.updateProjectionMatrix()
      renderer.render(model.scene,cam)
    }
    const resize=()=>{renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);paint()}
    const observer=new ResizeObserver(resize);observer.observe(canvas)
    canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
    canvas.onpointermove=e=>{
      if(drag===undefined)return
      angle=T.MathUtils.clamp(angle+(drag-e.clientX)*.009,-1.34,1.34);drag=e.clientX;paint()
    }
    canvas.onlostpointercapture=()=>{drag=undefined}
    resize()
    return ()=>{observer.disconnect();canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;model.dispose();renderer.dispose()}
  },[tier,inside,stars,inventory])
  if(failed)return <>{children}</>
  return <section className="souq3d">
    <strong>{preview?'معاينة • ':''}{shops[tier]} {'★'.repeat(stars)}</strong>
    <canvas ref={ref} aria-label={'مجسّم '+shops[tier]+'، اسحب للتدوير'}/>
    <div><button onClick={()=>setInside(!inside)}>{inside?'الواجهة':'من الداخل'}</button>
    <small>↔ اسحب للتدوير</small>
    {level<5&&<button onClick={()=>{setPreview(!preview);setInside(false)}}>{preview?'العودة لدكاني':'عاين المركز'}</button>}</div>
  </section>
}
