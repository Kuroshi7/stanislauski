"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { corridorDepth, stationZ } from "./journey";

/**
 * O corredor de placa de circuito por onde a travessia acontece.
 *
 * Três camadas, todas geradas uma vez na CPU e imóveis depois — quem se move é
 * a câmera. Isso importa: um corredor que "vem em direção" à câmera precisaria
 * de reposicionamento por frame e nunca casaria com um ponto fixo de chegada.
 * Aqui as estações têm um Z real, e chegar nelas é chegar mesmo.
 *
 *   1. TRAÇOS  — caminhos em ângulo reto descendo o eixo Z, como pistas de PCB.
 *   2. PULSOS  — pontos correndo por trechos retos dos traços.
 *   3. VIAS    — os pontos de solda em cada dobra.
 *
 * O desenho vem do próprio logotipo do Victor, que tem traços de circuito
 * dentro das letras: a marca se desfaz no hero e vira o corredor.
 */

/** PRNG com semente: o corredor precisa ser idêntico entre recargas, senão
 *  cada F5 dá um traçado diferente e vira ruído em vez de identidade. */
function mulberry32(seed: number) {
  return function random() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const traceVertex = /* glsl */ `
  varying float vDepth;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const traceFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uNear;
  uniform float uFar;

  varying float vDepth;

  void main() {
    // Some ao longe e também bem perto: sem o corte próximo, um traço que passa
    // rente à câmera vira um risco atravessando a tela inteira.
    float far = 1.0 - smoothstep(uNear, uFar, vDepth);
    float near = smoothstep(0.5, 6.0, vDepth);

    float alpha = far * near * 0.3;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(uColor, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const pulseVertex = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uNear;
  uniform float uFar;

  attribute vec3 aStart;
  attribute vec3 aEnd;
  attribute vec3 aParams; // x: deslocamento  y: velocidade  z: tamanho

  varying float vGlow;

  void main() {
    float t = fract(aParams.x + uTime * aParams.y);
    vec3 travelled = mix(aStart, aEnd, t);

    vec4 mvPosition = modelViewMatrix * vec4(travelled, 1.0);
    float depth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = uSize * aParams.z * (16.0 / max(depth, 0.001));

    float far = 1.0 - smoothstep(uNear, uFar, depth);
    float near = smoothstep(0.4, 5.0, depth);
    vGlow = far * near;
  }
`;

const pulseFragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vGlow;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.05, d) * vGlow;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(uColor, alpha * 0.9);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

type Props = {
  stations: number;
  dense: boolean;
};

