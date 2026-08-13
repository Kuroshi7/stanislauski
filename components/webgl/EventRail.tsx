"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { STATIONS } from "@/content/journey";
import { DETOUR_T, GATE_T, pipelineSignal } from "@/lib/pipeline-demo";
import { cameraZ } from "./journey";

/**
 * O trilho da demo de pipeline: a versão AUTORAL dos traços do corredor.
 *
 * Os 900 pulsos do Corridor são textura — anônimos, cíclicos, sem significado.
 * Este trilho dá nome a um deles: quando o visitante injeta um evento na
 * estação de pipelines, um pulso protagonista nasce aqui e atravessa quatro
 * portões (recebido → fila → dedup → processado), com um ramal lateral de
 * dead-letter para os voos que falham.
 *
 * Quem conta a posição do pulso é `pipelineSignal`, mutado pela máquina de
 * estados em `lib/pipeline-demo.ts`. Este componente só LÊ o sinal a cada
 * frame — mesma divisão de papéis do resto da cena com `viewport-signal`.
 *
 * A geometria é derivada de `cameraZ`, a mesma função que move a câmera: o
 * trilho começa logo à frente do ponto onde ela para na estação de pipelines
 * e mergulha corredor adentro. Se o espaçamento (`GAP`) mudar, o trilho
 * continua no lugar certo.
 */

const ACID = new THREE.Color("#a4c639").convertSRGBToLinear();
const ACID_HI = new THREE.Color("#cfe86b").convertSRGBToLinear();
const AMBER = new THREE.Color("#d98b3d").convertSRGBToLinear();

/** Deslocamento lateral do ramal da dead-letter, em unidades de mundo. */
const SIDING = 2.0;

const railVertex = /* glsl */ `
  varying float vDepth;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

/** O mesmo desvanecimento dos traços do Corridor, um degrau mais presente:
 *  o trilho é autoral e precisa se destacar do fundo — mas pouco, senão vira
 *  um risco brilhante atravessando as outras estações. */
const railFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uNear;
  uniform float uFar;

  varying float vDepth;

  void main() {
    float far = 1.0 - smoothstep(uNear, uFar, vDepth);
    float near = smoothstep(0.5, 6.0, vDepth);

    float alpha = far * near * 0.45;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(uColor, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const pulseVertex = /* glsl */ `
  uniform float uSize;

  varying float vFade;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float depth = -mvPosition.z;
    gl_Position = projectionMatrix * mvPosition;

    gl_PointSize = uSize * (16.0 / max(depth, 0.001));

    // Perto demais o ponto vira um borrão gigante na lente; longe demais é o
    // desvanecimento normal do corredor.
    vFade = (1.0 - smoothstep(45.0, 105.0, depth)) * smoothstep(0.4, 5.0, depth);
  }
