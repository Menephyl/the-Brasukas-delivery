/**
 * Redimensiona e comprime uma imagem para um tamanho fixo adequado ao site.
 * Mantém proporção; resultado em JPEG para menor tamanho.
 */

const DEFAULT_MAX_SIZE = 800;
const DEFAULT_QUALITY = 0.82;
const OUTPUT_MIME = 'image/jpeg';

/**
 * @param {File} file - Arquivo de imagem
 * @param {{ maxSize?: number, quality?: number }} options
 * @returns {Promise<string>} Data URL da imagem processada (jpeg)
 */
export function compressAndResizeImage(file, options = {}) {
  const maxSize = options.maxSize ?? DEFAULT_MAX_SIZE;
  const quality = options.quality ?? DEFAULT_QUALITY;

  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith('image/')) {
      reject(new Error('Arquivo não é uma imagem'));
      return;
    }

    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);

      let width = img.naturalWidth;
      let height = img.naturalHeight;

      if (width > maxSize || height > maxSize) {
        if (width > height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas não disponível'));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      try {
        const dataUrl = canvas.toDataURL(OUTPUT_MIME, quality);
        resolve(dataUrl);
      } catch (e) {
        reject(e);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Falha ao carregar a imagem'));
    };

    img.src = url;
  });
}
