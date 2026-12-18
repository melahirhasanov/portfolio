import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from '../store'
import { STOPS, laptopFocus } from './layout'

const damp = (a: number, b: number, lambda: number, dt: number) => a + (b - a) * (1 - Math.exp(-lambda * dt))
const ease = (t: number) => t * t * (3 - 2 * t)

/** Kamera dəzgah boyu sürüşdürməyə bağlı gedir və hər dayanacaqda dayanır. */
export function CameraRig() {
  const { camera, size, invalidate } = useThree()
  const cur = useRef(scroll.p)
  const f = useRef(0)
  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), focus: laptopFocus() }), [])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const n = STOPS.length - 1
    if (scroll.reduced) {
      cur.current = Math.round(scroll.p)
      f.current = scroll.focus ? 1 : 0
    } else {
      cur.current = damp(cur.current, scroll.p, 3.4, dt)
      f.current = damp(f.current, scroll.focus ? 1 : 0, 4.5, dt)
    }
    const c = THREE.MathUtils.clamp(cur.current, 0, n)
    const i = Math.min(Math.floor(c), n - 1)
    const e = ease(c - i)
    const A = STOPS[i]
    const B = STOPS[i + 1]
    const { pos, tgt, focus } = tmp
    const aspect = size.width / size.height
    const narrow = aspect < 0.9
    const a = narrow && A.m ? A.m : A
    const b = narrow && B.m ? B.m : B
    pos.lerpVectors(a.pos, b.pos, e)
    tgt.lerpVectors(a.target, b.target, e)
    // keçid zamanı bir az geri çəkilir ki, əşyaların arasından keçməsin
    const arc = Math.sin(Math.PI * e)
    pos.z += arc * 0.7
    pos.y += arc * 0.25

    const fk = ease(THREE.MathUtils.clamp(f.current, 0, 1))
    pos.lerp(focus.pos, fk)
    tgt.lerp(focus.target, fk)

    // dar (telefon) ekranda əşya kadra sığsın deyə geri çəkil
    const k = THREE.MathUtils.clamp(1.25 / aspect, 1, 2.3)
    pos.sub(tgt).multiplyScalar(k).add(tgt)

    camera.position.copy(pos)
    camera.lookAt(tgt)

    // linza sürüşməsi: kompüterdə əşya sağda, telefonda yuxarıda, mətn isə boş yerdə
    const off = THREE.MathUtils.lerp(A.off, B.off, e) * (1 - fk)
    const pc = camera as THREE.PerspectiveCamera
    const w = size.width
    const h = size.height
    if (!narrow) pc.setViewOffset(w, h, -w * off, 0, w, h)
    else pc.setViewOffset(w, h, 0, h * off * 1.25, w, h)
    pc.updateProjectionMatrix()

    if (Math.abs(cur.current - scroll.p) > 0.0004 || Math.abs(f.current - (scroll.focus ? 1 : 0)) > 0.001) invalidate()
  })
  return null
}
