import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../../store'
import { photoPrint } from '../textures'

/** Alət lövhəsinə sancılmış çap fotosu. Kursor yaxınlaşanda azca tərpənir. */
export function Photo() {
  const [print, setPrint] = useState<{ texture: THREE.Texture; aspect: number } | null>(null)
  const group = useRef<THREE.Group>(null)
  const { invalidate } = useThree()
  const pointer = useRef(new THREE.Vector2(0, 0))

  useEffect(() => {
    const img = new Image()
    img.src = '/img/melahir.webp'
    img.onload = () => {
      setPrint(photoPrint(img))
      invalidate()
    }
  }, [invalidate])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1)
      invalidate()
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [invalidate])

  const h = 1.02
  const w = print ? h * print.aspect : 0.95
  const geo = useMemo(() => {
    // kağız yüngülcə əyilib: kənarları lövhədən aralanır
    const g = new THREE.PlaneGeometry(w, h, 24, 12)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / (w / 2)
      const y = p.getY(i) / (h / 2)
      p.setZ(i, 0.018 * x * x + 0.03 * Math.max(0, -y) ** 2 * (x > 0 ? 1 : 0.4))
    }
    g.computeVertexNormals()
    return g
  }, [w])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const tx = pointer.current.y * 0.05
    const ty = pointer.current.x * 0.06
    const k = 1 - Math.exp(-dt * 4)
    g.rotation.x += (tx - g.rotation.x) * k
    g.rotation.y += (ty - g.rotation.y) * k
    if (Math.abs(tx - g.rotation.x) + Math.abs(ty - g.rotation.y) > 0.0005) invalidate()
  })

  return (
    <group position={LAYOUT.photo} rotation={[0, 0, -0.025]}>
      <group ref={group}>
        <mesh geometry={geo} position={[0, 0, 0.012]} castShadow receiveShadow>
          <meshStandardMaterial key={print ? 'p' : 'e'} map={print?.texture ?? null} color={print ? '#ffffff' : '#F4F2EC'} roughness={0.55} side={THREE.DoubleSide} />
        </mesh>
        {/* sancaq */}
        <group position={[0, h / 2 - 0.05, 0.03]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.022, 0.026, 0.03, 20]} />
            <meshStandardMaterial color="#2B3330" roughness={0.35} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0, 0.02]} castShadow>
            <sphereGeometry args={[0.022, 20, 16]} />
            <meshStandardMaterial color="#2B3330" roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
