import { useMemo, useRef, useState } from 'react'
import { RoundedBox, useCursor } from '@react-three/drei'
import type { ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../../store'
import { MAP_SIZE, ROUTE, cityMap } from '../textures'

const PW = 1.28
const PH = PW * (MAP_SIZE.h / MAP_SIZE.w)

/** Marşrutu kağızın lokal koordinatlarında nöqtələr kimi hazırlayır. */
function useRoute() {
  return useMemo(() => {
    const pts = ROUTE.map(([u, v]) => new THREE.Vector2((u / MAP_SIZE.w - 0.5) * PW, (v / MAP_SIZE.h - 0.5) * PH))
    const lens = pts.slice(1).map((p, i) => p.distanceTo(pts[i]))
    const total = lens.reduce((a, b) => a + b, 0)
    const at = (t: number) => {
      let d = THREE.MathUtils.clamp(t, 0, 1) * total
      for (let i = 0; i < lens.length; i++) {
        if (d <= lens[i] || i === lens.length - 1) {
          const k = Math.min(d / lens[i], 1)
          const a = pts[i]
          const b = pts[i + 1]
          return { p: a.clone().lerp(b, k), dir: b.clone().sub(a).normalize() }
        }
        d -= lens[i]
      }
      return { p: pts[0], dir: new THREE.Vector2(1, 0) }
    }
    const samples = Array.from({ length: 241 }, (_, i) => ({ t: i / 240, p: at(i / 240).p }))
    const nearest = (x: number, z: number) => {
      let best = samples[0]
      let bd = Infinity
      for (const s of samples) {
        const d = (s.p.x - x) ** 2 + (s.p.y - z) ** 2
        if (d < bd) {
          bd = d
          best = s
        }
      }
      return best.t
    }
    return { at, nearest }
  }, [])
}

/** Kağız xəritə: ustanın furqonu yol boyu sürüşdürülür. */
export function CityMap({ t, onChange }: { t: number; onChange: (t: number) => void }) {
  const map = useMemo(cityMap, [])
  const route = useRoute()
  const group = useRef<THREE.Group>(null)
  const [drag, setDrag] = useState(false)
  const [hover, setHover] = useState(false)
  useCursor(hover || drag, drag ? 'grabbing' : 'grab')

  const { p, dir } = route.at(t)
  const angle = Math.atan2(-dir.y, dir.x)

  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!drag || !group.current) return
    e.stopPropagation()
    const local = group.current.worldToLocal(e.point.clone())
    onChange(route.nearest(local.x, local.z))
  }

  return (
    <group ref={group} position={LAYOUT.map.pos} rotation={[0, LAYOUT.map.rotY, 0]}>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        onPointerMove={move}
        onPointerUp={() => setDrag(false)}
        onPointerLeave={() => setDrag(false)}
      >
        <planeGeometry args={[PW, PH]} />
        <meshStandardMaterial map={map} roughness={0.85} />
      </mesh>
      {/* furqon */}
      <group
        position={[p.x, 0, p.y]}
        rotation={[0, angle, 0]}
        onPointerDown={(e) => {
          e.stopPropagation()
          ;(e.target as Element).setPointerCapture?.(e.pointerId)
          setDrag(true)
        }}
        onPointerMove={move}
        onPointerUp={() => setDrag(false)}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <RoundedBox args={[0.15, 0.065, 0.08]} radius={0.012} position={[-0.012, 0.045, 0]} castShadow>
          <meshStandardMaterial color="#F3F4F1" roughness={0.4} />
        </RoundedBox>
        <RoundedBox args={[0.06, 0.05, 0.078]} radius={0.01} position={[0.075, 0.035, 0]} castShadow>
          <meshStandardMaterial color="#F3F4F1" roughness={0.4} />
        </RoundedBox>
        <mesh position={[0.1, 0.045, 0]}>
          <boxGeometry args={[0.012, 0.024, 0.064]} />
          <meshStandardMaterial color="#1D2523" roughness={0.15} />
        </mesh>
        <mesh position={[-0.012, 0.035, 0.0405]}>
          <boxGeometry args={[0.15, 0.014, 0.002]} />
          <meshStandardMaterial color="#0F766E" />
        </mesh>
        <mesh position={[-0.012, 0.035, -0.0405]}>
          <boxGeometry args={[0.15, 0.014, 0.002]} />
          <meshStandardMaterial color="#0F766E" />
        </mesh>
        {[
          [-0.05, 0.042],
          [0.06, 0.042],
          [-0.05, -0.042],
          [0.06, -0.042],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.014, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.012, 14]} />
            <meshStandardMaterial color="#1A1D1C" roughness={0.8} />
          </mesh>
        ))}
        {/* tutmaq üçün görünməz böyük sahə */}
        <mesh position={[0, 0.05, 0]} visible={false}>
          <boxGeometry args={[0.26, 0.12, 0.2]} />
        </mesh>
      </group>
    </group>
  )
}
