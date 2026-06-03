import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function ParticleField() {
  const meshRef = useRef<THREE.Points>(null)
  
  const count = 2000
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    
    const sizes = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      sizes[i] = Math.random() * 0.03 + 0.01
    }
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    return geo
  }, [])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.02
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.3
    }
  })

  const material = useMemo(() => new THREE.PointsMaterial({
    size: 0.015,
    color: '#4a8fa8',
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }), [])

  return <points ref={meshRef} geometry={geometry} material={material} />
}

function ScanLine() {
  const meshRef = useRef<THREE.Mesh>(null)
  
  const geometry = useMemo(() => new THREE.PlaneGeometry(16, 0.003), [])
  const material = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#4a8fa8',
    transparent: true,
    opacity: 0.15,
    depthWrite: false,
  }), [])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 5
      const mat = meshRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = 0.12 + Math.sin(state.clock.elapsedTime * 2) * 0.05
    }
  })

  return <mesh ref={meshRef} geometry={geometry} material={material} position={[0, 0, 1]} />
}

function CityGlow() {
  const meshRef = useRef<THREE.Points>(null)
  
  const count = 800
  
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16
      pos[i * 3 + 1] = -3 - Math.random() * 4
      pos[i * 3 + 2] = -2 - Math.random() * 3
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return geo
  }, [])

  const material = useMemo(() => new THREE.PointsMaterial({
    size: 0.04,
    color: '#c8d6e5',
    transparent: true,
    opacity: 0.2,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  }), [])

  useFrame((state) => {
    if (meshRef.current) {
      const mat = meshRef.current.material as THREE.PointsMaterial
      mat.opacity = 0.15 + Math.sin(state.clock.elapsedTime * 0.5) * 0.1
    }
  })

  return <points ref={meshRef} geometry={geometry} material={material} />
}

export default function DeepSeaBackground() {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      zIndex: 0,
      pointerEvents: 'none',
    }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
      >
        <ParticleField />
        <CityGlow />
        <ScanLine />
      </Canvas>
    </div>
  )
}