import { escribir, lamina, malla, NOCHE } from './draw.mjs';

const RX = 118;
const RY = 47;
const GRUESO = 9;

const punto = (r, grados) => {
  const a = (grados * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)].map((v) => Math.round(v * 10) / 10);
};
const vuelta = (cuantos, dibujar) => Array.from({ length: cuantos }, (_, i) => dibujar((i * 360) / cuantos, i)).join('');

/** Álabes curvos, como los de la turbina de la web. */
const ALABES = vuelta(14, (a) => {
  const [p, q, r, s] = [punto(30, a), punto(64, a + 6), punto(90, a + 26), punto(90, a + 38)];
  const [t, u] = [punto(62, a + 18), punto(30, a + 12)];
  return `M${p}Q${q} ${r}L${s}Q${t} ${u}Z`;
});

const ALTOS = [40, 62, 52, 74, 46, 82, 58, 70, 50, 86, 64, 44, 76, 56, 80, 48, 68, 60];
const BARRAS = vuelta(ALTOS.length, (a, i) => `M${punto(30, a)}L${punto(ALTOS[i], a)}`);

const NODOS = Array.from({ length: 7 }, (_, i) => punto(70, (i * 360) / 7));
const RED = NODOS.map((p, i) => `M0 0L${p}L${NODOS[(i + 1) % 7]}`).join('');

const [BARRIDO_A, BARRIDO_B] = [punto(88, -62), punto(88, -8)];

/** Las cuatro iniciativas del Motor Tecnológico, cada una vista desde arriba en un disco de radio 100. */
const CAPAS = [
  { nombre: 'Sistemas core', cara: '#014E9E', canto: '#013a76', plano: `<path d="${ALABES}" fill="#fff" fill-opacity=".92"/><circle r="22" fill="#fff"/><circle r="9" fill="#014E9E"/>` },
  { nombre: 'Data Driven', cara: '#0d1f42', canto: '#081530', plano: `<path d="${BARRAS}" stroke="#6E9CFF" stroke-width="8"/><circle r="20" stroke="#6E9CFF" stroke-width="2.5"/>` },
  { nombre: 'IA', cara: '#014E9E', canto: '#013a76', plano: `<path d="${RED}" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>${NODOS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff"/>`).join('')}<circle r="15" fill="#fff"/>` },
  { nombre: 'Vigilancia', cara: '#0d1f42', canto: '#081530', plano: `<path d="M0 0L${BARRIDO_A}A88 88 0 0 1 ${BARRIDO_B}Z" fill="#6E9CFF" fill-opacity=".45"/><g stroke="#6E9CFF" stroke-width="2"><circle r="30"/><circle r="59"/><circle r="88"/><path d="M-88 0H88M0 -88V88" stroke-opacity=".5"/></g><circle cx="38" cy="-34" r="7" fill="#fff"/><circle cx="-46" cy="-18" r="7" fill="#fff"/><circle cx="-14" cy="52" r="7" fill="#fff"/>` },
];

/** La turbina abierta en sus capas. (x, y) es el centro del disco de arriba. */
function turbina(x, y, salto) {
  const eje = `<path d="M${x} ${y - RY - 14}V${y + salto * 3 + RY + 24}" stroke="${NOCHE.azul}" stroke-opacity=".55" stroke-dasharray="12 5 2 5"/>`;
  const discos = [...CAPAS.entries()].reverse().map(([i, { nombre, cara, canto, plano }]) => {
    const cy = y + i * salto;
    const cuerpo = `<path d="M${x - RX} ${cy}V${cy + GRUESO}A${RX} ${RY} 0 0 0 ${x + RX} ${cy + GRUESO}V${cy}Z" fill="${canto}" stroke="${NOCHE.azul}" stroke-opacity=".5"/><ellipse cx="${x}" cy="${cy}" rx="${RX}" ry="${RY}" fill="${cara}" stroke="${NOCHE.azul}" stroke-opacity=".8"/>`;
    const nota = `<g class="n"><path d="M${x + RX + 6} ${cy}H${x + RX + 26}" stroke="${NOCHE.azul}" stroke-opacity=".7"/>${escribir(nombre, { x: x + RX + 33, y: cy + 4.5, size: 13, fill: NOCHE.sobre })}</g>`;
    return `<g class="c c${i}">${nota}${cuerpo}<g transform="matrix(${RX / 100} 0 0 ${RY / 100} ${x} ${cy})"><g class="g">${plano}</g></g></g>`;
  });
  return eje + discos.join('');
}

/** Arranca cerrada y se abre una sola vez, con un giro corto. */
const movimiento = (salto) => `@media (prefers-reduced-motion:no-preference){.c{animation:abre 1.2s cubic-bezier(.16,1,.3,1) .25s backwards}${CAPAS.map((_, i) => `.c${i}{--d:${(1.5 - i) * salto}px}`).join('')}@keyframes abre{from{transform:translateY(var(--d))}}.g{animation:gira 1.8s cubic-bezier(.16,1,.3,1) .25s backwards}@keyframes gira{from{transform:rotate(-110deg)}}.n{animation:ver .5s ease-out .8s backwards}@keyframes ver{from{opacity:0}}}`;

const CONTEO = [['En producción', '3'], ['En desarrollo', '3'], ['Iniciativas de IA', '3']];
const CASILLA = 112;

function rotulo(x, y) {
  const fin = x + CASILLA * CONTEO.length;
  return `<path d="M${x} ${y}H${fin}V${y + 56}H${x}Z${CONTEO.slice(1).map((_, i) => `M${x + CASILLA * (i + 1)} ${y}V${y + 56}`).join('')}" stroke="${NOCHE.azul}" stroke-opacity=".4"/>${CONTEO
    .map(([nombre, valor], i) => escribir(nombre, { x: x + CASILLA * i + 12, y: y + 21, size: 12, fill: NOCHE.suave }) + escribir(valor, { x: x + CASILLA * i + 12, y: y + 43, size: 16, voz: 'cifra', fill: NOCHE.sobre }))
    .join('')}`;
}

export const TITULO = 'HL Ingenieros, Innovación Digital & TI. Una turbina abierta en cuatro capas: sistemas core, data driven, IA y vigilancia tecnológica. Tres proyectos en producción, tres en desarrollo y tres iniciativas de IA.';

function portada({ width, height, nombre, bajada, conteo, motor, salto }) {
  const { x, y, size } = nombre;
  const linea = { x, size, voz: 'titular', fill: NOCHE.sobre };
  return lamina({
    width, height, title: TITULO, style: movimiento(salto),
    body: `<clipPath id="c"><rect width="${width}" height="${height}" rx="16"/></clipPath><g clip-path="url(#c)"><rect width="${width}" height="${height}" fill="${NOCHE.fondo}"/>${malla(width, height)}</g><rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="15.5" stroke="${NOCHE.borde}"/>
${escribir('HL', { ...linea, y })}${escribir('INGENIEROS', { ...linea, y: y + size * 0.88 })}
${escribir('Innovación Digital & TI', { x: x + 1, y: bajada, size: 19, fill: NOCHE.suave })}
${rotulo(...conteo)}${turbina(...motor, salto)}`,
  });
}

export const portadas = {
  'portada.svg': portada({ width: 846, height: 372, nombre: { x: 40, y: 106, size: 88 }, bajada: 226, conteo: [40, 276], motor: [582, 72], salto: 73 }),
  'portada-movil.svg': portada({ width: 400, height: 660, nombre: { x: 24, y: 96, size: 80 }, bajada: 202, conteo: [24, 578], motor: [146, 296], salto: 68 }),
};
