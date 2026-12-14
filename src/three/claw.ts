import * as T from 'three'

/**
 * A claw grabber inside the gacha machine's glass box.
 * The capsules are 2D physics bodies (gravity, collisions, rolling) in the plane of the glass.
 * The claw hangs from a trolley on a cable and swings like a pendulum when the trolley moves.
 * Drop it, the prongs close, and a capsule is held only if it sits well between them.
 * Carried to the chute on the left, it falls through and pops out of the machine's door.
 * All units are the machine's local units (the glass is 2.76 wide, 2.54 tall).
 */

export type ClawEvent =
  | { type: 'start' }
  | { type: 'miss' }
  | { type: 'slip'; capsule: number }
  | { type: 'win'; capsule: number }

export interface Claw {
  /** -1 left, 0 stop, 1 right. */
  steer(dir: number): void
  /** Aim at a machine-local x and drop once there. */
  aimAndDrop(x: number): void
  drop(): void
  busy(): boolean
  /** Advance the simulation. Returns true while anything is still moving. */
  step(dt: number): boolean
  dispose(): void
}

const R = 0.24 // capsule radius
const LEFT = -1.38, RIGHT = 1.38, FLOOR = -0.7, CEIL = 1.8
const CHUTE_WALL = -0.78, CHUTE_TOP = 0.12, CHUTE_X = (LEFT + CHUTE_WALL) / 2
const RAIL_Y = 1.72, Z = 0.27
const MIN_X = CHUTE_X, MAX_X = RIGHT - 0.22
const REST_LEN = 0.3, PRONG = 0.5, HOLD = 0.42
const G = 11

interface Body { obj: T.Object3D; x: number; y: number; vx: number; vy: number; a: number; state: 'free' | 'held' | 'out'; timer: number }

