/** Texto convertido en trazos: GitHub muestra los SVG como imágenes, y una imagen no puede cargar una fuente. */
import { readFileSync } from 'node:fs';
import * as fontkit from 'fontkit';
import wawoff from 'wawoff2';

const abrir = async (familia) => {
  const url = new URL(`../node_modules/@fontsource-variable/${familia}/files/${familia}-latin-wght-normal.woff2`, import.meta.url);
  return fontkit.create(Buffer.from(await wawoff.decompress(readFileSync(url))));
};

const titular = await abrir('big-shoulders-display');
const texto = await abrir('geist');
const cifra = await abrir('geist-mono');

/** Las voces de ID&TI. `track` es el espacio entre letras, en em. */
const VOCES = {
  titular: { font: titular.getVariation({ wght: 800 }), track: 0.002 },
  texto: { font: texto.getVariation({ wght: 400 }), track: 0 },
  fuerte: { font: texto.getVariation({ wght: 600 }), track: -0.005 },
  cifra: { font: cifra.getVariation({ wght: 500 }), track: 0 },
};

const n = (valor) => String(Math.round(valor * 100) / 100);
const CODIGOS = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };

function componer(cadena, voz, size) {
  const { font, track } = VOCES[voz];
  const escala = size / font.unitsPerEm;
  let x = 0;
  let d = '';
  const linea = font.layout(cadena);
  linea.glyphs.forEach((glifo, i) => {
    if (glifo.id === 0) throw new Error(`La fuente no tiene algún carácter de «${cadena}»`);
    const pos = linea.positions[i];
    for (const { command, args } of glifo.path.commands) {
      d += CODIGOS[command] + args.map((v, k) => n(k % 2 ? -v * escala : x + (v + pos.xOffset) * escala)).join(' ');
    }
    x += pos.xAdvance * escala + track * size;
  });
  return { d, width: x - track * size };
}

export const medir = (cadena, voz, size) => componer(cadena, voz, size).width;

/** Una línea de texto con la base en y. */
export function escribir(cadena, { x, y, size = 15, voz = 'texto', fill }) {
  return `<path transform="translate(${n(x)} ${n(y)})" fill="${fill}" d="${componer(cadena, voz, size).d}"/>`;
}

/** Parte una frase en líneas que quepan en `width` y las dibuja. */
export function parrafo(frase, { width, leading, ...estilo }) {
  const lineas = [''];
  for (const palabra of frase.split(' ')) {
    const larga = `${lineas.at(-1)} ${palabra}`.trim();
    if (medir(larga, estilo.voz ?? 'texto', estilo.size) <= width) lineas[lineas.length - 1] = larga;
    else lineas.push(palabra);
  }
  return { lineas: lineas.length, svg: lineas.map((l, i) => escribir(l, { ...estilo, y: estilo.y + i * leading })).join('') };
}

const escapar = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function lamina({ width, height, title, style = '', body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" role="img"><title>${escapar(title)}</title>${style && `<style>${style}</style>`}${body}</svg>\n`;
}

/** La malla que va detrás de cada lámina. */
export function malla(width, height, color = '#6E9CFF', opacidad = 0.09) {
  let d = '';
  for (let x = 40.5; x < width; x += 40) d += `M${x} 0V${height}`;
  for (let y = 40.5; y < height; y += 40) d += `M0 ${y}H${width}`;
  return `<path d="${d}" stroke="${color}" stroke-opacity="${opacidad}"/>`;
}

/** Colores del sistema de diseño de ID&TI. */
export const NOCHE = { fondo: '#070A14', borde: '#1d2740', sobre: '#ffffff', suave: '#b4bdd0', azul: '#6E9CFF', marca: '#014E9E' };
export const MODOS = {
  claro: { tinta: '#0B1020', superficie: '#ffffff', linea: '#d5dcea', fuerte: '#7b88a3', acento: '#014E9E' },
  oscuro: { tinta: '#E9EFFB', superficie: '#0B1020', linea: '#26314d', fuerte: '#6b7a9c', acento: '#6E9CFF' },
};
