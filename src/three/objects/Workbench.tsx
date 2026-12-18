import { useEffect, useMemo, useRef, useState } from 'react'
import { RoundedBox, useCursor } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { scroll } from '../../store'
import { LAYOUT } from '../layout'
import { label } from '../textures'
import { PIN_TARGET } from './pins'

const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt))

/* ---------------- CES: mərtəbə-mərtəbə yığılan bina maketi ---------------- */

const FLOORS = 6
export function Building() {
  const floors = useRef<(THREE.Group | null)[]>([])
  const { invalidate } = useThree()
  const shown = useRef(0)
  const card = '#ECEAE3'

  useFrame((_, dt) => {
    // CES bölməsinə yaxınlaşdıqca mərtəbələr yerinə oturur
    const goal = scroll.reduced ? (scroll.p > 1.5 ? FLOORS : 0) : THREE.MathUtils.clamp((scroll.p - 1.2) / 0.75, 0, 1) * FLOORS
    shown.current = scroll.reduced ? goal : damp(shown.current, goal, 5, Math.min(dt, 0.05))
    floors.current.forEach((g, i) => {
      if (!g) return
      const k = THREE.MathUtils.clamp(shown.current - i, 0, 1)
      const e = 1 - (1 - k) ** 3
      g.position.y = 0.04 + i * 0.13 + (1 - e) * 0.45
      g.visible = k > 0.001
      g.scale.setScalar(0.9 + 0.1 * e)
    })
    if (Math.abs(shown.current - goal) > 0.002) invalidate()
  })

  return (
    <group position={LAYOUT.building} rotation={[0, -0.25, 0]}>
      <RoundedBox args={[0.95, 0.035, 0.75]} radius={0.006} position={[0, 0.0175, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#8C9592" roughness={0.9} />
      </RoundedBox>
      {/* sahə xətləri və kiçik ağaclar */}
      {[
        [-0.36, 0.26],
        [0.37, 0.25],
        [-0.36, -0.27],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.07, z]} castShadow>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color="#7E9A78" roughness={0.9} />
        </mesh>
      ))}
      {Array.from({ length: FLOORS }).map((_, i) => (
        <group key={i} ref={(g) => (floors.current[i] = g)}>
          <mesh position={[0, 0.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.6, 0.016, 0.44]} />
            <meshStandardMaterial color={card} roughness={0.85} />
          </mesh>
          {[
            [-0.28, -0.2],
            [0.28, -0.2],
            [-0.28, 0.2],
            [0.28, 0.2],
            [0, 0.2],
            [0, -0.2],
          ].map(([x, z], j) => (
            <mesh key={j} position={[x, 0.065, z]} castShadow>
              <boxGeometry args={[0.018, 0.115, 0.018]} />
              <meshStandardMaterial color="#D8C3A0" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0.08, 0.065, 0]} castShadow>
            <boxGeometry args={[0.16, 0.115, 0.12]} />
            <meshStandardMaterial color={card} roughness={0.85} />
          </mesh>
          {i === FLOORS - 1 && (
            <mesh position={[0, 0.13, 0]} castShadow>
              <boxGeometry args={[0.6, 0.016, 0.44]} />
              <meshStandardMaterial color={card} roughness={0.85} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/* ---------------- 4 SIM: yuvalarına oturan kartlar ---------------- */

const SIM_OUT: [number, number, number][] = [
  [-0.36, 0.25, 0.32],
  [-0.12, 0.28, -0.12],
  [0.14, 0.31, 0.15],
  [0.4, 0.27, -0.28],
]
export function Sims({ inserted, onToggle }: { inserted: boolean[]; onToggle: (i: number) => void }) {
  const cards = useRef<(THREE.Group | null)[]>([])
  const { invalidate } = useThree()
  const [hover, setHover] = useState(-1)
  useCursor(hover >= 0)
  const chip = useMemo(() => label('', '#D8B45A', '#D8B45A', 32, 32), [])
  const face = useMemo(() => label('4 SIM', '#F4F4F1', '#18211E', 256, 160, 46), [])

  useFrame((_, dt) => {
    let moving = false
    cards.current.forEach((g, i) => {
      if (!g) return
      const inX = -0.33 + i * 0.22
      const [ox, , oz] = SIM_OUT[i]
      const tx = inserted[i] ? inX : ox
      const tz = inserted[i] ? -0.02 : oz + 0.18
      const ty = inserted[i] ? 0.02 : 0.012
      const tr = inserted[i] ? 0 : SIM_OUT[i][1] * (i % 2 ? -1 : 1)
      const l = scroll.reduced ? 100 : 9
      const d = Math.min(dt, 0.05)
      g.position.x = damp(g.position.x, tx, l, d)
      g.position.z = damp(g.position.z, tz, l, d)
      g.position.y = damp(g.position.y, ty, l, d)
      g.rotation.y = damp(g.rotation.y, tr, l, d)
      if (Math.abs(g.position.x - tx) + Math.abs(g.position.z - tz) > 0.0005) moving = true
    })
    if (moving) invalidate()
  })

  return (
    <group position={LAYOUT.sims}>
      {/* sökülmüş telefon lövhəsi: dörd yuva */}
      <RoundedBox args={[0.98, 0.02, 0.3]} radius={0.006} position={[0, 0.01, -0.02]} castShadow receiveShadow>
        <meshStandardMaterial color="#2D3A35" roughness={0.6} />
      </RoundedBox>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.33 + i * 0.22, 0.0205, -0.02]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.2, 0.135]} />
          <meshStandardMaterial color={inserted[i] ? '#22302B' : '#A9B0AD'} metalness={0.8} roughness={0.35} />
        </mesh>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <group
          key={i}
          ref={(g) => (cards.current[i] = g)}
          position={[SIM_OUT[i][0], 0.012, SIM_OUT[i][2] + 0.18]}
          onClick={(e) => {
            e.stopPropagation()
            onToggle(i)
          }}
          onPointerOver={(e) => {
            e.stopPropagation()
            setHover(i)
          }}
          onPointerOut={() => setHover(-1)}
        >
          <RoundedBox args={[0.185, 0.006, 0.122]} radius={0.002} castShadow receiveShadow>
            <meshStandardMaterial color={hover === i ? '#FFFFFF' : '#F1F1EE'} roughness={0.5} />
          </RoundedBox>
          <mesh position={[-0.045, 0.0034, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.055, 0.045]} />
            <meshStandardMaterial map={chip} metalness={0.9} roughness={0.25} color="#E1BE62" />
          </mesh>
          <mesh position={[0.035, 0.0033, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 0.05]} />
            <meshStandardMaterial map={face} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ---------------- Nummix: həqiqətən hesablayan hesablayıcı ---------------- */

export const CALC_KEYS = [
  ['C', '⌫', '.', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '00', '=', '='],
]

export function Calculator({ display, pressed, onPress }: { display: string; pressed: string; onPress: (k: string) => void }) {
  const { invalidate } = useThree()
  const [hover, setHover] = useState<string | null>(null)
  useCursor(!!hover)
  const keyTex = useMemo(() => {
    const out: Record<string, THREE.Texture> = {}
    for (const k of CALC_KEYS.flat()) {
      const op = '÷×−+='.includes(k)
      const bg = k === '=' ? '#F0B400' : op ? '#4C5A54' : k === 'C' || k === '⌫' ? '#8F4A3A' : '#E7E3D8'
      const fg = k === '=' ? '#18211E' : op || k === 'C' || k === '⌫' ? '#F4F2EC' : '#18211E'
      out[k] = label(k, bg, fg, 128, 128, k === '00' ? 50 : 62)
    }
    return out
  }, [])
  const screen = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 128
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return { c, t }
  }, [])

  useEffect(() => {
    const g = screen.c.getContext('2d')!
    g.fillStyle = '#A9B9A0'
    g.fillRect(0, 0, 512, 128)
    g.fillStyle = 'rgba(30,45,30,0.08)'
    g.font = '400 78px "Courier New", monospace'
    g.textAlign = 'right'
    g.fillText('88888888888', 492, 96)
    g.fillStyle = '#1E2A1F'
    g.fillText(display, 492, 96)
    screen.t.needsUpdate = true
    invalidate()
  }, [display, screen, invalidate])

  const rows = CALC_KEYS.length
  return (
    <group position={LAYOUT.calc.pos} rotation={[0, LAYOUT.calc.rotY, 0]}>
      <group rotation={[0.09, 0, 0]} position={[0, 0.02, 0]}>
        <RoundedBox args={[0.5, 0.05, 0.72]} radius={0.02} smoothness={3} position={[0, 0.0, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#C9C2B2" roughness={0.7} />
        </RoundedBox>
        <mesh position={[0, 0.0255, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.42, 0.12]} />
          <meshStandardMaterial color="#3B4440" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.0262, -0.25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.39, 0.095]} />
          <meshStandardMaterial map={screen.t} roughness={0.3} />
        </mesh>
        {CALC_KEYS.map((row, r) =>
          row.map((k, c) => {
            if (k === '=' && r === rows - 1 && c === 3) return null
            const tall = k === '=' && r === rows - 2 ? false : k === '=' && r === rows - 1
            const x = -0.165 + c * 0.11 + (tall ? 0.055 : 0)
            const z = -0.12 + r * 0.088
            const down = pressed === k
            return (
              <group
                key={`${r}${c}`}
                position={[x, 0.03 - (down ? 0.008 : 0), z]}
                onClick={(e) => {
                  e.stopPropagation()
                  onPress(k)
                }}
                onPointerOver={(e) => {
                  e.stopPropagation()
                  setHover(k)
                }}
                onPointerOut={() => setHover(null)}
              >
                <RoundedBox args={[tall ? 0.2 : 0.088, 0.02, 0.07]} radius={0.008} castShadow>
                  <meshStandardMaterial color={hover === k ? '#ffffff' : '#dddddd'} map={keyTex[k]} roughness={0.55} />
                </RoundedBox>
                <mesh position={[0, 0.0102, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[tall ? 0.19 : 0.08, 0.062]} />
                  <meshStandardMaterial map={keyTex[k]} roughness={0.55} />
                </mesh>
              </group>
            )
          }),
        )}
      </group>
    </group>
  )
}

/* ---------------- PetHaven: yellənən boyunbağı nişanı ---------------- */

export function Tag({ kick, onKick }: { kick: number; onKick: () => void }) {
  const pend = useRef<THREE.Group>(null)
  const st = useRef({ a: 0.08, v: 0 })
  const { invalidate } = useThree()
  const [hover, setHover] = useState(false)
  useCursor(hover)
  const face = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')!
    g.fillStyle = '#C79A44'
    g.fillRect(0, 0, 256, 256)
    const grd = g.createRadialGradient(90, 80, 10, 128, 128, 160)
    grd.addColorStop(0, 'rgba(255,240,200,0.45)')
    grd.addColorStop(1, 'rgba(90,60,20,0.25)')
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 256)
    g.fillStyle = 'rgba(70,45,15,0.85)'
    g.textAlign = 'center'
    g.font = '700 46px "Bricolage Grotesque", Arial, sans-serif'
    g.fillText('PetHaven', 128, 120)
    g.font = '500 22px "Bricolage Grotesque", Arial, sans-serif'
    g.fillText('Greentech-2 · Gəncə', 128, 160)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])

  useEffect(() => {
    if (kick === 0) return
    st.current.v += scroll.reduced ? 0 : 3.2 * (kick % 2 ? 1 : -1)
    invalidate()
  }, [kick, invalidate])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.033)
    const s = st.current
    s.v += (-9.8 / 0.32) * Math.sin(s.a) * dt - s.v * 0.9 * dt
    s.a += s.v * dt
    if (pend.current) pend.current.rotation.z = s.a
    if (Math.abs(s.v) > 0.002 || Math.abs(s.a) > 0.002) invalidate()
  })

  return (
    <group position={LAYOUT.tag}>
      {/* lövhədəki qarmaq */}
      <mesh position={[0, 0, -0.02]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.008, 0.008, 0.08, 10]} />
        <meshStandardMaterial color="#B9BFBD" metalness={0.9} roughness={0.25} />
      </mesh>
      <group
        ref={pend}
        position={[0, 0, 0.02]}
        onClick={(e) => {
          e.stopPropagation()
          onKick()
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHover(true)
        }}
        onPointerOut={() => setHover(false)}
      >
        {/* qayış */}
        <mesh position={[0, -0.12, 0]} castShadow>
          <boxGeometry args={[0.05, 0.26, 0.006]} />
          <meshStandardMaterial color="#8C3B2E" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.27, 0]} rotation={[0, 0, 0]} castShadow>
          <torusGeometry args={[0.03, 0.005, 10, 24]} />
          <meshStandardMaterial color="#B9BFBD" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, -0.39, 0.004]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.008, 40]} />
          <meshStandardMaterial color="#C79A44" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.39, 0.0085]}>
          <circleGeometry args={[0.094, 40]} />
          <meshStandardMaterial map={face} metalness={0.7} roughness={0.35} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------------- İlahiyyat: Bakı vaxtını göstərən saat ---------------- */

