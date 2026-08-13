"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { viewportSignal } from "@/lib/viewport-signal";
import { CAMERA_START_Z, cameraZ } from "./journey";

/**
 * O logotipo dentro da cena, não por cima dela.
 *
 * Ele não é uma imagem sobreposta em HTML: é um plano texturizado no mesmo
 * espaço 3D das partículas, com um shader que o corrói por limiar de ruído
 * conforme a página desce. A leitura pretendida é a marca se desfazendo no
 * campo de dados — o traço de placa de circuito do logotipo vira o próprio
 * fluxo. É o ponto onde a identidade e a engenharia se encontram.
 */

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uDissolve;
  uniform float uTime;
  uniform vec3 uBurn;

  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float valueNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  void main() {
    vec4 texel = texture2D(uMap, vUv);

    // Duas oitavas: a grossa define as ilhas que somem primeiro, a fina serrilha
    // a borda. Só a fina daria um esfarelado uniforme, sem desenho.
    float n = valueNoise(vUv * 6.0) * 0.62 + valueNoise(vUv * 24.0) * 0.38;

    // A erosão começa pela base do logotipo: some de baixo para cima.
    n = n * 0.82 + (1.0 - vUv.y) * 0.18;

    float threshold = uDissolve * 1.08;
    float mask = smoothstep(threshold, threshold + 0.10, n);

    float alpha = texel.a * mask;
    if (alpha < 0.01) discard;

    // Borda incandescente onde está corroendo agora.
    float burn = (1.0 - smoothstep(threshold, threshold + 0.22, n)) * step(0.004, uDissolve);
    vec3 color = mix(texel.rgb, uBurn, burn * 0.85);

    // Leve pulsação para a marca não parecer um decalque parado.
    color *= 1.0 + 0.06 * sin(uTime * 1.6);

    gl_FragColor = vec4(color, alpha);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Proporção real do arquivo (1575 × 999). */
const LOGO_ASPECT = 1575 / 999;
const LOGO_WIDTH = 5.0;

/** Sobe a marca para não disputar espaço com a oferta no rodapé do hero. */
const LOGO_Y = 0.42;

/**
 * Véu que apaga o campo atrás da marca.
 *
 * Não usa profundidade: as partículas são aditivas e já somaram luz no buffer
 * quando este disco desenha. Disputar z-buffer com elas produziria um recorte
 * circular duro no campo. Em vez disso, o véu desenha DEPOIS (renderOrder 1),
 * com mistura normal e queda radial suave — ele subtrai brilho onde o logotipo
 * precisa de contraste e desaparece na borda, sem deixar contorno.
 */
const veilFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float falloff = 1.0 - smoothstep(0.15, 1.0, d);

    // Preto puro, e a opacidade faz todo o trabalho. Qualquer valor de cor
    // diferente de zero aqui é escrito em espaço linear dentro do composer e
    // depois convertido para sRGB no passe final — um 0.024 inofensivo vira
    // ~0.19 na tela, ou seja, um retângulo cinza atrás da marca.
    gl_FragColor = vec4(0.0, 0.0, 0.0, falloff * uOpacity);

    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

const veilVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Distância entre a câmera parada no hero e o plano da marca. */
const LOGO_DEPTH = CAMERA_START_Z - 1.5;

export default function LogoPlane({ stations }: { stations: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const veil = useRef<THREE.Mesh>(null);
  const fit = useRef<THREE.Group>(null);
  const anchor = useRef<THREE.Group>(null);
  const dissolveRef = useRef(0);

  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);

  /**
   * A marca vive em unidades de mundo; a viewport, em pixels. Em retrato o
   * campo de visão horizontal é estreito e um plano de 5 unidades sai pelas
   * laterais — no celular aparecia só o miolo do logotipo. Aqui calculamos a
   * largura visível na profundidade da marca e encolhemos até caber.
   */
  const fitScale = useMemo(() => {
    const perspective = camera as THREE.PerspectiveCamera;
    const fov = (perspective.fov ?? 42) * (Math.PI / 180);
    const visibleHeight = 2 * Math.tan(fov / 2) * LOGO_DEPTH;
    const visibleWidth = visibleHeight * (size.width / size.height);

    // 0.88 deixa respiro nas bordas: marca encostando no limite da tela lê
    // como corte, não como enquadramento.
    return Math.min(1, (visibleWidth * 0.88) / LOGO_WIDTH);
  }, [camera, size.width, size.height]);

  useEffect(() => {
    fit.current?.scale.setScalar(fitScale);
  }, [fitScale]);

  const texture = useLoader(THREE.TextureLoader, "/stanislauski.png");

  const veilMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: veilVertex,
        fragmentShader: veilFragment,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: { uOpacity: { value: 0.85 } },
      }),
    [],
  );

  const material = useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    // O logotipo não se repete; sem o clamp, a borda do plano puxa o pixel do
    // outro lado e aparece uma linha verde no contorno.
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;

    return new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      // A marca desenha por último e por cima de tudo: ela é o assunto do hero,
      // não um objeto disputando profundidade com o campo.
      depthTest: false,
      uniforms: {
        uMap: { value: texture },
        uDissolve: { value: 0 },
        uTime: { value: 0 },
        uBurn: { value: new THREE.Color("#eaffa0").convertSRGBToLinear() },
      },
    });
  }, [texture]);

  useEffect(
    () => () => {
      material.dispose();
      veilMaterial.dispose();
    },
    [material, veilMaterial],
  );

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05);
    material.uniforms.uTime.value += step;

    /*
     * A marca volta na chegada da última estação: a mesma linha do tempo da
     * saída do hero, tocada ao contrário. `arrival` cresce enquanto a câmera
     * pousa no contato e o `progress` compartilhado abaixo desce de 1 para 0 —
     * erosão, recuo e escala refazem exatamente o caminho da abertura. A troca
     * de âncora acontece com a marca 100% corroída, então não há salto visível.
     */
    // Termina no centro da janela de leitura da última estação: a marca já
    // está inteira enquanto o convite de contato ainda ocupa a tela — o resto
    // da rolagem é só a câmera fechando até o enquadramento do hero.
    const arrival = THREE.MathUtils.smoothstep(
      viewportSignal.journey,
      stations - 1,
      stations - 0.5,
    );
    const returning = arrival > 0;
    const progress = returning ? 1 - arrival : viewportSignal.heroProgress;

    // A marca se desfaz durante o hero, antes de a câmera partir. O segundo
    // termo é rede de segurança: assim que a travessia começa, a câmera desce o
    // corredor e atravessaria um plano parado em z=1.5, que encheria a tela.
    const target = returning
      ? THREE.MathUtils.smoothstep(progress, 0.04, 0.7)
      : Math.max(
          THREE.MathUtils.smoothstep(viewportSignal.heroProgress, 0.04, 0.7),
          THREE.MathUtils.smoothstep(viewportSignal.journey, 0.0, 0.5),
        );
    dissolveRef.current += (target - dissolveRef.current) * Math.min(1, step * 5);
    material.uniforms.uDissolve.value = dissolveRef.current;

    if (anchor.current) {
      // No fim, a âncora repõe a marca à mesma distância de câmera do hero
      // (CAMERA_START_Z − 1.5), medida a partir de onde a câmera para.
      anchor.current.position.z = returning
        ? cameraZ(stations) - LOGO_DEPTH - 1.5
        : 0;
    }

    if (mesh.current) {
      mesh.current.position.z = 1.5 - progress * 1.2;
      mesh.current.position.y = LOGO_Y + progress * 0.5;
      // A escala de recuo multiplica a de ajuste à tela, que vive no grupo pai.
      mesh.current.scale.setScalar(1 + progress * 0.18);
      // Paralaxe leve: a marca acompanha o ponteiro menos que a câmera, o que
      // a "cola" um pouco atrás do vidro.
      mesh.current.rotation.y = viewportSignal.pointerX * 0.05;
      mesh.current.rotation.x = viewportSignal.pointerY * 0.03;
      mesh.current.visible = dissolveRef.current < 0.995;
    }

    if (veil.current) {
      // O véu some junto com a marca: mantê-lo depois deixaria um buraco
      // escuro no meio do campo, sem nada para justificar.
      const presence = 1 - dissolveRef.current;
      veilMaterial.uniforms.uOpacity.value = presence * 0.85;
      veil.current.visible = presence > 0.01;
    }
  });

  return (
    <group ref={fit}>
      <group ref={anchor}>
        <mesh ref={veil} position={[0, LOGO_Y, 1.4]} renderOrder={1}>
          <planeGeometry args={[9, 6]} />
          <primitive object={veilMaterial} attach="material" />
        </mesh>

        <mesh ref={mesh} position={[0, LOGO_Y, 1.5]} renderOrder={2}>
          <planeGeometry args={[LOGO_WIDTH, LOGO_WIDTH / LOGO_ASPECT]} />
          <primitive object={material} attach="material" />
        </mesh>
      </group>
    </group>
  );
}
