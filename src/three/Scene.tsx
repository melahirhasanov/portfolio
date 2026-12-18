import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { CameraRig } from './CameraRig'
import { Room } from './Room'
import { Photo } from './objects/Photo'
import { Laptop } from './objects/Laptop'
import { CityMap } from './objects/CityMap'
import { Building, Calculator, Clock, Padlock, Sims, Tag } from './objects/Workbench'

export type SceneState = {
  vanT: number
  setVanT: (t: number) => void
  sims: boolean[]
  toggleSim: (i: number) => void
  calc: string
  calcPressed: string
  pressCalc: (k: string) => void
  tagKick: number
  kickTag: () => void
  pins: number[]
  bumpPin: (i: number) => void
  openElustu: () => void
}

/** HTML tərəfdən gələn dəyişikliklərdə yeni kadr çək. */
function Invalidator() {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const on = () => invalidate()
    addEventListener('scene:invalidate', on)
    return () => removeEventListener('scene:invalidate', on)
  }, [invalidate])
  return null
}

const loadImg = (src: string) =>
  new Promise<void>((res) => {
    const i = new Image()
    i.onload = i.onerror = () => res()
    i.src = src
  })
// Şəkillər səhnə faylı yüklənən kimi gəlməyə başlayır
const images = Promise.all([loadImg('/img/melahir.webp'), loadImg('/img/elustu-1.jpg')])

/** Şəkillər gəlib bir neçə kadr çəkiləndən sonra HTML-ə "hazıram" deyir. */
function Ready() {
  const invalidate = useThree((s) => s.invalidate)
  const frames = useRef(-1)
  useEffect(() => {
    images.then(() => {
      frames.current = 0
      invalidate()
    })
  }, [invalidate])
  useFrame(() => {
    if (frames.current < 0) return
    frames.current++
    if (frames.current === 3) dispatchEvent(new Event('scene:ready'))
    else if (frames.current < 3) invalidate()
  })
  return null
}

export default function Scene(s: SceneState) {
  return (
    <Canvas
      shadows
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 0.1, far: 60, position: [0, 2, 9] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.AgXToneMapping
        gl.toneMappingExposure = 1.05
      }}
      aria-hidden
    >
      <color attach="background" args={['#C6CFCB']} />
      <fog attach="fog" args={['#C6CFCB', 12, 26]} />
      <hemisphereLight args={['#EEF2F0', '#8C8173', 0.55]} />
      {/* yan pəncərədən düşən gündüz işığı */}
      <directionalLight
        position={[-7, 5.5, 4.5]}
        intensity={2.6}
        color="#FFF3E0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.02}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={5}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#FFF6E8" position={[-6, 4, 3]} scale={[4, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} color="#DDE6E3" position={[5, 3, 4]} scale={[6, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} color="#C8B9A2" position={[0, -3, 2]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      </Environment>

      <CameraRig />
      <Invalidator />
      <Ready />
      <Suspense fallback={null}>
        <Room />
        <Photo />
        <Laptop onOpen={s.openElustu} />
        <CityMap t={s.vanT} onChange={s.setVanT} />
        <Building />
        <Sims inserted={s.sims} onToggle={s.toggleSim} />
        <Calculator display={s.calc} pressed={s.calcPressed} onPress={s.pressCalc} />
        <Tag kick={s.tagKick} onKick={s.kickTag} />
        <Clock />
        <Padlock pins={s.pins} onPin={s.bumpPin} />
      </Suspense>
    </Canvas>
  )
}
