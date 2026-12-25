import * as T from 'three'

// Simple stand-in animals. Each faces +x and has its feet at y = 0.
// An animal is a function that gets its room and returns { group, move(seconds) }.
// In a tank, y = 0 is the sand and the water is about 2 deep.
const paint = new Map()
function mat(color) {
  if (!paint.has(color)) paint.set(color, new T.MeshStandardMaterial({color,roughness:.75}))
  return paint.get(color)
}
export function kit() {
  const group = new T.Group()
  const add = (geometry,color,x,y,z) => {
    const mesh = new T.Mesh(geometry,typeof color === 'string' ? mat(color) : color)
    mesh.position.set(x,y,z)
    mesh.castShadow = true
    group.add(mesh)
    return mesh
  }
  const oval = (color,x,y,z,w,h,d) => {
    const mesh = add(new T.SphereGeometry(1,20,14),color,x,y,z)
    mesh.scale.set(w,h,d)
    return mesh
  }
  const eyes = (x,y,z,size) => [-1,1].forEach(side => {
    oval('#fff6cf',x,y,side*z,size,size,size)
    oval('#1b211c',x+size*.55,y+size*.1,side*(z+size*.45),size*.6,size*.6,size*.6)
  })
  return {group,add,oval,eyes}
}
// Point a moving animal along its travel direction.
export function steer(group,dx,dz) { group.rotation.y = Math.atan2(-dz,dx) }

function python() {
  const {group,add} = kit()
  const points = []
  for (let i=0;i<=60;i++) {
    const t = i/60, a = t*Math.PI*5.2, r = 1.75-t*1.15
    points.push(new T.Vector3(Math.cos(a)*r,.24+t*.75,Math.sin(a)*r))
  }
  const body = new T.TubeGeometry(new T.CatmullRomCurve3(points),260,.25,12)
  const colors = [], dark = new T.Color('#4c3020'), light = new T.Color('#d39c4f'), uv = body.attributes.uv
  for (let i=0;i<uv.count;i++) {
    const c = Math.sin(uv.getX(i)*150)+.7*Math.sin(uv.getY(i)*12.6) > .25 ? light : dark
    colors.push(c.r,c.g,c.b)
  }
  body.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  add(body,new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),0,0,0)
  const head = kit()
  head.oval('#6b4527',.3,0,0,.5,.22,.31)
  head.eyes(.5,.12,.2,.075)
  head.group.position.copy(points.at(-1)).add(new T.Vector3(0,.2,0))
  group.add(head.group)
  return {group,move:time => { head.group.rotation.y = Math.sin(time*.7)*.7; head.group.rotation.z = .12+Math.sin(time*1.1)*.08 }}
}

function iguana() {
  const {group,add,oval,eyes} = kit()
  const green = '#5fae3f', deep = '#3b7a35'
  oval(green,0,.55,0,1.15,.4,.42)
  oval(green,1.25,.85,0,.5,.32,.3)
  oval('#a8d46c',1.2,.5,0,.2,.3,.08)
  eyes(1.42,.98,.21,.08)
  const tail = new T.CatmullRomCurve3([[-.9,.55,0],[-1.8,.4,.15],[-2.7,.25,.6],[-3.3,.15,1.2]].map(p => new T.Vector3(...p)))
  for (let i=0;i<14;i++) {
    const p = tail.getPoint(i/13), size = .3*(1-i/15)
    oval(i%3 ? green : deep,p.x,p.y,p.z,size*1.25,size,size)
  }
  for (let i=0;i<9;i++) add(new T.ConeGeometry(.09,.34-i*.015,5),deep,.95-i*.23,1.02-Math.abs(i-4)*.025,0)
  for (const x of [.65,-.6]) for (const side of [-1,1]) {
    const leg = add(new T.CapsuleGeometry(.11,.55,4,8),deep,x,.32,side*.5)
    leg.rotation.x = -side*.75
  }
  return {group,move:time => { group.scale.y = 1+Math.sin(time*1.6)*.025 }}
}

