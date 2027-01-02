
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Stars } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'

function OrbitalRing({
    radius,
    rotation,
    speed,
    color,
}: {
    radius: number
    rotation: [number, number, number]
    speed: number
    color: string
}) {
    const ring = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (!ring.current) return
        ring.current.rotation.z = rotation[2] + state.clock.elapsedTime * speed
    })

    return (
        <mesh ref={ring} rotation={rotation}>
            <torusGeometry args={[radius, 0.008, 16, 160]} />
            <meshBasicMaterial color={color} transparent opacity={0.75} />
        </mesh>
    )
}

function Core() {
    const core = useRef<THREE.Mesh>(null)

    useFrame((state) => {
        if (!core.current) return

        core.current.rotation.y = state.clock.elapsedTime * 0.15
        core.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.08
    })

    return (
        <Float speed={1.3} rotationIntensity={0.15} floatIntensity={0.35}>
            <group>
                <mesh ref={core}>
                    <icosahedronGeometry args={[1.05, 5]} />
                    <meshPhysicalMaterial
                        color="#8E75F2"
                        roughness={0.12}
                        metalness={0.25}
                        transmission={0.35}
                        thickness={1.5}
                        transparent
                        opacity={0.9}
                        clearcoat={1}
                        clearcoatRoughness={0.08}
                    />
                </mesh>

                <mesh scale={0.82}>
                    <icosahedronGeometry args={[1.05, 4]} />
                    <meshBasicMaterial
                        color="#B8A3FF"
                        wireframe
                        transparent
                        opacity={0.28}
                    />
                </mesh>

                <mesh scale={0.35}>
                    <sphereGeometry args={[1, 32, 32]} />
                    <meshBasicMaterial color="#D6B978" />
                </mesh>

                <pointLight color="#8064E9" intensity={4} distance={5} />
            </group>
        </Float>
    )
}

function Scene() {
    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[4, 4, 4]} intensity={2} color="#B8A3FF" />
            <pointLight position={[-4, -2, 3]} intensity={1.5} color="#8064E9" />

            <Stars
                radius={70}
                depth={40}
                count={1200}
                factor={3}
                saturation={0}
                fade
                speed={0.5}
            />

            <Core />

            <OrbitalRing
                radius={1.65}
                rotation={[1.1, 0.3, 0]}
                speed={0.12}
                color="#B8A3FF"
            />

            <OrbitalRing
                radius={1.95}
                rotation={[0.4, 1.1, 0.8]}
                speed={-0.09}
                color="#D6B978"
            />

            <OrbitalRing
                radius={2.25}
                rotation={[1.4, 0.2, 1.4]}
                speed={0.07}
                color="#8064E9"
            />
        </>
    )
}

export default function DigitalCore() {
    return (
        <div className="digital-core">
            <Canvas
                camera={{ position: [0, 0, 6], fov: 42 }}
                dpr={[1, 1.5]}
                gl={{ alpha: true, antialias: true }}
            >
                <Scene />
            </Canvas>
        </div>
    )
}
