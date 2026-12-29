# Portada de HL Ingenieros en GitHub

Lo que se ve en [github.com/HLIngenieros](https://github.com/HLIngenieros) sale de [profile/README.md](profile/README.md).

Las imágenes se dibujan con código, con el sistema de diseño de ID&TI. Para cambiarlas (Node 24):

```bash
npm install
npm run build   # dibuja todo en profile/assets
npm test        # revisa imágenes, textos alternativos y enlaces
```

| Qué cambiar | Dónde |
|---|---|
| Lámina de presentación y conteo de proyectos | `scripts/cover.mjs` |
| Láminas de los proyectos | `scripts/projects.mjs` y su imagen en `scripts/cuadros/` |
| Tecnologías y botones | `scripts/stack.mjs` |

Los datos que aparecen en las imágenes de los proyectos son de ejemplo.