export default function Corridor({ stations, dense }: Props) {
  const pulseMaterial = useRef<THREE.ShaderMaterial | null>(null);

  const { traces, pulses, vias } = useMemo(() => {
    const random = mulberry32(20260807);
    const depth = corridorDepth(stations);

    const traceCount = dense ? 72 : 34;
    const segments: number[] = [];
    const viaPoints: number[] = [];
    /** Trechos retos elegíveis a receber pulso. */
    const runs: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];

    for (let i = 0; i < traceCount; i += 1) {
      const angle = random() * Math.PI * 2;
      // O raio mínimo abre um vazio em torno do eixo. Além de evitar que um
      // traço atravesse a câmera, é o que mantém o miolo da tela limpo: em
      // perspectiva todos os traços convergem para o ponto de fuga, e é
      // exatamente lá que ficam o marcador da estação e o texto.
      const radius = 7.5 + random() * 14;

      let x = Math.cos(angle) * radius;
      let y = Math.sin(angle) * radius;
      let z = 12;

      while (z > -depth) {
        const run = 5 + random() * 16;
        const nextZ = z - run;

        segments.push(x, y, z, x, y, nextZ);
        runs.push({
          a: new THREE.Vector3(x, y, z),
          b: new THREE.Vector3(x, y, nextZ),
        });

        z = nextZ;

        // Dobra em ângulo reto — a assinatura visual de uma pista de circuito.
        const jog = (0.6 + random() * 2.6) * (random() < 0.5 ? -1 : 1);
        const nx = random() < 0.5 ? x + jog : x;
        const ny = nx === x ? y + jog : y;

        segments.push(x, y, z, nx, ny, z);
        viaPoints.push(nx, ny, z);

        x = nx;
        y = ny;
      }
    }

    // --- traços ---
    const traceGeometry = new THREE.BufferGeometry();
    traceGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(segments), 3),
    );
    const traceMesh = new THREE.LineSegments(
      traceGeometry,
      new THREE.ShaderMaterial({
        vertexShader: traceVertex,
        fragmentShader: traceFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color("#7f9c2e").convertSRGBToLinear() },
          uNear: { value: 45 },
          uFar: { value: 105 },
        },
      }),
    );
    traceMesh.frustumCulled = false;

    // --- vias ---
    const viaGeometry = new THREE.BufferGeometry();
    viaGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(viaPoints), 3),
    );
    const viaMesh = new THREE.Points(
      viaGeometry,
      new THREE.PointsMaterial({
        color: "#a4c639",
        size: 0.09,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    viaMesh.frustumCulled = false;

    // --- pulsos ---
    const pulseCount = Math.min(runs.length, dense ? 900 : 350);
    const starts = new Float32Array(pulseCount * 3);
    const ends = new Float32Array(pulseCount * 3);
    const params = new Float32Array(pulseCount * 3);
    const placeholder = new Float32Array(pulseCount * 3);

    for (let i = 0; i < pulseCount; i += 1) {
      const run = runs[Math.floor(random() * runs.length)];
      starts.set([run.a.x, run.a.y, run.a.z], i * 3);
      ends.set([run.b.x, run.b.y, run.b.z], i * 3);
      params.set([random(), 0.08 + random() * 0.3, 0.5 + random() * 1.4], i * 3);
    }

    const pulseGeometry = new THREE.BufferGeometry();
    pulseGeometry.setAttribute("position", new THREE.BufferAttribute(placeholder, 3));
    pulseGeometry.setAttribute("aStart", new THREE.BufferAttribute(starts, 3));
    pulseGeometry.setAttribute("aEnd", new THREE.BufferAttribute(ends, 3));
    pulseGeometry.setAttribute("aParams", new THREE.BufferAttribute(params, 3));
    pulseGeometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), depth);

    const material = new THREE.ShaderMaterial({
      vertexShader: pulseVertex,
      fragmentShader: pulseFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 3.4 },
        uNear: { value: 45 },
        uFar: { value: 105 },
        uColor: { value: new THREE.Color("#cfe86b").convertSRGBToLinear() },
      },
    });
    pulseMaterial.current = material;

    const pulseMesh = new THREE.Points(pulseGeometry, material);
    pulseMesh.frustumCulled = false;

    return { traces: traceMesh, pulses: pulseMesh, vias: viaMesh };
  }, [stations, dense]);

  useEffect(
    () => () => {
      [traces, pulses, vias].forEach((object) => {
        object.geometry.dispose();
        (object.material as THREE.Material).dispose();
      });
    },
    [traces, pulses, vias],
  );

  useFrame((_, delta) => {
    if (pulseMaterial.current) {
      pulseMaterial.current.uniforms.uTime.value += Math.min(delta, 0.05);
    }
  });

  return (
    <group>
      <primitive object={traces} />
      <primitive object={vias} />
      <primitive object={pulses} />

      {/* Marcadores: o alvo visível de cada chegada */}
      {Array.from({ length: stations }, (_, index) => (
        <StationMarker key={index} index={index} />
      ))}
    </group>
  );
}

/**
 * Marcador de estação: dois anéis concêntricos e quatro hastes, girando
 * devagar. É o "ponto" ao qual a travessia chega — sem ele, a parada em cada
 * estação não teria referência visual e a sensação seria de deriva.
 */
function StationMarker({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const z = stationZ(index);

  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += Math.min(delta, 0.05) * 0.12;
  });

  return (
    <group ref={group} position={[0, 0, z]}>
      <mesh>
        <torusGeometry args={[3.4, 0.012, 3, 128]} />
        <meshBasicMaterial
          color="#a4c639"
          transparent
          opacity={0.55}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[4.5, 0.006, 3, 128]} />
        <meshBasicMaterial
          color="#a4c639"
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((angle) => (
        <mesh
          key={angle}
          position={[Math.cos(angle) * 5.3, Math.sin(angle) * 5.3, 0]}
          rotation={[0, 0, angle]}
        >
          <planeGeometry args={[0.7, 0.014]} />
          <meshBasicMaterial
            color="#c5e515"
            transparent
            opacity={0.5}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}
