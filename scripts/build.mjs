/** Dibuja todas las imágenes de la portada en profile/assets. */
import { writeFileSync } from 'node:fs';
import { portadas } from './cover.mjs';
import { proyectos } from './projects.mjs';
import { paneles } from './stack.mjs';

for (const [nombre, contenido] of Object.entries({ ...portadas, ...paneles, ...(await proyectos()) })) {
  writeFileSync(new URL(`../profile/assets/${nombre}`, import.meta.url), contenido);
  console.log(nombre, `${Math.round(contenido.length / 1024)} KB`);
}
