
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import PhotoCard from "./PhotoCard";

const photoUrls = [
  "/images/wedding-1.jpg",
  "/images/wedding-2.jpg",
  "/images/wedding-3.jpg",
  "/images/wedding-4.jpg",
  "/images/wedding-5.jpg",
  "/images/wedding-6.jpg",
];

const photoCount = 18;
const radius = 2.2;

const photos = Array.from({ length: photoCount }, (_, i) => {
  const phi = Math.acos(
    1 - (2 * (i + 0.5)) / photoCount
  );

  const theta = Math.PI * (1 + Math.sqrt(5)) * i;

  return {
    position: new THREE.Vector3(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.sin(theta)
    ),
    frontUrl: photoUrls[i % photoUrls.length],
    backUrl: photoUrls[(i + 1) % photoUrls.length],
  };
});

export default function PhotoSphere() {
  const sphereRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!sphereRef.current) return;

    sphereRef.current.rotation.y += delta * 0.08;

    sphereRef.current.rotation.x = THREE.MathUtils.lerp(
      sphereRef.current.rotation.x,
      state.pointer.y * 0.15,
      0.03
    );
  });

  return (
    <group ref={sphereRef}>
      {photos.map((photo, i) => (
        <PhotoCard
          key={i}
          position={photo.position}
          frontUrl={photo.frontUrl}
          backUrl={photo.backUrl}
        />
      ))}
    </group>
  );
}
