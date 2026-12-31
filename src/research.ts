import { getCollection } from 'astro:content';

// Los borradores solo se ven en local (npm run dev) o con BORRADORES=1.
const conBorradores = import.meta.env.DEV || process.env.BORRADORES === '1';

export const publicadas = async () =>
  (await getCollection('research', ({ data }) => conBorradores || !data.borrador))
    .sort((a, b) => b.data.fecha.valueOf() - a.data.fecha.valueOf());

export const fecha = (d: Date) =>
  d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
