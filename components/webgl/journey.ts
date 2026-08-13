/**
 * Geometria da travessia, compartilhada entre a cena e o layout.
 *
 * Uma estação = uma unidade de `viewportSignal.journey`. A câmera anda `GAP`
 * unidades de mundo por estação, e o marcador de cada estação fica `LEAD`
 * unidades à frente da posição em que a câmera para quando chega — é o que dá
 * a sensação de "chegar em um ponto" em vez de atravessá-lo sem parar.
 *
 * `journey = 0` é o hero: a câmera ainda não partiu e o logotipo está à frente.
 */

export const GAP = 26;
export const LEAD = 9;
export const CAMERA_START_Z = 7;

/** Z da câmera para uma posição contínua da travessia. */
export function cameraZ(journey: number) {
  return CAMERA_START_Z - journey * GAP;
}

/** Z do marcador da estação `index` (0-based); ela é o centro da janela dela. */
export function stationZ(index: number) {
  return cameraZ(index + 0.5) - LEAD;
}

/** Profundidade total do corredor, com folga além da última estação. */
export function corridorDepth(stations: number) {
  return Math.abs(stationZ(Math.max(stations - 1, 0))) + GAP * 2;
}
