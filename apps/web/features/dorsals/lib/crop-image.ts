/** Proporción con la que la ficha del dorsal muestra la foto. */
export const PHOTO_ASPECT = 4 / 3;
const MAX_WIDTH = 1600;
/** Lado máximo de una foto de perfil. */
export const AVATAR_WIDTH = 512;

export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Recorta `file` a `area` (píxeles de la imagen original) y devuelve un JPEG listo para subir. */
export async function cropImage(file: File, area: CropArea, maxWidth = MAX_WIDTH): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, maxWidth / area.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(area.width * scale);
    canvas.height = Math.round(area.height * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas not available');
    // JPEG no tiene transparencia: sin fondo, un PNG transparente saldría negro.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(
      image,
      area.x,
      area.y,
      area.width,
      area.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9),
    );
    if (!blob) throw new Error('could not encode the photo');
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.jpg`, { type: 'image/jpeg' });
  } finally {
    URL.revokeObjectURL(url);
  }
}
