"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";
import PhotoSphere from "./photo-animate/PhotoSphere";
import * as THREE from "three";
import { useMemo, useRef } from "react";

export const PHOTO_TYPE = {
  SPHERE: 1,
} as const;

const seededRandom = (seed: number) => {
  let value = seed;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
};

const StarField = () => {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 1800;
    const array = new Float32Array(count * 3);

    const random = seededRandom(12345);

    for (let i = 0; i < count; i++) {
      array[i * 3] = (random() - 0.5) * 30;
      array[i * 3 + 1] = (random() - 0.5) * 20;
      array[i * 3 + 2] = (random() - 0.5) * 20;
    }

    return array;
  }, []);

  const circleTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;

    const ctx = canvas.getContext("2d")!;

    ctx.beginPath();
    ctx.arc(32, 32, 30, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;

    pointsRef.current.rotation.y += delta * 0.01;
    pointsRef.current.rotation.x += delta * 0.003;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>

      <pointsMaterial
        map={circleTexture}
        color="#e8d5ff"
        size={0.045}
        transparent
        opacity={0.8}
        sizeAttenuation
        alphaTest={0.1}
        depthWrite={false}
      />
    </points>
  );
};

export default function StarryScene({ type }: { type: number }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      dpr={[1, 1.5]}
      gl={{
        antialias: true,
        alpha: true,
      }}
    >
      <ambientLight intensity={1.5} />

      <pointLight position={[4, 3, 5]} intensity={30} color="#ffd8e7" />

      <pointLight position={[-4, -2, 3]} intensity={20} color="#b8c8ff" />

      <Environment preset="city" />

      <Float speed={1.5} rotationIntensity={0.15} floatIntensity={0.3}>
        {type === PHOTO_TYPE.SPHERE && <PhotoSphere />}
      </Float>

      <StarField />
    </Canvas>
  );
}
