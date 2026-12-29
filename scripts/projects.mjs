import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { escribir, lamina, malla, NOCHE, parrafo } from './draw.mjs';

const pt = (r, grados) => {
  const a = (grados * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a)].map((v) => Math.round(v * 10) / 10);
};
const NODOS = Array.from({ length: 5 }, (_, k) => k * 72 - 90);

/** Los logos de las herramientas en la web de ID&TI, en una caja de 80 centrada en 0. */
const LOGOS = {
  'horas-hombre': `<circle r="34"/><path d="${[0, 1, 2, 3].map((k) => `M${pt(26, k * 90)}L${pt(33, k * 90)}`).join('')}"/><path d="M0 0V-20M0 0L14 8"/>`,
  'project-charter': '<path d="M-25 -35H11L25 -21V35H-25Z"/><path d="M11 -35V-21H25"/><path d="M-14 2H14M-14 16H6"/>',
  'agente-sgi': `<circle r="8"/><path d="${NODOS.map((a) => `M${pt(8, a)}L${pt(24, a)}`).join('')}"/>${NODOS.map((a) => pt(29, a)).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}`,
  'legalizacion-de-anticipos': `<path d="M-22 -36H22V28${'l-5.5 5.5l-5.5 -5.5'.repeat(4)}V-36Z"/><path d="M-12 0L-3 9L13 -9"/>`,
};

/** `corte` es la esquina y el ancho que se toman del cuadro del video: deja por fuera el logo de la esquina. */
export const PROYECTOS = [
  { id: 'horas-hombre', nombre: 'Horas Hombre', produccion: true, fondo: NOCHE.marca, texto: 'Las horas de cada cuadrilla, registradas desde el celular en la obra, incluso sin señal.', con: 'React, Ionic, Fastify, PostgreSQL', corte: [76, 20, 1764] },
  { id: 'project-charter', nombre: 'Project Charter', produccion: true, fondo: '#0B1226', texto: 'El alcance, el cronograma y la curva S de cada proyecto, en un solo lugar y sin Excel.', con: 'React, Fastify, PostgreSQL', corte: [60, 20, 1780] },
  { id: 'agente-sgi', nombre: 'Agente SGI', produccion: true, fondo: NOCHE.marca, texto: 'Un asistente en Teams que busca, resume y entrega los documentos del Sistema de Gestión Integrado.', con: 'Copilot Studio, Microsoft Teams', corte: [36, 8, 1210] },
  { id: 'legalizacion-de-anticipos', nombre: 'Legalización de Anticipos', produccion: false, fondo: '#0B1226', texto: 'La IA lee la foto de cada factura, las reglas se aplican solas y la aprobación va en línea.', con: 'React, Fastify, PostgreSQL, Claude', corte: [200, 20, 1560] },
];

/** WebP y no SVG, porque cada lámina lleva una imagen real. Se dibuja al doble de su tamaño. */
async function tira({ id, nombre, produccion, fondo, texto, con, corte }, movil) {
  const [width, height] = movil ? [400, 420] : [846, 264];
  const foto = movil ? { x: 24, y: 218 } : { x: 400, y: 36 };
  const x = movil ? 24 : 32;
  const suave = '#d3def3';
  const copia = parrafo(texto, { x, y: 102, size: 16, leading: 24, width: movil ? 350 : 336, fill: '#fff' });
  const pie = movil ? 102 + copia.lineas * 24 + 12 : height - 32;
  const marca = produccion ? `<circle cx="${x + 5}" cy="${pie - 5}" r="4.5" fill="#fff"/>` : `<circle cx="${x + 5}" cy="${pie - 5}" r="4" stroke="#fff" stroke-width="1.5"/>`;
  const estado = produccion ? 'En producción' : 'En desarrollo';
  const pies = movil
    ? marca + escribir(estado, { x: x + 17, y: pie, size: 14, voz: 'fuerte', fill: '#fff' })
    : marca.replaceAll(`cy="${pie - 5}"`, `cy="${pie - 29}"`) + escribir(estado, { x: x + 17, y: pie - 24, size: 14, voz: 'fuerte', fill: '#fff' }) + escribir(con, { x, y: pie, size: 14, fill: suave });
  const svg = lamina({
    width, height, title: nombre,
    body: `<rect width="${width}" height="${height}" fill="${fondo}"/>${malla(width, height, '#fff', 0.06)}<g transform="translate(${x + 18} 46) scale(.5)" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${LOGOS[id]}</g>${escribir(nombre.toUpperCase(), { x: x + 50, y: 56, size: 29, voz: 'titular', fill: '#fff' })}${copia.svg}${pies}`,
  });
  const px = (v) => Math.round(v * 2);
  const [w, h] = [px(width - foto.x), px(height - foto.y)];
  const [left, top, ancho] = corte;
  const mascara = Buffer.from(`<svg width="${w}" height="${h}"><path d="M0 ${h}V20A20 20 0 0 1 20 0H${w}V${h}Z"/></svg>`);
  const imagen = await sharp(fileURLToPath(new URL(`cuadros/${id}.png`, import.meta.url)))
    .extract({ left, top, width: ancho, height: Math.floor((ancho * h) / w) })
    .resize(w, h).ensureAlpha().composite([{ input: mascara, blend: 'dest-in' }]).png().toBuffer();
  const filo = Buffer.from(`<svg width="${w}" height="${h}"><path d="M1 ${h}V20A19 19 0 0 1 20 1H${w}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/></svg>`);
  const [W, H] = [px(width), px(height)];
  const esquinas = Buffer.from(`<svg width="${W}" height="${H}"><rect width="100%" height="100%" rx="32"/></svg>`);
  const borde = Buffer.from(`<svg width="${W}" height="${H}"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="31" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2"/></svg>`);
  const sitio = { left: px(foto.x), top: px(foto.y) };
  return sharp(Buffer.from(svg), { density: 144 }).resize(W, H)
    .composite([{ input: imagen, ...sitio }, { input: filo, ...sitio }, { input: borde }, { input: esquinas, blend: 'dest-in' }])
    .webp({ quality: 88 }).toBuffer();
}

export async function proyectos() {
  const todas = PROYECTOS.flatMap((p) => [false, true].map(async (movil) => [`${p.id}${movil ? '-movil' : ''}.webp`, await tira(p, movil)]));
  return Object.fromEntries(await Promise.all(todas));
}