function bakuTime() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0)
  return { h: get('hour'), m: get('minute'), s: get('second') }
}

export function Clock() {
  const [time, setTime] = useState(bakuTime)
  const { invalidate } = useThree()
  useEffect(() => {
    const id = setInterval(() => {
      setTime(bakuTime())
      invalidate()
    }, 1000)
    return () => clearInterval(id)
  }, [invalidate])

  const face = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 512
    const g = c.getContext('2d')!
    g.fillStyle = '#F4F2EC'
    g.fillRect(0, 0, 512, 512)
    g.translate(256, 256)
    for (let i = 0; i < 60; i++) {
      g.save()
      g.rotate((i / 60) * Math.PI * 2)
      g.fillStyle = '#18211E'
      const big = i % 5 === 0
      g.fillRect(-(big ? 5 : 1.5), -236, big ? 10 : 3, big ? 34 : 14)
      g.restore()
    }
    g.fillStyle = '#5E7168'
    g.textAlign = 'center'
    g.font = '600 26px "Bricolage Grotesque", Arial, sans-serif'
    g.fillText('Bakı', 0, 96)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])

  const { h, m, s } = time
  const hand = (len: number, w: number, angle: number, color: string, z: number) => (
    <group rotation={[0, 0, -angle]} position={[0, 0, z]}>
      <mesh position={[0, len / 2 - 0.03, 0]} castShadow>
        <boxGeometry args={[w, len, 0.006]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
    </group>
  )
  return (
    <group position={LAYOUT.clock}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} castShadow>
        <cylinderGeometry args={[0.32, 0.32, 0.05, 64]} />
        <meshStandardMaterial color="#2B3330" roughness={0.45} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.0555]}>
        <circleGeometry args={[0.295, 64]} />
        <meshStandardMaterial map={face} roughness={0.6} />
      </mesh>
      {hand(0.17, 0.022, ((h % 12) + m / 60) * (Math.PI / 6), '#18211E', 0.062)}
      {hand(0.25, 0.014, (m + s / 60) * (Math.PI / 30), '#18211E', 0.07)}
      {hand(0.27, 0.005, s * (Math.PI / 30), '#B5462F', 0.078)}
      <mesh position={[0, 0, 0.082]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.01, 16]} />
        <meshStandardMaterial color="#B5462F" />
      </mesh>
    </group>
  )
}

