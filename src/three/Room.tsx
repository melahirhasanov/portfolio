import { useLayoutEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { concrete, pegboard, plaster, plywood } from './textures'

const STEEL = '#5E7168'

/** Pəncərə çərçivəsi: görünmür, yalnız divara və dəzgaha kölgə salır. */
function WindowShadow() {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), [])
  const ref = useRef<THREE.Group>(null)
  // çərçivə işığa baxır ki, kölgəsi təhrif olunmasın
  useLayoutEffect(() => ref.current?.lookAt(-7, 5.5, 4.5), [])
  const bars: [number, number, number, number][] = [
    [0, 0.9, 1.9, 0.09],
    [0, -0.9, 1.9, 0.09],
    [0.9, 0, 0.09, 1.9],
    [-0.9, 0, 0.09, 1.9],
    [0, 0, 1.9, 0.05],
    [0, 0, 0.05, 1.9],
  ]
  return (
    <group ref={ref} position={[-3.4, 3.2, 1.55]}>
      {bars.map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0]} material={mat} castShadow>
          <boxGeometry args={[w, h, 0.05]} />
        </mesh>
      ))}
    </group>
  )
}

export function Room() {
  const wood = useMemo(() => {
    const t = plywood()
    t.repeat.set(2, 1)
    return t
  }, [])
  const holes = useMemo(() => {
    const t = pegboard()
    t.repeat.set(8.4 / 0.5, 2.1 / 0.5)
    return t
  }, [])
  const wall = useMemo(() => {
    const t = plaster()
    t.repeat.set(6, 3)
    return t
  }, [])
  const floor = useMemo(concrete, [])

  return (
    <group>
      <WindowShadow />
      {/* divar və döşəmə */}
      <mesh position={[0, 2, -0.92]} receiveShadow>
        <planeGeometry args={[30, 9]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.92, 4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial map={floor} roughness={0.9} />
      </mesh>
      {/* süpürgəlik */}
      <mesh position={[0, -0.86, -0.9]}>
        <boxGeometry args={[30, 0.12, 0.03]} />
        <meshStandardMaterial color="#8E9A96" roughness={0.8} />
      </mesh>

      {/* dəzgahın üstü */}
      <RoundedBox args={[8.8, 0.07, 1.7]} radius={0.02} smoothness={3} position={[0, -0.035, -0.05]} castShadow receiveShadow>
        <meshStandardMaterial map={wood} roughness={0.72} />
      </RoundedBox>
      {/* faner kənarı: təbəqələr */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, -0.009 - i * 0.013, 0.802]}>
          <boxGeometry args={[8.78, 0.004, 0.002]} />
          <meshStandardMaterial color={i % 2 ? '#B48F5E' : '#C9A574'} roughness={0.8} />
        </mesh>
      ))}
      {/* metal ayaqlar və rəf */}
      {[-4.15, 4.15].map((x) =>
        [-0.75, 0.62].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.5, z]} castShadow>
            <boxGeometry args={[0.07, 0.86, 0.07]} />
            <meshStandardMaterial color={STEEL} metalness={0.55} roughness={0.45} />
          </mesh>
        )),
      )}
      <mesh position={[0, -0.12, 0.66]} castShadow>
        <boxGeometry args={[8.3, 0.08, 0.04]} />
        <meshStandardMaterial color={STEEL} metalness={0.55} roughness={0.45} />
      </mesh>
      <RoundedBox args={[8.3, 0.035, 1.3]} radius={0.01} position={[0, -0.62, -0.05]} receiveShadow castShadow>
        <meshStandardMaterial map={wood} color="#CDB48D" roughness={0.8} />
      </RoundedBox>

      {/* alət lövhəsi */}
      <RoundedBox args={[8.4, 2.1, 0.03]} radius={0.01} position={[0, 1.3, -0.885]} receiveShadow castShadow>
        <meshStandardMaterial map={holes} metalness={0.35} roughness={0.55} />
      </RoundedBox>

      <Decor />
    </group>
  )
}

/** Dəzgahda işlənmiş alətlər: heç biri kliklənmir. */
function Decor() {
  return (
    <group>
      {/* su tərəzisi */}
      <group position={[-1.15, 0.035, 0.62]} rotation={[0, 0.04, 0]}>
        <RoundedBox args={[1.1, 0.07, 0.06]} radius={0.012} castShadow receiveShadow>
          <meshStandardMaterial color="#F0B400" roughness={0.45} />
        </RoundedBox>
        <mesh position={[0, 0.0, 0.031]}>
          <boxGeometry args={[0.16, 0.035, 0.004]} />
          <meshPhysicalMaterial color="#D6EDB8" transmission={0.2} roughness={0.1} />
        </mesh>
        <mesh position={[0.012, 0.006, 0.034]}>
          <sphereGeometry args={[0.009, 12, 12]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {[-0.45, 0.45].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <boxGeometry args={[0.1, 0.072, 0.062]} />
            <meshStandardMaterial color="#2C3431" roughness={0.6} />
          </mesh>
        ))}
      </group>
      {/* karandaş */}
      <group position={[0.15, 0.012, 0.6]} rotation={[0, 0.5, Math.PI / 2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.34, 6]} />
          <meshStandardMaterial color="#C8A13A" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.19, 0]} castShadow>
          <coneGeometry args={[0.012, 0.04, 6]} />
          <meshStandardMaterial color="#E3C9A0" />
        </mesh>
      </group>
      {/* lövhədəki alətlər */}
      <group position={[-3.55, 1.55, -0.83]}>
        <mesh rotation={[0, 0, 0.0]} castShadow>
          <boxGeometry args={[0.05, 0.55, 0.03]} />
          <meshStandardMaterial color="#6B4A2B" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.24, 0.07, 0.05]} />
          <meshStandardMaterial color="#3A3F3D" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>
      <group position={[-1.6, 1.75, -0.83]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.16, 12]} />
          <meshStandardMaterial color="#1F2A26" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.2, 0]} castShadow>
          <cylinderGeometry args={[0.006, 0.006, 0.26, 8]} />
          <meshStandardMaterial color="#B9BFBD" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      <group position={[-1.35, 1.75, -0.83]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.16, 12]} />
          <meshStandardMaterial color="#F0B400" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.17, 0]} castShadow>
          <cylinderGeometry args={[0.005, 0.005, 0.2, 8]} />
          <meshStandardMaterial color="#B9BFBD" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
      {/* lent rulonu */}
      <mesh position={[-0.95, 1.6, -0.82]} castShadow>
        <torusGeometry args={[0.09, 0.035, 12, 32]} />
        <meshStandardMaterial color="#D9D4C6" roughness={0.9} />
      </mesh>
      {/* kiçik vint qabı */}
      <mesh position={[2.55, 0.05, 0.45]} castShadow receiveShadow>
        <cylinderGeometry args={[0.11, 0.1, 0.1, 24, 1, true]} />
        <meshStandardMaterial color="#9AA4A0" metalness={0.8} roughness={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[2.55, 0.003, 0.45]} receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.006, 24]} />
        <meshStandardMaterial color="#9AA4A0" metalness={0.8} roughness={0.35} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[2.5 + (i % 3) * 0.04, 0.02 + i * 0.004, 0.42 + (i % 2) * 0.05]} rotation={[1.2 * i, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.006, 0.006, 0.07, 6]} />
          <meshStandardMaterial color="#C2C7C5" metalness={0.9} roughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}
