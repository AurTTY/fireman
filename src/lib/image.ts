import sharp from 'sharp';
import { MAX_FOTO_SIZE, FOTO_TIPOS } from './constants';
import { AppError } from './utils';

export async function compressImage(base64: string): Promise<string> {
  const match = base64.match(/^data:(image\/\w+);base64,(.+)$/);
  if (!match) throw new AppError('Formato de imagem inválido');

  const mimeType = match[1];
  const buffer = Buffer.from(match[2], 'base64');

  if (!FOTO_TIPOS.includes(mimeType)) {
    throw new AppError('Formato de imagem não permitido. Use JPG, PNG ou WEBP');
  }

  if (buffer.length > MAX_FOTO_SIZE) {
    throw new AppError('Imagem excede o tamanho máximo de 5MB');
  }

  const compressed = await sharp(buffer)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  return `data:image/jpeg;base64,${compressed.toString('base64')}`;
}

export async function compressImages(fotos: string[]): Promise<string[]> {
  if (fotos.length > 5) {
    throw new AppError('Máximo de 5 fotos por registro');
  }
  return Promise.all(fotos.map(compressImage));
}
