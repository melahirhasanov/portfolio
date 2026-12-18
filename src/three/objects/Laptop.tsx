import { useEffect, useState } from 'react'
import { RoundedBox, useCursor } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAYOUT } from '../../store'

/** Ekranında Əlüstü açıq olan noutbuk. Klikləyəndə Əlüstü açılır. */
export function Laptop({ onOpen }: { onOpen: () => void }) {
  const [hover, setHover] = useState(false)
  const [screen, setScreen] = useState<THREE.Texture | null>(null)
  const { invalidate } = useThree()
  useCursor(hover)

  useEffect(() => {
    new THREE.TextureLoader().load('/img/elustu-1.jpg', (t) => {
      t.colorSpace = THREE.SRGBColorSpace
      t.anisotropy = 8
      setScreen(t)
      invalidate()
    })
  }, [invalidate])

  const { pos, rotY } = LAYOUT.laptop
  const W = 1.02
  const D = 0.7
  return (
    <group
      position={pos}
      rotation={[0, rotY, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onOpen()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
      }}
      onPointerOut={() => setHover(false)}
    >
      {/* gövdə */}
      <RoundedBox args={[W, 0.028, D]} radius={0.012} position={[0, 0.014, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#AEB3B1" metalness={0.75} roughness={0.32} />
      </RoundedBox>
      <mesh position={[0, 0.0285, -0.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W - 0.12, 0.34]} />
        <meshStandardMaterial color="#232826" roughness={0.6} />
      </mesh>
      {Array.from({ length: 5 * 13 }).map((_, i) => {
        const cx = (i % 13) - 6
        const cy = Math.floor(i / 13) - 2
        return (
          <mesh key={i} position={[cx * 0.068, 0.031, -0.06 + cy * 0.064]}>
            <boxGeometry args={[0.056, 0.005, 0.052]} />
            <meshStandardMaterial color="#353B39" roughness={0.5} />
          </mesh>
        )
      })}
      <mesh position={[0, 0.0285, 0.22]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.36, 0.17]} />
        <meshStandardMaterial color="#9EA4A2" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* qapaq */}
      <group position={[0, 0.028, -D / 2]} rotation={[-0.2, 0, 0]}>
        <RoundedBox args={[W, 0.66, 0.018]} radius={0.012} position={[0, 0.33, -0.009]} castShadow>
          <meshStandardMaterial color="#AEB3B1" metalness={0.75} roughness={0.32} />
        </RoundedBox>
        <mesh position={[0, 0.33, 0.0005]}>
          <planeGeometry args={[W - 0.03, 0.63]} />
          <meshStandardMaterial color="#0E1110" roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.335, 0.001]}>
          <planeGeometry args={[0.9, 0.9 / (1348 / 926)]} />
          <meshBasicMaterial key={screen ? 's' : 'e'} map={screen} color={screen ? (hover ? '#ffffff' : '#eeeeee') : '#1A1F1D'} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}