/* ---------------- Təhlükəsizlik: pinləri düzülən şəffaf kilid ---------------- */

export function Padlock({ pins, onPin }: { pins: number[]; onPin: (i: number) => void }) {
  const shackle = useRef<THREE.Group>(null)
  const pinRefs = useRef<(THREE.Group | null)[]>([])
  const { invalidate } = useThree()
  const [hover, setHover] = useState(-1)
  useCursor(hover >= 0)
  const open = pins.every((p, i) => p === PIN_TARGET[i])
  const SHEAR = 0.3

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const l = scroll.reduced ? 100 : 10
    let moving = false
    pinRefs.current.forEach((g, i) => {
      if (!g) return
      // pinin üst kənarı: hədəf səviyyədə kəsik xəttinə düşür
      const ty = SHEAR - (PIN_TARGET[i] - pins[i]) * 0.035
      g.position.y = damp(g.position.y, ty, l, dt)
      if (Math.abs(g.position.y - ty) > 0.0005) moving = true
    })
    const s = shackle.current
    if (s) {
      const ty = open ? 0.1 : 0
      const tr = open ? Math.PI / 2 : 0
      s.position.y = damp(s.position.y, ty, open ? 5 : 9, dt)
      s.rotation.y = damp(s.rotation.y, s.position.y > 0.08 ? tr : 0, 5, dt)
      if (Math.abs(s.position.y - ty) + Math.abs(s.rotation.y - (s.position.y > 0.08 ? tr : 0)) > 0.001) moving = true
    }
    if (moving) invalidate()
  })

  return (
    <group position={LAYOUT.lock.pos} rotation={[0, LAYOUT.lock.rotY, 0]}>
      {/* qandal */}
      <group ref={shackle} position={[0.1, 0, 0]}>
        <group>
          <group position={[-0.1, 0, 0]}>
            <mesh position={[0, 0.5, 0]} castShadow>
              <torusGeometry args={[0.1, 0.018, 14, 40, Math.PI]} />
              <meshStandardMaterial color="#C4CAC8" metalness={0.95} roughness={0.2} />
            </mesh>
            {[-0.1, 0.1].map((x) => (
              <mesh key={x} position={[x, 0.43, 0]} castShadow>
                <cylinderGeometry args={[0.018, 0.018, x < 0 ? 0.14 : 0.14, 14]} />
                <meshStandardMaterial color="#C4CAC8" metalness={0.95} roughness={0.2} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
      {/* şəffaf gövdə */}
      <RoundedBox args={[0.36, 0.38, 0.13]} radius={0.03} smoothness={3} position={[0, 0.19, 0]} castShadow>
        <meshPhysicalMaterial color="#DDEBE8" transparent opacity={0.28} roughness={0.08} clearcoat={1} depthWrite={false} />
      </RoundedBox>
      {/* kəsik xətti */}
      <mesh position={[0, SHEAR, 0]}>
        <boxGeometry args={[0.3, 0.004, 0.1]} />
        <meshStandardMaterial color="#B5462F" transparent opacity={0.75} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const x = -0.105 + i * 0.07
        return (
          <group
            key={i}
            ref={(g) => (pinRefs.current[i] = g)}
            position={[x, SHEAR, 0]}
            onClick={(e) => {
              e.stopPropagation()
              onPin(i)
            }}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHover(i)
            }}
            onPointerOut={() => setHover(-1)}
          >
            {/* açar pini (aşağıda, sarı) və yay pini (yuxarıda, polad) */}
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.12, 14]} />
              <meshStandardMaterial color={hover === i ? '#FFD34D' : '#D9A520'} metalness={0.85} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.016, 0.016, 0.1, 14]} />
              <meshStandardMaterial color="#A7AFAC" metalness={0.9} roughness={0.25} />
            </mesh>
            <mesh position={[0, -0.06, 0]} visible={false}>
              <boxGeometry args={[0.06, 0.26, 0.13]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