`;

const pulseFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGlow;

  varying float vFade;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.04, d) * vFade * uGlow;
    if (alpha < 0.004) discard;

    gl_FragColor = vec4(uColor, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Caminho com dobras em ângulo reto — a assinatura de pista de PCB. */
function buildPath(camZ: number) {
  const point = (x: number, y: number, dz: number) => new THREE.Vector3(x, y, camZ - dz);

  return [
    point(5.2, -2.2, 4),
    point(5.2, -2.2, 13),
    point(3.6, -2.2, 13),
    point(3.6, -2.2, 22),
    point(3.6, -0.9, 22),
    point(3.6, -0.9, 33),
    point(2.7, -0.9, 33),
    point(2.7, -0.9, 44),
  ];
}

/** Interpolação por comprimento de arco: `t` avança em ritmo constante pelo
 *  caminho inteiro, sem acelerar nos trechos curtos das dobras. */
function makePointAt(points: THREE.Vector3[]) {
  const lengths: number[] = [0];
  for (let i = 1; i < points.length; i += 1) {
    lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]));
  }
  const total = lengths[lengths.length - 1];

  return (t: number, out: THREE.Vector3) => {
    const target = Math.min(Math.max(t, 0), 1) * total;
    for (let i = 1; i < lengths.length; i += 1) {
      if (target <= lengths[i]) {
        const p = (target - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
        return out.lerpVectors(points[i - 1], points[i], p);
      }
    }
    return out.copy(points[points.length - 1]);
  };
}

export default function EventRail() {
  const stationIndex = useMemo(
    () =>
      STATIONS.findIndex(
        (station) => station.kind === "service" && station.serviceId === "pipelines",
      ),
    [],
  );

  if (stationIndex < 0) return null;

  return <Rail stationIndex={stationIndex} />;
}

function Rail({ stationIndex }: { stationIndex: number }) {
  const pulseRef = useRef<THREE.Points>(null);
  const gateMaterials = useRef<THREE.MeshBasicMaterial[]>([]);
  const gateGroups = useRef<(THREE.Group | null)[]>([]);
  const deadMaterial = useRef<THREE.MeshBasicMaterial>(null);

  const built = useMemo(() => {
    // A câmera para em `index + 0.5`; o trilho começa logo à frente disso.
    const camZ = cameraZ(stationIndex + 0.5);
    const path = buildPath(camZ);
    const pointAt = makePointAt(path);

    const scratch = new THREE.Vector3();

    // --- linha do trilho + ramal da dead-letter ---
    const segments: number[] = [];
    for (let i = 1; i < path.length; i += 1) {
      segments.push(
        path[i - 1].x, path[i - 1].y, path[i - 1].z,
        path[i].x, path[i].y, path[i].z,
      );
    }

    pointAt(DETOUR_T, scratch);
    const detourStart = scratch.clone();
    const deadNodePos = detourStart.clone().add(new THREE.Vector3(SIDING, 0, 0));
    segments.push(
      detourStart.x, detourStart.y, detourStart.z,
      deadNodePos.x, deadNodePos.y, deadNodePos.z,
    );

    const railGeometry = new THREE.BufferGeometry();
    railGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(segments), 3),
    );
    const railMaterial = new THREE.ShaderMaterial({
      vertexShader: railVertex,
      fragmentShader: railFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: ACID.clone() },
        uNear: { value: 45 },
        uFar: { value: 105 },
      },
    });

    // --- vias nas dobras, como no resto do corredor ---
    const viaPoints: number[] = [];
    for (let i = 1; i < path.length - 1; i += 1) {
      viaPoints.push(path[i].x, path[i].y, path[i].z);
    }
    const viaGeometry = new THREE.BufferGeometry();
    viaGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(viaPoints), 3),
    );
    const viaMaterial = new THREE.PointsMaterial({
      color: "#a4c639",
      size: 0.09,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // --- posições dos portões ---
    const gatePositions = GATE_T.map((t) => pointAt(t, new THREE.Vector3()).clone());

    // --- pulso protagonista ---
    const pulseGeometry = new THREE.BufferGeometry();
    pulseGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(3), 3),
    );
    const pulseMaterial = new THREE.ShaderMaterial({
      vertexShader: pulseVertex,
      fragmentShader: pulseFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: ACID_HI.clone() },
        // Maior que os pulsos ambiente (uSize 3.4): o protagonista precisa ser
        // reconhecível no meio dos 900 figurantes.
        uSize: { value: 14 },
        uGlow: { value: 0 },
      },
    });

    const railMesh = new THREE.LineSegments(railGeometry, railMaterial);
    railMesh.frustumCulled = false;
    const viaMesh = new THREE.Points(viaGeometry, viaMaterial);
    viaMesh.frustumCulled = false;

    return {
      railMesh,
      viaMesh,
      railGeometry,
      railMaterial,
      viaGeometry,
      viaMaterial,
      pulseGeometry,
      pulseMaterial,
      gatePositions,
      deadNodePos,
      pointAt,
    };
  }, [stationIndex]);

  useEffect(
    () => () => {
      built.railGeometry.dispose();
      built.railMaterial.dispose();
      built.viaGeometry.dispose();
      built.viaMaterial.dispose();
      built.pulseGeometry.dispose();
      built.pulseMaterial.dispose();
    },
    [built],
  );

  const scratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const signal = pipelineSignal;

    // Pulso: posição no trilho + desvio lateral para o ramal.
    if (pulseRef.current) {
      built.pointAt(signal.t, scratch);
      scratch.x += signal.detour * SIDING;

      const attribute = pulseRef.current.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      attribute.setXYZ(0, scratch.x, scratch.y, scratch.z);
      attribute.needsUpdate = true;

      const uniforms = built.pulseMaterial.uniforms;
      uniforms.uGlow.value = signal.active;
      (uniforms.uColor.value as THREE.Color).lerpColors(ACID_HI, AMBER, signal.heat);
    }

    // Portões: acendem no flash e dão um respiro de escala.
    for (let i = 0; i < gateMaterials.current.length; i += 1) {
      const material = gateMaterials.current[i];
      const group = gateGroups.current[i];
      if (!material || !group) continue;

      const flash = signal.gates[i] ?? 0;
      material.opacity = 0.2 + flash * 0.75;

      // O último portão é onde a falha acontece: seu flash herda o calor do
      // pulso, senão a falha pisca verde e parece sucesso.
      if (i === GATE_T.length - 1) {
        material.color.lerpColors(ACID, AMBER, signal.heat);
      }

      const scale = 1 + flash * 0.3;
      group.scale.setScalar(scale);
    }

    if (deadMaterial.current) {
      deadMaterial.current.opacity = 0.16 + signal.deadNode * 0.7;
    }
  });

  return (
    <group>
      <primitive object={built.railMesh} />
      <primitive object={built.viaMesh} />

      <points ref={pulseRef} geometry={built.pulseGeometry} frustumCulled={false}>
        <primitive object={built.pulseMaterial} attach="material" />
      </points>

      {built.gatePositions.map((position, index) => (
        <group
          key={index}
          position={position}
          ref={(node) => {
            gateGroups.current[index] = node;
          }}
        >
          <mesh>
            <torusGeometry args={[0.5, 0.016, 3, 48]} />
            <meshBasicMaterial
              color="#a4c639"
              transparent
              opacity={0.2}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              ref={(material) => {
                if (material) gateMaterials.current[index] = material;
              }}
            />
          </mesh>
          {/* Aro interno fixo: dá leitura de "porta", não só de anel solto. */}
          <mesh>
            <torusGeometry args={[0.3, 0.01, 3, 40]} />
            <meshBasicMaterial
              color="#a4c639"
              transparent
              opacity={0.12}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}

      {/* Nó da dead-letter: um losango âmbar no fim do ramal. */}
      <mesh position={built.deadNodePos} rotation={[0, 0, Math.PI / 4]}>
        <planeGeometry args={[0.42, 0.42]} />
        <meshBasicMaterial
          color="#d98b3d"
          transparent
          opacity={0.16}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          ref={deadMaterial}
        />
      </mesh>
    </group>
  );
}