export function createClaw(machine: T.Object3D, reduced: () => boolean, onEvent: (e: ClawEvent) => void): Claw {
  const metal = new T.MeshStandardMaterial({ color: 0xc9cbe0, metalness: 0.75, roughness: 0.32 })
  const gold = new T.MeshStandardMaterial({ color: 0xe7ad4c, metalness: 0.6, roughness: 0.35 })
  const dark = new T.MeshStandardMaterial({ color: 0x3b2d55, metalness: 0.3, roughness: 0.6 })
  const geos: T.BufferGeometry[] = []
  const geo = <G extends T.BufferGeometry>(g: G) => (geos.push(g), g)

  const rig = new T.Group()
  machine.add(rig)
  const rail = new T.Mesh(geo(new T.BoxGeometry(RIGHT - LEFT, 0.05, 0.08)), dark)
  rail.position.set(0, RAIL_Y + 0.05, Z)
  const trolley = new T.Mesh(geo(new T.BoxGeometry(0.26, 0.12, 0.2)), gold)
  const cable = new T.Mesh(geo(new T.CylinderGeometry(0.012, 0.012, 1, 6)), metal)
  const head = new T.Group()
  const hub = new T.Mesh(geo(new T.CylinderGeometry(0.13, 0.15, 0.14, 16)), gold)
  const cap = new T.Mesh(geo(new T.SphereGeometry(0.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), gold)
  cap.position.y = 0.06
  head.add(hub, cap)
  const prongs = [-1, 1, 0].map((side) => {
    const pivot = new T.Group()
    pivot.position.set(side * 0.1, -0.06, side === 0 ? -0.08 : 0)
    const arm = new T.Mesh(geo(new T.BoxGeometry(0.045, PRONG, 0.045)), metal)
    arm.position.y = -PRONG / 2
    const hook = new T.Mesh(geo(new T.BoxGeometry(0.11, 0.045, 0.045)), metal)
    hook.position.set(side === 0 ? 0 : -side * 0.04, -PRONG + 0.01, 0)
    pivot.add(arm, hook)
    head.add(pivot)
    return { pivot, side }
  })
  const glassMat = new T.MeshStandardMaterial({ color: 0xbfefff, transparent: true, opacity: 0.35, roughness: 0.1 })
  const divider = new T.Mesh(geo(new T.BoxGeometry(0.035, CHUTE_TOP - FLOOR, 0.5)), glassMat)
  divider.position.set(CHUTE_WALL, (CHUTE_TOP + FLOOR) / 2, Z)
  const lip = new T.Mesh(geo(new T.BoxGeometry(0.06, 0.04, 0.52)), gold)
  lip.position.set(CHUTE_WALL, CHUTE_TOP, Z)
  rig.add(rail, trolley, cable, head, divider, lip)

  // Capsules: take the machine's nine and drop them into a loose pile.
  const bodies: Body[] = []
  for (let i = 0; i < 9; i++) {
    const obj = machine.getObjectByName(`Capsule_0${i + 1}`)
    if (!obj) continue
    obj.scale.setScalar(R / 0.43)
    const col = i % 4, row = Math.floor(i / 4)
    bodies.push({ obj, x: CHUTE_WALL + R + 0.04 + col * (2 * R + 0.06) + (row % 2) * R * 0.6, y: FLOOR + R + row * 2 * R + 0.3, vx: 0, vy: 0, a: (i * 1.7) % (Math.PI * 2), state: 'free', timer: 0 })
  }
  type Phase = 'idle' | 'aim' | 'down' | 'close' | 'up' | 'carry' | 'open' | 'home'
  let phase: Phase = 'idle'
  let tx = 0.45, tv = 0, steerDir = 0, aimX: number | null = null
  let len = REST_LEN, theta = 0, omega = 0
  let spread = 1, timer = 0
  let held: Body | null = null, holdStrength = 1, slipAt = 0
  const knob = machine.getObjectByName('Turn_Knob')
  let knobSpin = 0

  const hubPos = () => ({ x: tx + Math.sin(theta) * len, y: RAIL_Y - Math.cos(theta) * len })
  const tips = () => {
    const h = hubPos()
    const open = 0.26 + spread * 0.16
    return [{ x: h.x - open, y: h.y - PRONG + 0.02 }, { x: h.x + open, y: h.y - PRONG + 0.02 }]
  }

  function physics(dt: number) {
    const free = bodies.filter((b) => b.state === 'free')
    for (const b of free) {
      b.vy -= G * dt
      b.vx *= 0.995
      b.x += b.vx * dt
      b.y += b.vy * dt
    }
    for (let it = 0; it < 4; it++) {
      // Capsule against capsule.
      for (let i = 0; i < free.length; i++) for (let j = i + 1; j < free.length; j++) {
        const a = free[i], b = free[j]
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy)
        if (d >= 2 * R || d === 0) continue
        const nx = dx / d, ny = dy / d, push = (2 * R - d) / 2
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rv < 0) {
          const j2 = -(1 + 0.2) * rv / 2
          a.vx -= j2 * nx; a.vy -= j2 * ny; b.vx += j2 * nx; b.vy += j2 * ny
          // A little friction so the pile settles instead of sliding forever.
          const tx2 = -ny, ty2 = nx, rt = (b.vx - a.vx) * tx2 + (b.vy - a.vy) * ty2
          a.vx += rt * 0.08 * tx2; a.vy += rt * 0.08 * ty2; b.vx -= rt * 0.08 * tx2; b.vy -= rt * 0.08 * ty2
        }
      }
      for (const b of free) {
        // Walls and floor. The chute on the left has no floor.
        const inChute = b.x < CHUTE_WALL
        if (b.x < LEFT + R) { b.x = LEFT + R; b.vx = Math.abs(b.vx) * 0.3 }
        if (b.x > RIGHT - R) { b.x = RIGHT - R; b.vx = -Math.abs(b.vx) * 0.3 }
        if (b.y > CEIL - R) { b.y = CEIL - R; b.vy = -Math.abs(b.vy) * 0.3 }
        if (!inChute && b.y < FLOOR + R) { b.y = FLOOR + R; if (b.vy < 0) b.vy = -b.vy * 0.25; b.vx *= 0.92 }
        // The chute wall is a short post from the floor up to CHUTE_TOP.
        const cy = Math.max(FLOOR, Math.min(CHUTE_TOP, b.y))
        const wx = b.x - CHUTE_WALL, wy = b.y - cy, wd = Math.hypot(wx, wy)
        if (wd < R && wd > 0) {
          const nx = wx / wd, ny = wy / wd
          b.x += nx * (R - wd); b.y += ny * (R - wd)
          const vn = b.vx * nx + b.vy * ny
          if (vn < 0) { b.vx -= 1.3 * vn * nx; b.vy -= 1.3 * vn * ny }
        }
        // The claw's prong tips and hub push capsules around.
        {
          const h = hubPos()
          // While the prongs close and lift, the capsule between them is not pushed out.
          const between = (phase === 'close' || phase === 'up') && Math.abs(b.x - h.x) < 0.28
          const colliders = [...(between ? [] : tips().map((t) => ({ ...t, r: 0.05 }))), { x: h.x, y: h.y - 0.04, r: 0.15 }]
          if (held) colliders.push({ x: held.x, y: held.y, r: R })
          for (const c of colliders) {
            const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), min = R + c.r
            if (d < min && d > 0) {
              const nx = dx / d, ny = dy / d
              b.x += nx * (min - d); b.y += ny * (min - d)
              const vn = b.vx * nx + b.vy * ny
              if (vn < 0) { b.vx -= 1.2 * vn * nx; b.vy -= 1.2 * vn * ny }
            }
          }
        }
      }
    }
    for (const b of free) {
      b.a -= (b.vx / R) * dt
      if (b.x < CHUTE_WALL && b.y < FLOOR - R) dispense(b)
    }
  }

  function dispense(b: Body) {
    b.state = 'out'
    b.timer = 0
    knobSpin = 1
    onEvent({ type: 'win', capsule: Number(b.obj.name.slice(-1)) - 1 })
  }

  function contact() {
    const t = tips(), h = hubPos()
    // The open prongs slide down around capsules; the hub stops on top of one, or the tips reach the floor.
    if (t[0].y <= FLOOR + 0.03) return true
    return bodies.some((b) => b.state === 'free' && Math.hypot(b.x - h.x, b.y - (h.y - 0.04)) < R + 0.17)
  }

  function tryGrab() {
    const h = hubPos()
    let best: Body | null = null, bestD = 1e9
    for (const b of bodies) {
      if (b.state !== 'free') continue
      const dx = Math.abs(b.x - h.x), dy = h.y - b.y
      if (dx < 0.28 && dy > 0.2 && dy < 0.68 && dx < bestD) { best = b; bestD = dx }
    }
    if (!best) return
    // Centred grabs hold. Off-centre grabs are weaker and may slip on the way up.
    const off = bestD / 0.28
    holdStrength = 1 - off * off
    held = best
    best.state = 'held'
    slipAt = holdStrength > 0.75 || Math.random() < holdStrength ? Infinity : 0.25 + Math.random() * 0.5
  }

  function release(kind: 'slip' | 'drop') {
    if (!held) return
    const h = hubPos()
    held.state = 'free'
    held.vx = tv + omega * len * Math.cos(theta)
    held.vy = 0
    held.x = h.x
    if (kind === 'slip') onEvent({ type: 'slip', capsule: Number(held.obj.name.slice(-1)) - 1 })
    held = null
  }

  function stepClaw(dt: number) {
    const red = reduced()
    let target = tx
    const speed = 1.6
    if (phase === 'idle') target = tx + steerDir * speed * dt
    if (phase === 'aim' && aimX !== null) {
      const d = aimX - tx
      target = tx + Math.sign(d) * Math.min(Math.abs(d), speed * dt)
      if (Math.abs(d) < 0.01) { phase = 'down'; aimX = null }
    }
    if (phase === 'carry') {
      const d = CHUTE_X - tx
      target = tx + Math.sign(d) * Math.min(Math.abs(d), speed * dt)
      if (Math.abs(d) < 0.01 && Math.abs(theta) < 0.08) { phase = 'open'; timer = 0 }
    }
    if (phase === 'home') {
      const d = 0.45 - tx
      target = tx + Math.sign(d) * Math.min(Math.abs(d), speed * dt)
      if (Math.abs(d) < 0.01) phase = 'idle'
    }
    target = Math.max(MIN_X, Math.min(MAX_X, target))
    const nv = (target - tx) / dt
    const acc = (nv - tv) / dt
    tv = nv
    tx = target

    // Pendulum: the trolley's acceleration swings the head; damping settles it.
    if (red) { theta = 0; omega = 0 }
    else {
      const alpha = -(G / len) * Math.sin(theta) - (acc / len) * Math.cos(theta) * 0.35 - 2.2 * omega
      omega += alpha * dt
      theta = Math.max(-0.5, Math.min(0.5, theta + omega * dt))
    }

    if (phase === 'down') {
      len += 1.4 * dt
      if (contact() || len > RAIL_Y - FLOOR - 0.05) { phase = 'close'; timer = 0 }
    } else if (phase === 'close') {
      timer += dt
      spread = Math.max(0, 1 - timer / 0.35)
      if (timer > 0.45) { tryGrab(); phase = 'up'; timer = 0 }
    } else if (phase === 'up') {
      timer += dt
      len = Math.max(REST_LEN, len - 1.1 * dt)
      if (held && timer > slipAt) release('slip')
      if (len <= REST_LEN) {
        if (held) phase = 'carry'
        else { spread = 1; phase = 'home'; onEvent({ type: 'miss' }) }
      }
    } else if (phase === 'open') {
      timer += dt
      spread = Math.min(1, timer / 0.25)
      if (timer > 0.05 && held) release('drop')
      if (timer > 0.5) phase = 'home'
    }

    if (held) {
      const h = hubPos()
      held.x += (h.x - held.x) * 0.3
      held.y += (h.y - HOLD - held.y) * 0.3
      held.a += Math.sin(theta) * 0.02
    }
  }

  function draw() {
    const h = hubPos()
    trolley.position.set(tx, RAIL_Y, Z)
    cable.position.set((tx + h.x) / 2, (RAIL_Y + h.y) / 2, Z)
    cable.scale.set(1, len, 1)
    cable.rotation.z = theta
    head.position.set(h.x, h.y, Z)
    head.rotation.z = theta
    for (const { pivot, side } of prongs) pivot.rotation[side === 0 ? 'x' : 'z'] = side === 0 ? -(0.32 + spread * 0.37) : side * (0.32 + spread * 0.37)
    for (const b of bodies) {
      if (b.state === 'out') continue
      b.obj.visible = true
      b.obj.position.set(b.x, b.y, Z)
      b.obj.rotation.set(0, 0, b.a)
    }
    if (knob && knobSpin > 0) knob.rotation.z = -Math.PI * 2 * (1 - knobSpin)
  }

  function outStep(dt: number) {
    let moving = false
    for (const b of bodies) {
      if (b.state !== 'out') continue
      moving = true
      b.timer += dt
      const t = b.timer
      // Pop out of the door, rest there, then roll back in through the top of the glass.
      if (t < 2.6) {
        const k = Math.min(1, t / 0.4)
        b.obj.position.set(0.25 + (1 - k) * -0.3, -2.0 + Math.sin(k * Math.PI) * 0.18, 0.95 + k * 0.25)
        b.obj.rotation.set(0, 0, b.a - k * 3)
        b.obj.scale.setScalar((R / 0.43) * (0.6 + 0.4 * k))
      } else {
        b.obj.scale.setScalar(R / 0.43)
        b.state = 'free'
        b.x = 0.2 + Math.random() * 0.9
        b.y = CEIL - R - 0.05
        b.vx = (Math.random() - 0.5) * 0.6
        b.vy = 0
      }
    }
    if (knobSpin > 0) { knobSpin = Math.max(0, knobSpin - dt / 0.9); moving = true }
    return moving
  }

  // Settle the pile before the first frame.
  for (let i = 0; i < 360; i++) physics(1 / 120)
  draw()
  return {
    steer(dir) { if (phase === 'idle') steerDir = dir; else steerDir = 0 },
    aimAndDrop(x) {
      if (phase !== 'idle') return
      aimX = Math.max(MIN_X + 0.4, Math.min(MAX_X, x))
      phase = 'aim'
      onEvent({ type: 'start' })
    },
    drop() { if (phase === 'idle') { steerDir = 0; phase = 'down'; onEvent({ type: 'start' }) } },
    busy: () => phase !== 'idle',
    step(dt) {
      const n = Math.max(1, Math.round(dt * 120))
      for (let i = 0; i < n; i++) { stepClaw(1 / 120); physics(1 / 120) }
      const out = outStep(dt)
      draw()
      const bodiesMoving = bodies.some((b) => b.state === 'free' && (Math.abs(b.vx) > 0.02 || Math.abs(b.vy) > 0.05))
      return out || bodiesMoving || phase !== 'idle' || steerDir !== 0 || Math.abs(omega) > 0.01 || Math.abs(theta) > 0.005
    },
    dispose() {
      machine.remove(rig)
      geos.forEach((g) => g.dispose())
      metal.dispose(); gold.dispose(); dark.dispose(); glassMat.dispose()
    },
  }
}
