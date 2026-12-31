import rss from '@astrojs/rss';
import { publicadas } from '../research';
export const GET = async ({ site }) => rss({
  title: 'Research de Ismael Zaoudi',
  description: 'Investigaciones de ciberseguridad, laboratorios y herramientas.',
  site,
  items: (await publicadas()).map(p => ({ title: p.data.titulo, description: p.data.resumen, pubDate: p.data.fecha, link: `/research/${p.id}/` })),
  customData: '<language>es</language>'
});
