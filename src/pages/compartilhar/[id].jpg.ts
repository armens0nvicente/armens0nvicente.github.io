/**
 * Imagem que aparece no WhatsApp, LinkedIn etc. quando o link de um projeto é compartilhado:
 * a capa do projeto em JPG 1200x630 (medida padrão dessas prévias), gerada no build a partir de `cover`.
 */
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { visibleProjects, type Project } from '../../data/projects';

const W = 1200, H = 630;

export const getStaticPaths = () =>
  visibleProjects().filter((p) => p.cover).map((p) => ({ params: { id: p.id }, props: { project: p } }));

/** Mesmo enquadramento vertical do card (coverPosition: 'center top', 'center 40%'...). */
const vertical = (pos = '') => {
  if (/top/.test(pos)) return 0;
  if (/bottom/.test(pos)) return 1;
  const v = pos.match(/([\d.]+)%\s*$/);
  return v ? Number(v[1]) / 100 : 0.5;
};

export const GET: APIRoute = async ({ props }) => {
  const { cover, coverPosition } = (props as { project: Project }).project;
  const { data, info } = await sharp(`public${cover!.src}`)
    .resize(W, H, { fit: 'outside' }).toBuffer({ resolveWithObject: true });
  const jpg = await sharp(data)
    .extract({ left: Math.round((info.width - W) / 2), top: Math.round((info.height - H) * vertical(coverPosition)), width: W, height: H })
    .flatten({ background: '#ffffff' }).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { 'Content-Type': 'image/jpeg' } });
};
