# Portfolio de Ismael Zaoudi

Web estática hecha con [Astro](https://astro.build). Cada investigación es un archivo Markdown.

## Ponerla en marcha

1. Crea en GitHub un repositorio **público** llamado `TU-USUARIO.github.io` (con ese nombre exacto).
2. Antes del primer commit, usa el correo privado de GitHub (Settings > Emails) para no dejar el tuyo en el historial:

   ```sh
   git init -b main
   git config user.name "Ismael Zaoudi"
   git config user.email "ID+TU-USUARIO@users.noreply.github.com"
   git add . && git commit -m "Primera versión"
   git remote add origin https://github.com/TU-USUARIO/TU-USUARIO.github.io.git
   git push -u origin main
   ```

3. En el repositorio: Settings > Pages > Source: **GitHub Actions**.
4. En la pestaña Actions, lanza otra vez "Publicar en GitHub Pages" si el primer intento falló por no tener el paso 3 hecho.

Para usar un dominio propio: primero verifícalo en los ajustes de tu cuenta (Pages > Add a domain), luego escríbelo en Settings > Pages > Custom domain, configura el DNS como te indique GitHub, marca Enforce HTTPS y vuelve a lanzar la publicación.

## Publicar una investigación

1. Copia `src/content/research/_plantilla.md` con otro nombre, por ejemplo `mi-hallazgo.md`. El nombre será la dirección: `/research/mi-hallazgo/`.
2. Escríbela y mírala con `npm install` (solo la primera vez) y `npm run dev`.
3. Cambia `borrador: true` por `borrador: false`, haz commit y push. Se publica sola.

Las imágenes van en la misma carpeta: `![Descripción](./captura.png)`.

## Qué se ve y qué no

| Archivo | En la web | En el repositorio público |
| --- | --- | --- |
| `borrador: false` | Sí | Sí |
| `borrador: true` | No | **Sí, si haces push** |
| `algo.privado.md` | No | No, git lo ignora |

Una vulnerabilidad sin parchear va siempre en `.privado.md`, y sus capturas en la carpeta `privado/`. Lo que se sube una vez se queda en el historial aunque lo borres.

## Dónde está cada cosa

- Textos de la portada: `src/pages/index.astro`
- Escena 3D: `public/js/scene.js`
- Órdenes de la consola: `public/js/consola.js`
- Colores y letra: `src/styles/base.css`

## Pasar a Cloudflare

El proyecto ya trae `wrangler.jsonc` y `public/_headers`. Conecta el repositorio en Cloudflare Workers con la orden de construcción `npm run build`, la de despliegue `npx wrangler deploy` y la variable `SITE` con tu dirección. Después borra `.github/workflows/publicar.yml`.