function frogs() {
  const group = new T.Group(), all = []
  for (const [x,z,turn,delay] of [[-1.5,.6,.4,0],[1.1,-.7,2.5,1.7],[1.9,1.2,-2.2,3.1]]) {
    const one = kit()
    one.oval('#2479dc',0,.42,0,.62,.36,.42)
    one.oval('#2b8df0',.5,.6,0,.34,.27,.34)
    one.eyes(.62,.78,.21,.1)
    for (const [a,b,c] of [[-.2,.74,.12],[.1,.76,-.16],[-.4,.62,-.14],[.48,.86,0]]) one.oval('#101f3a',a,b,c,.12,.05,.1)
    for (const side of [-1,1]) {
      one.oval('#16408e',-.35,.22,side*.42,.38,.13,.17)
      one.oval('#16408e',.38,.2,side*.38,.12,.22,.1)
    }
    one.group.position.set(x,0,z)
    one.group.rotation.y = turn
    group.add(one.group)
    all.push({body:one.group,delay,turn})
  }
  return {group,move:time => all.forEach(({body,delay,turn}) => {
    // A scripted hop: no physics, only an arc.
    const t = ((time+delay)%5)/.7
    body.position.y = t < 1 ? 4*.9*t*(1-t) : 0
    body.rotation.y = turn+(Math.floor((time+delay)/5)+Math.min(1,t))*1.3
  })}
}

function alligator() {
  const {group,add,oval,eyes} = kit()
  const skin = '#4d6340', ridge = '#33452f'
  oval(skin,0,.2,0,1.7,.38,.62)
  oval(skin,2,.25,0,.62,.28,.44)
  oval(skin,2.75,.18,0,.75,.15,.3)
  for (const side of [-1,1]) oval('#26331f',3.35,.3,side*.1,.06,.05,.05)
  eyes(1.95,.52,.24,.11)
  const tail = []
  for (let i=0;i<9;i++) tail.push(oval(skin,-1.6-i*.33,.2,0,.36,.3*(1-i/11),.42*(1-i/10)))
  for (let i=0;i<9;i++) for (const z of [-.2,.2]) add(new T.ConeGeometry(.1,.2,4),ridge,1.1-i*.31,.58-Math.abs(i-4)*.03,z)
  const swim = new T.Group()
  swim.add(group)
  return {group:swim,move:time => {
    const a = time*.22
    group.position.set(Math.cos(a)*2.7,Math.sin(time*1.3)*.04,Math.sin(a)*.75)
    steer(group,-Math.sin(a)*2.7,Math.cos(a)*.75)
    tail.forEach((part,i) => { part.position.z = Math.sin(time*2.2-i*.5)*.045*i })
  }}
}

function turtle() {
  const {group,add,oval,eyes} = kit()
  const shell = add(new T.SphereGeometry(1,24,14,0,Math.PI*2,0,Math.PI/2),'#6a4a24',0,.32,0)
  shell.scale.set(1.05,.85,.85)
  oval('#b98a35',0,.32,0,1.12,.12,.92)
  for (let i=0;i<14;i++) {
    const a = i*2.4, r = .28+.52*(i%3)/2
    const y = .34+.85*Math.sqrt(1-r*r)
    oval('#eeb23f',Math.cos(a)*r*1.05,y,Math.sin(a)*r*.85,.15,.04,.09).rotation.y = a
  }
  const head = kit()
  head.oval('#9b7a35',.25,0,0,.36,.24,.24)
  head.eyes(.4,.1,.16,.07)
  head.group.position.set(1.05,.5,0)
  group.add(head.group)
  const legs = []
  for (const x of [.65,-.65]) for (const z of [-.7,.7]) legs.push(oval('#8a6a30',x,.17,z,.27,.17,.2))
  const walk = new T.Group()
  walk.add(group)
  return {group:walk,move:time => {
    const a = time*.16
    group.position.set(Math.cos(a)*2.1,0,Math.sin(a)*1)
    steer(group,-Math.sin(a)*2.1,Math.cos(a))
    head.group.rotation.y = Math.sin(time*.9)*.25
    legs.forEach((leg,i) => { leg.position.y = .17+Math.max(0,Math.sin(time*4+(i%3 ? Math.PI : 0)))*.1 })
  }}
}

export const animals = {python,iguana,frog:frogs,alligator,turtle}
