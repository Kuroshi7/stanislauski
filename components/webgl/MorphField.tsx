"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * CAMPO METAMÓRFICO — a cena inteira do site, em um único sistema de partículas.
 *
 * Em vez de quatro cenas separadas que se substituem, as quatro formações são
 * fases de um mesmo campo: o scroll da página move `uPhase` de 0 a 4 e cada
 * partícula interpola entre a posição que teria em uma formação e na seguinte.
 *
 *   0  NÓ TÓRICO   — abertura: órbitas em torno do centro
 *   1  CASCA       — serviços: a rede de sistemas conectados
 *   2  CONDUÍTE    — trabalhos: o fluxo atravessando a câmera
 *   3  HORIZONTE   — processo: malha de telemetria correndo ao longe
 *   4  NÚCLEO      — contato: tudo converge de volta para um ponto
 *
 * As cinco posições são resolvidas no vertex shader a partir de quatro números
 * por partícula. Nenhum buffer é reescrito ao trocar de fase — o custo de
 * metamorfose é literalmente um `mix()`.
 */

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPhase;

  attribute vec4 aParams; // x: a  y: b  z: speed  w: size

  varying float vGlow;
  varying float vEnergy;

  const float TAU = 6.28318530718;

  mat3 rotY(float a) {
    float c = cos(a), s = sin(a);
    return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c);
  }

  mat3 rotX(float a) {
    float c = cos(a), s = sin(a);
    return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c);
  }

  vec3 sphereDirection(float a, float b) {
    float theta = a * TAU;
    // acos de b remapeado dá distribuição uniforme na esfera; usar b direto
    // como latitude amontoaria tudo nos polos.
    float phi = acos(clamp(2.0 * b - 1.0, -1.0, 1.0));
    return vec3(sin(phi) * cos(theta), cos(phi), sin(phi) * sin(theta));
  }

  // 0 — órbitas em nó tórico
  vec3 formOrbit(float a, float b, float speed, float time) {
    float t = fract(a + time * speed);
    float ang = t * TAU;
    float p = 2.0 + floor(b * 3.0);
    // Faixa larga de raio: concentrar tudo entre 2.0 e 2.8 empilha as órbitas
    // num anel só e o miolo vira uma mancha sólida atrás do logotipo.
    float radius = 2.1 + fract(b * 7.31) * 1.9;

    vec3 pos;
    pos.x = cos(ang * p) * (radius + 0.85 * cos(ang * 3.0));
    pos.y = sin(ang * p) * (radius + 0.85 * cos(ang * 3.0));
    pos.z = 0.85 * sin(ang * 3.0);

    return rotY(b * TAU) * rotX(fract(b * 3.717) * 3.14159) * pos;
  }

  // 1 — casca esférica: a rede
  vec3 formShell(float a, float b, float time) {
    float breathe = 2.5 + 0.22 * sin(time * 0.65 + a * 24.0);
    return sphereDirection(a + time * 0.012, b) * breathe;
  }

  // 2 — conduíte: o fluxo atravessa a câmera e reentra pelo fundo
  vec3 formConduit(float a, float b, float speed, float time) {
    float radius = 0.8 + sqrt(b) * 3.2;
    float z = mod(b * 46.0 + a * 11.0 + time * (5.0 + speed * 60.0), 46.0) - 39.0;
    float twist = a * TAU + z * 0.05;
    return vec3(cos(twist) * radius, sin(twist) * radius, z);
  }

  // 3 — horizonte: malha ondulando ao longe
  vec3 formHorizon(float a, float b, float time) {
    float x = (a - 0.5) * 46.0;
    float z = (b - 0.5) * 40.0 - 8.0;
    float y = -3.1
      + sin(x * 0.27 + time * 0.55) * 0.85
      + sin(z * 0.21 - time * 0.43) * 0.95
      + sin((x + z) * 0.15 + time * 0.31) * 0.55;
    return vec3(x, y, z);
  }

  // 4 — núcleo: convergência
  vec3 formCore(float a, float b, float time) {
    float radius = 0.65 + fract(a * 13.77) * 0.55 + 0.2 * sin(time * 1.1 + b * 30.0);
    return sphereDirection(a + time * 0.05, b) * radius;
  }

  vec3 formByIndex(float index, float a, float b, float speed, float time) {
    if (index < 0.5) return formOrbit(a, b, speed, time);
    if (index < 1.5) return formShell(a, b, time);
    if (index < 2.5) return formConduit(a, b, speed, time);
    if (index < 3.5) return formHorizon(a, b, time);
    return formCore(a, b, time);
  }

  void main() {
    float a = aParams.x;
    float b = aParams.y;
    float speed = aParams.z;
    float psize = aParams.w;

    float index = floor(uPhase);
    float raw = fract(uPhase);

    // Amaciar a fração evita que a metamorfose "engate" ao cruzar um inteiro.
    float blend = smoothstep(0.0, 1.0, raw);

    vec3 from = formByIndex(index, a, b, speed, uTime);
    vec3 to = formByIndex(index + 1.0, a, b, speed, uTime);
    vec3 pos = mix(from, to, blend);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = -mvPosition.z;
    gl_PointSize = uSize * psize * (14.0 / max(depth, 0.001));

    float velocity = smoothstep(0.010, 0.055, speed);
    float near = 1.0 - smoothstep(5.0, 18.0, depth);
    vGlow = velocity * near;

    // Pico no meio da transição: o campo acende enquanto se reorganiza.
    vEnergy = 1.0 - abs(raw * 2.0 - 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColorCool;
  uniform vec3 uColorHot;

  varying float vGlow;
  varying float vEnergy;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    float alpha = smoothstep(0.5, 0.05, d);
    float heat = clamp(pow(vGlow, 2.5) * 0.8 + vEnergy * 0.4, 0.0, 1.0);
    vec3 color = mix(uColorCool, uColorHot, heat);

    // O 0.30 no fim é exposição, não capricho: com blending aditivo, dezenas de
    // milhares de pontos somam luz sobre o mesmo pixel e saturam a tela inteira
    // de verde. O preto profundo é parte da identidade — é ele que precisa
    // sobrar, com a partícula lendo como brasa e não como néon.
    gl_FragColor = vec4(color, alpha * (0.10 + 0.90 * vGlow) * (0.62 + vEnergy * 0.38) * 0.30);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const PHASE_COUNT = 5;

type Props = {
  count: number;
  /**
   * Fase amortecida, calculada uma vez por frame pelo `PhaseDriver` da cena.
   * Câmera e campo precisam ler exatamente o mesmo número: se cada um
   * amortecesse por conta própria, a câmera chegaria à formação antes (ou
   * depois) das partículas e o enquadramento sairia errado no meio da troca.
   */
  phaseRef: { current: number };
};

export default function MorphField({ count, phaseRef }: Props) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const points = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const params = new Float32Array(count * 4);

    for (let i = 0; i < count; i += 1) {
      params[i * 4 + 0] = Math.random();
      params[i * 4 + 1] = Math.random();
      params[i * 4 + 2] = 0.008 + Math.random() * 0.05;
      // Produto de dois aleatórios: muitos pontos pequenos, poucos grandes.
      // Uniforme deixa o campo com aparência de ruído chapado.
      params[i * 4 + 3] = 0.45 + Math.random() * Math.random() * 1.7;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("aParams", new THREE.BufferAttribute(params, 4));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 48);

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 3.0 },
        uPhase: { value: 0 },
        uColorCool: { value: new THREE.Color("#2c3d10").convertSRGBToLinear() },
        uColorHot: { value: new THREE.Color("#aecd47").convertSRGBToLinear() },
      },
    });
    materialRef.current = material;

    const mesh = new THREE.Points(geometry, material);
    mesh.frustumCulled = false;
    return mesh;
  }, [count]);

  useEffect(
    () => () => {
      points.geometry.dispose();
      (points.material as THREE.Material).dispose();
    },
    [points],
  );

  useFrame((_, delta) => {
    const material = materialRef.current;
    if (!material) return;

    const step = Math.min(delta, 0.05);
    material.uniforms.uTime.value += step;

    // `PHASE_COUNT - 1.001` e não `- 1`: em uPhase exatamente 4, floor() dá 4 e
    // formByIndex(5) sai da tabela. O epsilon mantém a última mistura válida.
    material.uniforms.uPhase.value = Math.min(phaseRef.current, PHASE_COUNT - 1.001);
  });

  return <primitive object={points} />;
}
