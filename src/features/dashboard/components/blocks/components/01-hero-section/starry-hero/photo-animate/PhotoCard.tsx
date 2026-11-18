
"use client";

import { useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

interface PhotoCardProps {
  frontUrl: string;
  backUrl: string;
  position: THREE.Vector3;
}

export default function PhotoCard({
  frontUrl,
  backUrl,
  position,
}: PhotoCardProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Load front and back textures
  const [frontTexture, backTexture] = useTexture([
    frontUrl,
    backUrl,
  ]);

  // Configure texture quality inside the loader callback
  useTexture(
    [frontUrl, backUrl],
    (textures) => {
      for (const texture of textures) {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.generateMipmaps = true;
        texture.anisotropy = 16;
        texture.needsUpdate = true;
      }
    }
  );

  const width = 0.8;
  const height = width * 1.5;
  const border = 0.025;
  const depth = 0.012;

  // Gold frame material
  const goldMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d6bd8a",
        metalness: 0.7,
        roughness: 0.3,
      }),
    []
  );

  // Orient photo toward the outside of the sphere
  const orientation = useMemo(() => {
    const normal = position.clone().normalize();

    return new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal
    );
  }, [position]);

  return (
    <group
      ref={groupRef}
      position={position}
      quaternion={orientation}
    >
      {/* Front Photo */}
      <mesh position={[0, 0, depth]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={frontTexture}
          side={THREE.FrontSide}
          toneMapped={false}
        />
      </mesh>

      {/* Back Photo */}
      <mesh
        position={[0, 0, -depth]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          map={backTexture}
          side={THREE.FrontSide}
          toneMapped={false}
        />
      </mesh>

      {/* Top Border */}
      <mesh
        position={[0, height / 2 + border / 2, 0]}
        material={goldMaterial}
      >
        <boxGeometry
          args={[
            width + border * 2,
            border,
            depth * 2,
          ]}
        />
      </mesh>

      {/* Bottom Border */}
      <mesh
        position={[0, -height / 2 - border / 2, 0]}
        material={goldMaterial}
      >
        <boxGeometry
          args={[
            width + border * 2,
            border,
            depth * 2,
          ]}
        />
      </mesh>

      {/* Left Border */}
      <mesh
        position={[-width / 2 - border / 2, 0, 0]}
        material={goldMaterial}
      >
        <boxGeometry
          args={[border, height, depth * 2]}
        />
      </mesh>

      {/* Right Border */}
      <mesh
        position={[width / 2 + border / 2, 0, 0]}
        material={goldMaterial}
      >
        <boxGeometry
          args={[border, height, depth * 2]}
        />
      </mesh>
    </group>
  );
}
