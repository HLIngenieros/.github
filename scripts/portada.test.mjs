import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import { PROYECTOS } from './projects.mjs';

const ASSETS = new URL('../profile/assets/', import.meta.url);
const BASE = 'https://raw.githubusercontent.com/HLIngenieros/.github/main/profile/assets/';
const portada = readFileSync(new URL('../profile/README.md', import.meta.url), 'utf8');
const citadas = [...portada.matchAll(/(?:src|srcset)="([^"]+)"/g)].map(([, url]) => url);

test('cada imagen citada existe y ninguna sobra', () => {
  assert.ok(citadas.every((url) => url.startsWith(BASE)));
  assert.deepEqual([...new Set(citadas.map((url) => url.slice(BASE.length)))].sort(), readdirSync(ASSETS).sort());
});

test('cada imagen pesa menos de 200 KB', () => {
  for (const nombre of readdirSync(ASSETS)) assert.ok(statSync(new URL(nombre, ASSETS)).size < 200 * 1024, nombre);
});

test('cada imagen tiene texto alternativo', () => {
  const imagenes = [...portada.matchAll(/<img [^>]*>/g)].map(([img]) => img);
  assert.ok(imagenes.length > 0);
  for (const img of imagenes) assert.match(img, /alt="[^"]{8,}"/);
});

test('el texto alternativo dice lo mismo que la lámina', () => {
  for (const { nombre, texto, con } of PROYECTOS) {
    for (const parte of [nombre, texto, con]) assert.ok(portada.includes(parte), parte);
  }
});

test('no enlaza a repos, que en su mayoría son privados', () => {
  assert.doesNotMatch(portada, /https:\/\/github\.com\//);
});
