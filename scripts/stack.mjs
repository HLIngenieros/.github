import { readFileSync } from 'node:fs';
import { escribir, lamina, medir, MODOS } from './draw.mjs';

const ICONOS = {
  ...JSON.parse(readFileSync(new URL('iconos.json', import.meta.url), 'utf8')),
  flujo: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="8" height="8" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect x="13" y="13" width="8" height="8" rx="2"/></g>',
  sitio: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10M7 17 17 7"/></g>',
};

export const TECNOLOGIAS = [
  ['Interfaz', [['React', 'react'], ['TypeScript', 'typescript'], ['Tailwind CSS', 'tailwindcss'], ['Ionic', 'ionic']]],
  ['Servidor', [['Node.js', 'nodedotjs'], ['Fastify', 'fastify'], ['Python', 'python'], ['FastAPI', 'fastapi']]],
  ['Datos', [['PostgreSQL', 'postgresql'], ['Neon', 'neon'], ['Power BI', 'powerbi'], ['Zoho Analytics', 'zoho']]],
  ['IA y automatización', [['Claude', 'claude'], ['Copilot Studio', 'copilotstudio'], ['Power Automate', 'flujo'], ['Microsoft Teams', 'microsoftteams']]],
];

const icono = (nombre, x, y, size, color) => {
  if (!ICONOS[nombre]) throw new Error(`Falta el ícono ${nombre}`);
  return `<g transform="translate(${x} ${y}) scale(${size / 24})">${ICONOS[nombre].replaceAll('currentColor', color)}</g>`;
};

const marco = (w, h, rx, c, borde) => `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="${rx}" fill="${c.superficie}" stroke="${borde}"/>`;

function tecnologias(modo, movil) {
  const c = MODOS[modo];
  const [width, columna, columnas] = movil ? [400, 200, 2] : [846, 211.5, 4];
  const alto = 206;
  const height = alto * (TECNOLOGIAS.length / columnas);
  const body = TECNOLOGIAS.map(([grupo, lista], i) => {
    const left = (i % columnas) * columna + (movil ? 20 : 24);
    const top = Math.floor(i / columnas) * alto;
    return escribir(grupo, { x: left, y: top + 40, size: 16, voz: 'fuerte', fill: c.tinta }) + lista.map(([nombre, id], k) => icono(id, left, top + 62 + k * 32, 18, c.acento) + escribir(nombre, { x: left + 28, y: top + 76 + k * 32, size: 15, fill: c.tinta })).join('');
  }).join('');
  let reglas = '';
  for (let i = 1; i < columnas; i++) reglas += `M${i * columna} 0V${height}`;
  for (let y = alto; y < height; y += alto) reglas += `M0 ${y}H${width}`;
  return lamina({
    width, height,
    title: TECNOLOGIAS.map(([grupo, lista]) => `${grupo}: ${lista.map(([nombre]) => nombre).join(', ')}.`).join(' '),
    body: `${marco(width, height, 15.5, c, c.linea)}<path d="${reglas}" stroke="${c.linea}"/>${body}`,
  });
}

function boton(modo, nombre) {
  const c = MODOS[modo];
  const width = Math.ceil(medir(nombre, 'fuerte', 14.5) + 58);
  return lamina({ width, height: 44, title: nombre, body: `${marco(width, 44, 7.5, c, c.fuerte)}${icono('sitio', 16, 13, 18, c.acento)}${escribir(nombre, { x: 42, y: 27, size: 14.5, voz: 'fuerte', fill: c.tinta })}` });
}

const BOTONES = { web: 'Web de ID&TI', hl: 'hlingenieros.com', linkedin: 'LinkedIn' };

export const paneles = {};
for (const modo of ['claro', 'oscuro']) {
  paneles[`tecnologias-${modo}.svg`] = tecnologias(modo, false);
  paneles[`tecnologias-movil-${modo}.svg`] = tecnologias(modo, true);
  for (const [id, nombre] of Object.entries(BOTONES)) paneles[`boton-${id}-${modo}.svg`] = boton(modo, nombre);
}
