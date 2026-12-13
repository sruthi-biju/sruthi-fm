import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

/**
 * The 3D foreground scenes for Tech, Branding and Side quests, built from Sruthi's 3D kit.
 * Renders on demand (no idle loop). Everything is disposed on unmount.
 */
export type Kind = 'tech' | 'branding' | 'quests'

export interface Stage {
  /** Tech: 0 is assembled, 1 is fully separated. */
  setProgress(t: number): void
  /** Branding: index of the book under the pointer, or -1. Quests: 0 if over the machine. */
  hit(clientX: number, clientY: number): number
  pointer(clientX: number, clientY: number): void
  /** Quests: turn the dial, wobble the capsules, resolve with the picked capsule index. */
  spin(choices: number[], reduced: boolean): Promise<number>
  resize(): void
  snapshot(): string
  dispose(): void
}

const loader = new GLTFLoader()
async function load(name: string) {
  return (await loader.loadAsync(`/3d/${name}.glb`)).scene
}

export async function createStage(kind: Kind, canvas: HTMLCanvasElement): Promise<Stage> {
  const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
  const cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.01, 100)
  cam.position.z = 15
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight(0xfff7ff, 0x8e78bd, 1.65))
  for (const [x, y, z, col, p] of [[-4, 6, 4, 0xffe1bc, 2.15], [5, 2, 1, 0xc1cfff, 1.55], [0, 3, -5, 0xff5994, 3.3]]) {
    const l = new T.DirectionalLight(col, p)
    l.position.set(x, y, z)
    scene.add(l)
  }

  const names = kind === 'tech' ? ['humanoid'] : kind === 'branding' ? ['xed7', 'arc', 'console'] : ['gacha']
  const models = await Promise.all(names.map(load))
  models.forEach((m) => scene.add(m))
  const [head] = kind === 'tech' ? models : []
  const [xed, arc, mix] = kind === 'branding' ? models : []
  const [machine] = kind === 'quests' ? models : []

  const layers: [T.Object3D, T.Vector3][] = []
  head?.traverse((o) => { if (o.userData.explode) layers.push([o, new T.Vector3(...(o.userData.explode as [number, number, number]))]) })
  const knob = machine?.getObjectByName('Turn_Knob')
  const balls = machine ? Array.from({ length: 9 }, (_, i) => machine.getObjectByName(`Capsule_0${i + 1}`)) : []

  let progress = 0, dx = 0, dy = 0, hover = -1, W = 1, H = 1, mobile = false, raf = 0, dead = false
  const ray = new T.Raycaster()

  function render() {
    if (dead) return
    const i = kind === 'tech' ? 0 : kind === 'branding' ? 1 : 2
    const h = mobile ? [9.3, 8.6, 10.7][i] : [5.4, 4.9, 6][i]
    const w = (h * W) / H
    cam.left = -w / 2; cam.right = w / 2; cam.top = h / 2; cam.bottom = -h / 2
    cam.updateProjectionMatrix()
    if (head) {
      const scale = Math.min(1, (w * (mobile ? 0.87 : 0.53)) / 4.4) / (1 + 0.52 * progress)
      head.scale.setScalar(scale)
      head.position.set(mobile ? 0 : w * 0.16, mobile ? 1.42 : -0.07, 0)
      head.rotation.set(0.1 + dy * 0.13, -0.34 - 0.43 * progress + dx * 0.28, 0)
      for (const [o, v] of layers) o.position.copy(v).multiplyScalar(progress)
    }
    if (mix) {
      const k = Math.min(1, w / 5.95)
      mix.scale.setScalar(mobile ? 1.1 : 1.08)
      mix.position.set(0, mobile ? -0.48 : -0.13, -0.7)
      mix.rotation.set(0.19, -0.04, 0)
      ;[xed, arc].forEach((b, n) => {
        b.scale.setScalar(k * (hover === n ? 1.055 : 1))
        b.position.set((n ? 1 : -1) * 1.35 * k, (mobile ? -1.75 : -1.6) + 1.49 * k + (hover === n ? 0.18 : 0), 0.5)
        b.rotation.set(-0.14 + dy * 0.07, 0.34 + dx * 0.14, n ? 0.106 : 0.067)
      })
    }
    if (machine) {
      machine.scale.setScalar(Math.min(1, (w * (mobile ? 0.92 : 0.48)) / 3.5))
      machine.position.set(mobile ? 0 : -w * 0.198, mobile ? 1.14 : -0.19, 0)
      machine.rotation.set(0.068 + dy * 0.08, 0.154 + dx * 0.17, 0)
    }
    r.render(scene, cam)
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; render() }) }

  function resize() {
    const b = canvas.parentElement!.getBoundingClientRect()
    W = Math.max(1, b.width); H = Math.max(1, b.height); mobile = W <= 720
    r.setSize(W, H, false)
    render()
  }

  function toNdc(cx: number, cy: number) {
    const b = canvas.getBoundingClientRect()
    return { x: ((cx - b.left) / b.width) * 2 - 1, y: ((cy - b.top) / b.height) * 2 - 1 }
  }
  function hit(cx: number, cy: number) {
    const p = toNdc(cx, cy)
    ray.setFromCamera(new T.Vector2(p.x, -p.y), cam)
    const targets = kind === 'branding' ? [xed, arc] : kind === 'quests' ? [machine] : [head]
    return targets.findIndex((o) => ray.intersectObject(o, true).length > 0)
  }

  resize()
  return {
    setProgress(t) { progress = Math.min(1, Math.max(0, t)); queue() },
    hit,
    pointer(cx, cy) {
      const p = toNdc(cx, cy)
      dx = p.x; dy = p.y
      if (kind === 'branding') hover = hit(cx, cy)
      queue()
    },
    spin(choices, reduced) {
      const pick = choices[Math.floor(Math.random() * choices.length)]
      return new Promise((done) => {
        const start = performance.now()
        const frame = (t: number) => {
          if (dead) return done(pick)
          const f = reduced ? 1 : Math.min(1, (t - start) / 880)
          if (knob) knob.rotation.z = -Math.PI * 2 * f
          balls.forEach((b, i) => {
            if (!b) return
            b.rotation.z = reduced ? 0 : Math.sin(f * Math.PI * 4 + i) * Math.sin(f * Math.PI) * 0.58
            b.scale.setScalar(i === pick ? 1 + 0.17 * Math.sin(f * Math.PI) : 1)
          })
          render()
          if (f < 1) requestAnimationFrame(frame)
          else done(pick)
        }
        requestAnimationFrame(frame)
      })
    },
    resize,
    snapshot() { render(); return canvas.toDataURL('image/png') },
    dispose() {
      dead = true
      cancelAnimationFrame(raf)
      scene.traverse((o) => {
        const m = o as T.Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        for (const mat of mats) {
          for (const v of Object.values(mat)) if (v instanceof T.Texture) v.dispose()
          mat.dispose()
        }
      })
      r.dispose()
    },
  }
}

export function webglOk() {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}
