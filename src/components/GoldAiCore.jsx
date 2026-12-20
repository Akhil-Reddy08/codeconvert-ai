import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Generates an offline procedural studio reflection map using PMREMGenerator
 * so metallic gold catches crisp Apple-like specular highlights with zero HDRI fetch.
 */
function StudioReflections({ lightMode }) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(lightMode ? '#f2efe6' : '#0b0a07');

    // Warm overhead softbox
    const topBox = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: lightMode ? '#fff8df' : '#ffe8a3', side: THREE.DoubleSide })
    );
    topBox.position.set(0, 8, 2);
    topBox.rotation.x = Math.PI / 2;
    envScene.add(topBox);

    // Side champagne rim strip
    const sideStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(3, 12),
      new THREE.MeshBasicMaterial({ color: '#f5d77a', side: THREE.DoubleSide })
    );
    sideStrip.position.set(8, 1, 3);
    sideStrip.lookAt(0, 0, 0);
    envScene.add(sideStrip);

    // Opposite subtle cool-white studio fill
    const fillStrip = new THREE.Mesh(
      new THREE.PlaneGeometry(4, 10),
      new THREE.MeshBasicMaterial({ color: lightMode ? '#ffffff' : '#d6d2c8', side: THREE.DoubleSide })
    );
    fillStrip.position.set(-8, -1, 4);
    fillStrip.lookAt(0, 0, 0);
    envScene.add(fillStrip);

    // Deep burnished gold floor bounce
    const bounce = new THREE.Mesh(
      new THREE.PlaneGeometry(16, 16),
      new THREE.MeshBasicMaterial({ color: '#9c720d', side: THREE.DoubleSide })
    );
    bounce.position.set(0, -7, 0);
    bounce.rotation.x = -Math.PI / 2;
    envScene.add(bounce);

    const renderTarget = pmrem.fromScene(envScene, 0.04);
    scene.environment = renderTarget.texture;

    return () => {
      scene.environment = null;
      renderTarget.dispose();
      pmrem.dispose();
      envScene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    };
  }, [gl, scene, lightMode]);

  return null;
}

function GoldParticles({ count = 110 }) {
  const pointsRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      // Deterministic-feeling spherical shell distribution
      const radius = 2.0 + Math.random() * 2.15;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.85;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: '#f5d77a',
      size: 0.042,
      transparent: true,
      opacity: 0.65,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y += delta * 0.045;
    pointsRef.current.rotation.x += delta * 0.015;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

function SculptedCore({ pointerRef, lightMode }) {
  const groupRef = useRef(null);
  const innerRef = useRef(null);
  const cageRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);

  const goldMatProps = useMemo(
    () => ({
      color: lightMode ? '#c89b22' : '#d4af37',
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: lightMode ? 1.15 : 1.55,
    }),
    [lightMode]
  );

  const brightGoldMatProps = useMemo(
    () => ({
      color: '#f5d77a',
      metalness: 0.98,
      roughness: 0.12,
      emissive: '#5a3e03',
      emissiveIntensity: 0.25,
      envMapIntensity: 1.7,
    }),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    if (groupRef.current) {
      // Smooth floating drift + gentle pointer parallax
      const targetRotY = pointerRef.current.x * 0.35;
      const targetRotX = pointerRef.current.y * 0.22;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, dt * 2.4);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, dt * 2.4);
      groupRef.current.position.y = Math.sin(t * 0.85) * 0.11;
    }

    if (innerRef.current) {
      innerRef.current.rotation.y += dt * 0.28;
      innerRef.current.rotation.x += dt * 0.14;
      const pulse = 1 + Math.sin(t * 1.4) * 0.025;
      innerRef.current.scale.setScalar(pulse);
    }

    if (cageRef.current) {
      cageRef.current.rotation.y -= dt * 0.16;
      cageRef.current.rotation.z += dt * 0.09;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.22;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.x -= dt * 0.18;
      ring2Ref.current.rotation.z += dt * 0.08;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y += dt * 0.14;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Solid faceted metallic gold core */}
      <mesh ref={innerRef}>
        <icosahedronGeometry args={[0.88, 0]} />
        <meshStandardMaterial {...brightGoldMatProps} flatShading />
      </mesh>

      {/* Precision wireframe icosahedral cage */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[1.28, 1]} />
        <meshStandardMaterial
          color="#d4af37"
          wireframe
          metalness={0.92}
          roughness={0.22}
          transparent
          opacity={0.44}
        />
      </mesh>

      {/* Subtle warm obsidian-gold energy halo sphere */}
      <mesh>
        <sphereGeometry args={[0.96, 32, 32]} />
        <meshStandardMaterial
          color="#d4af37"
          transparent
          opacity={0.08}
          roughness={0.2}
          metalness={0.8}
          depthWrite={false}
        />
      </mesh>

      {/* Orbital Gimbal Ring 1 */}
      <group ref={ring1Ref} rotation={[Math.PI * 0.36, 0.2, 0]}>
        <mesh>
          <torusGeometry args={[1.66, 0.026, 20, 110]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>
        <mesh position={[1.66, 0, 0]}>
          <sphereGeometry args={[0.068, 20, 20]} />
          <meshStandardMaterial color="#fff1be" emissive="#d4af37" emissiveIntensity={1.2} roughness={0.15} metalness={0.6} />
        </mesh>
      </group>

      {/* Orbital Gimbal Ring 2 */}
      <group ref={ring2Ref} rotation={[-Math.PI * 0.28, Math.PI * 0.32, 0.3]}>
        <mesh>
          <torusGeometry args={[1.94, 0.018, 16, 110]} />
          <meshStandardMaterial {...goldMatProps} />
        </mesh>
        <mesh position={[-1.94, 0, 0]}>
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial color="#f5d77a" emissive="#b8860b" emissiveIntensity={0.9} metalness={0.95} roughness={0.12} />
        </mesh>
      </group>

      {/* Orbital Gimbal Ring 3 (equatorial slim accent) */}
      <group ref={ring3Ref} rotation={[Math.PI * 0.5, 0, 0]}>
        <mesh>
          <torusGeometry args={[2.18, 0.009, 12, 120]} />
          <meshStandardMaterial color="#b8860b" metalness={0.9} roughness={0.26} transparent opacity={0.72} />
        </mesh>
      </group>
    </group>
  );
}

export default function GoldAiCore({ lightMode = false }) {
  const pointerRef = useRef({ x: 0, y: 0 });

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerRef.current.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
  };

  const handlePointerLeave = () => {
    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  };

  return (
    <div
      style={{ width: '100%', height: '100%', position: 'relative' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D metallic gold AI core"
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.2, 5.4], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.1;
        }}
      >
        <StudioReflections lightMode={lightMode} />
        <ambientLight intensity={lightMode ? 0.55 : 0.3} />
        <directionalLight position={[5, 6, 5]} intensity={2.2} color="#fff2c8" />
        <pointLight position={[-4, -2, 3]} intensity={1.4} color="#d4af37" distance={14} decay={2} />
        <pointLight position={[3, -3, -3]} intensity={1.0} color="#b8860b" distance={12} decay={2} />
        <SculptedCore pointerRef={pointerRef} lightMode={lightMode} />
        <GoldParticles count={100} />
      </Canvas>
    </div>
  );
}
