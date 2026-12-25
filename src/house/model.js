import * as T from 'three'

const lerp = T.MathUtils.lerp
const plain = (color,extra) => new T.MeshStandardMaterial({color,roughness:.85,...extra})
const TANK = 2.4 // Height of a fish tank's glass.
const SLAB = .4 // Thickness of the floor between two levels.
export const storey = house => house.wall+SLAB

// The parts are kept apart and named like the ones a Blender model needs: one roof, and in
// every level a floor, interior, walls and trim. Levels run from the ground up.
export function makeHouse({house, levels, animals:makers, sign:title}) {
  const root = new T.Group()
  const {width:W,depth:D,wall:H,door,partition} = house
  const top = levels.length-1, topBase = top*storey(house)
  const box = (group,material,x,y,z,w,h,d) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w,h,d),material)
    mesh.position.set(x,y,z)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  // Stairs run along the south side of the hallway, one flight above the other.
  const well = {x:Math.min(3,W*.2),north:.75,south:2.25}
  function slab(group,material,y,w,h,d,hole) {
    if (!hole) return box(group,material,0,y,0,w,h,d)
    const side = w/2-well.x
    for (const end of [-1,1]) box(group,material,end*(well.x+side/2),y,0,side,h,d)
    box(group,material,0,y,(well.north-d/2)/2,well.x*2,h,well.north+d/2)
    box(group,material,0,y,(well.south+d/2)/2,well.x*2,h,d/2-well.south)
  }
  const plaster = plain('#e6cfa2'), stone = plain('#9a8468')
  const pane = plain('#7fb8c4',{roughness:.2,metalness:.1}), wood = plain('#7a4a2b'), tread = plain('#c79a63')
  const divider = plain('#f6ecd3'), glass = plain('#b9ecf2',{transparent:true,opacity:.28,roughness:.1,depthWrite:false})
  const leaf = ['#4f8f45','#6fae4c','#3e7a48'].map(c => plain(c,{flatShading:true})), rock = plain('#8d8577',{flatShading:true})
  const water = plain('#2fa9e0',{transparent:true,opacity:.16,roughness:.1,depthWrite:false}), coral = ['#e8687a','#f0924e','#b56ccb'].map(c => plain(c))
  let seed = 7
  const random = () => (seed = seed*16807%2147483647)/2147483647

  function makeSign() {
    const board = document.createElement('canvas')
    board.width = 1024; board.height = 200
    const ink = board.getContext('2d')
    if (ink) {
      ink.fillStyle = '#195541'; ink.fillRect(0,0,1024,200)
      ink.fillStyle = '#ffe6a0'; ink.font = 'bold 118px Georgia'; ink.textAlign = 'center'; ink.textBaseline = 'middle'
      ink.fillText(title,512,106,960)
    }
    const words = new T.CanvasTexture(board)
    words.colorSpace = T.SRGBColorSpace
    const sign = new T.Mesh(new T.PlaneGeometry(5.2,1),new T.MeshStandardMaterial({map:words}))
    sign.position.set(W/2+.25,3.4,0)
    sign.rotation.y = Math.PI/2
    return sign
  }

  function makeLevel({id,rooms},index) {
    const group = new T.Group()
    group.name = `level-${id}`
    group.position.y = index*storey(house)
    root.add(group)
    const part = name => {
      const child = new T.Group()
      child.name = name
      group.add(child)
      return child
    }
    const floor = part('floor'), interior = part('interior'), walls = part('walls'), trim = part('trim')
    const ground = index === 0

    slab(floor,plain('#b9ab93'),-SLAB/2,W+(ground ? .8 : .1),SLAB,D+(ground ? .8 : .1),!ground)
    slab(floor,plain('#efe0c1'),.03,W-.3,.06,5,!ground)
    // Arrows show the way in from the east door.
    if (ground) for (let x=W/2-3;x>1-W/2;x-=4) {
      const arrow = new T.Mesh(new T.ConeGeometry(.32,.8,3),plain('#cf8f45'))
      arrow.rotation.set(Math.PI/2,0,Math.PI/2)
      arrow.position.set(x,.08,0)
      arrow.scale.z = .08
      floor.add(arrow)
    }
    if (index < top) for (let i=0,n=14;i<n;i++) {
      const rise = storey(house)*(i+1)/n, run = well.x*2/n
      box(floor,tread,-well.x+run*(i+.5),rise/2,(well.north+well.south)/2,run,rise-.02,well.south-well.north-.1)
    }
    if (!ground) {
      for (const z of [well.north,well.south]) {
        box(floor,wood,0,1,z,well.x*2,.08,.08)
        for (const x of [-1,0,1]) box(floor,wood,x*well.x,.5,z,.08,1,.08)
      }
      // Only the top level closes this end. Elsewhere the next flight starts here.
      if (index === top) box(floor,wood,-well.x,1,(well.north+well.south)/2,.08,.08,well.south-well.north)
    }

    // Outside walls. The ground level has a gap for the door at each end.
    for (const side of [-1,1]) {
      box(walls,plaster,0,H/2,side*(D/2-.15),W,H,.3)
      if (ground) box(walls,stone,0,.35,side*(D/2),W+.1,.7,.12)
      const run = (D-door)/2
      if (ground) for (const end of [-1,1]) box(walls,plaster,side*(W/2-.15),H/2,end*(door/2+run/2),.3,H,run)
      else box(walls,plaster,side*(W/2-.15),H/2,0,.3,H,D)
    }
    // Doors, signs and windows would look squashed on low walls, so they hide when the walls drop.
    for (const side of [-1,1]) {
      if (ground) {
        box(trim,plaster,side*(W/2-.15),(H+2.7)/2,0,.3,H-2.7,door)
        box(trim,wood,side*(W/2+.02),2.7,0,.4,.2,door+.5)
        for (const end of [-1,1]) box(trim,wood,side*(W/2+.02),1.35,end*(door/2+.1),.4,2.7,.2)
      } else {
        box(trim,wood,side*(W/2+.02),2.25,0,.08,1.45,2.5)
        box(trim,pane,side*(W/2+.06),2.25,0,.08,1.15,2.2)
      }
      for (let x=3.5-W/2;x<=W/2-3;x+=4.75) {
        box(trim,wood,x,2.25,side*(D/2+.02),2.5,1.45,.08)
        box(trim,pane,x,2.25,side*(D/2+.06),2.2,1.15,.08)
      }
    }
    if (ground && title) trim.add(makeSign())

    // A fish tank stands inside its room, a little in from the edges.
    function tank({id,x,z,w,d}) {
      const wide = w-1.2, deep = d-1.2, base = .35, tall = TANK
      const put = (material,...at) => {
        const mesh = box(interior,material,...at)
        mesh.userData.room = id
        return mesh
      }
      put(stone,x,base/2+.1,z,wide+.2,base,deep+.2)
      put(plain('#a9dbe6'),x,base+.16,z,wide-.1,.12,deep-.1)
      put(water,x,base+tall*.46,z,wide-.06,tall*.92,deep-.06).castShadow = false
      for (const side of [-1,1]) {
        put(glass,x,base+tall/2,z+side*deep/2,wide,tall,.06).castShadow = false
        put(glass,x+side*wide/2,base+tall/2,z,.06,tall,deep).castShadow = false
        put(wood,x,base+tall,z+side*deep/2,wide+.12,.08,.12)
        put(wood,x+side*wide/2,base+tall,z,.12,.08,deep)
      }
      for (let i=0;i<9;i++) {
        const px = x+(random()-.5)*(wide-1.6), pz = z+(random()-.5)*(deep-1.6), kind = i%3
        if (kind === 0) for (let n=0;n<4;n++) {
          const high = .7+random()*.9, weed = new T.Mesh(new T.ConeGeometry(.09,high,5),leaf[n%3])
          weed.position.set(px+(random()-.5)*.6,base+.2+high/2,pz+(random()-.5)*.6)
          weed.rotation.z = (random()-.5)*.4
          interior.add(weed)
        }
        else if (kind === 1) for (let n=0;n<5;n++) {
          const branch = new T.Mesh(new T.CapsuleGeometry(.09,.5,3,7),coral[(i-1)/3])
          branch.position.set(px+(n-2)*.14,base+.45,pz)
          branch.rotation.z = (2-n)*.35
          interior.add(branch)
        }
        else {
          const size = .3+random()*.25, stoneBall = new T.Mesh(new T.IcosahedronGeometry(size,0),rock)
          stoneBall.position.set(px,base+.2+size*.4,pz)
          interior.add(stoneBall)
        }
      }
    }
    function plant(x,z,size) {
      for (let i=0;i<5;i++) {
        const blade = new T.Mesh(new T.ConeGeometry(.2*size,1.5*size,5),leaf[i%3])
        const a = i*1.26
        blade.position.set(x+Math.cos(a)*.25*size,.6*size,z+Math.sin(a)*.25*size)
        blade.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5)
        blade.castShadow = true
        interior.add(blade)
      }
    }
    function boulder(x,z,size) {
      const mesh = new T.Mesh(new T.IcosahedronGeometry(size,0),rock)
      mesh.position.set(x,size*.45,z)
      mesh.rotation.y = random()*6
      mesh.castShadow = mesh.receiveShadow = true
      interior.add(mesh)
    }

    const residents = rooms.map(room => {
      const {id,x,z,w,d} = room, side = Math.sign(z)
      const ground = box(interior,plain(room.floor),x,.08,z,w-.15,.16,d-.15)
      ground.userData.room = id
      if (room.tank) tank(room)
      else {
        if (x-w/2 > -W/2+.1) box(interior,divider,x-w/2,partition/2,z,.18,partition,d)
        box(interior,glass,x,partition/2,z-side*d/2,w,partition,.08).castShadow = false
        box(interior,wood,x,partition,z-side*d/2,w,.08,.14)
        const back = z+side*(d/2-.9), grown = Math.sqrt(d/6.5)
        for (const at of [-1,1]) plant(x+at*(w/2-.9),back,(.8+random()*.4)*grown)
        boulder(x+w*.22,back,(.5+random()*.25)*grown)
      }
      if (room.pool) {
        const pool = new T.Mesh(new T.CylinderGeometry(1,1,.1,48),plain('#3a94a0',{roughness:.15}))
        pool.scale.set(w*.42,1,d*.39)
        pool.position.set(x,.2,z)
        pool.receiveShadow = true
        pool.userData.room = id
        interior.add(pool)
      }
      if (room.log) {
        const log = new T.Mesh(new T.CylinderGeometry(.42,.5,w*.66,10),wood)
        log.rotation.z = Math.PI/2
        log.position.set(x,.5,z)
        log.castShadow = true
        interior.add(log)
      }
      const make = makers[room.animal ?? id]
      if (!make) return null // An empty room is fine.
      const animal = make(room)
      animal.group.scale.setScalar(room.scale ?? 1)
      animal.group.position.set(x+(room.log ? .6 : 0),room.log ? .85 : room.tank ? .5 : .16,z)
      animal.group.traverse(o => { o.userData.room = id })
      interior.add(animal.group)
      return animal
    }).filter(Boolean)


    // Give the level its own materials, so it can fade without fading the others.
    const paint = new Map(), shadows = []
    group.traverse(o => {
      if (o.castShadow) shadows.push(o)
      if (!o.material) return
      if (!paint.has(o.material)) {
        const copy = o.material.clone()
        paint.set(o.material,{copy,opacity:copy.opacity,transparent:copy.transparent,depthWrite:copy.depthWrite})
      }
      o.material = paint.get(o.material).copy
    })
    let shown = 1
    function fade(solid) {
      if (solid === shown) return
      shown = solid
      for (const {copy,opacity,transparent,depthWrite} of paint.values()) {
        const clear = transparent || solid < 1
        if (copy.transparent !== clear) { copy.transparent = clear; copy.needsUpdate = true }
        copy.opacity = opacity*solid
        copy.depthWrite = depthWrite && solid > .5
      }
      for (const o of shadows) o.castShadow = solid === 1
    }
    return {group,interior,walls,trim,residents,fade}
  }

  // A gable roof with its ridge along the long side.
  const roof = new T.Group()
  roof.name = 'roof'
  root.add(roof)
  const rise = D/4.5, over = .8, half = D/2+over, slope = Math.hypot(half,rise)
  const tiles = plain('#a8512f',{transparent:true}), tilesDark = plain('#8f4227',{transparent:true}), gable = plain('#e6cfa2',{transparent:true,side:T.DoubleSide})
  for (const side of [-1,1]) for (let row=0;row<8;row++) {
    const t = (row+.5)/8
    const slab = box(roof,row%2 ? tiles : tilesDark,0,H+rise*(1-t)+.12,side*half*t,W+over*2,.22,slope/8+.06)
    slab.rotation.x = side*Math.atan2(rise,half)
  }
  const shape = new T.Shape()
  shape.moveTo(-D/2,0); shape.lineTo(D/2,0); shape.lineTo(0,rise*D/2/half); shape.closePath()
  for (const side of [-1,1]) {
    const end = new T.Mesh(new T.ShapeGeometry(shape),gable)
    end.rotation.y = Math.PI/2
    end.position.set(side*(W/2-.05),H,0)
    end.castShadow = true
    roof.add(end)
  }
  roof.position.y = topBase
  const roofPaint = [tiles,tilesDark,gable]

  const floors = levels.map(makeLevel)
  return {root,floors,
    move(time) {
      for (const level of floors) if (level.interior.visible && level.group.visible) level.residents.forEach(a => a.move?.(time))
    },
    // open: 0 is a closed house, 1 has no roof. Both lists have one number for each level.
    // away: 1 lifts the level off. low: 1 brings its walls down.
    pose({open,away,low}) {
      let lift = 0
      floors.forEach((level,i) => {
        lift += away[i]*5
        level.group.position.y = i*storey(house)+lift
        level.group.visible = away[i] < .99
        level.fade(1-T.MathUtils.smoothstep(away[i],.2,1))
        level.walls.scale.y = lerp(1,house.lowWall/house.wall,low[i])
        level.trim.visible = low[i] < .12
        // Rooms are drawn only while whatever covers them is off.
        level.interior.visible = (i === top ? open : away[i+1]) > .02
      })
      roof.position.y = topBase+lift+open*8
      roof.visible = open < .99
      const solid = 1-T.MathUtils.smoothstep(open,.35,1)
      for (const m of roofPaint) { m.opacity = solid; m.depthWrite = solid > .5 }
      roof.children.forEach(m => { m.castShadow = open < .35 })
    }}
}
