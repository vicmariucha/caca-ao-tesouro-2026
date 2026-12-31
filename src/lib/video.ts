/** Extrai o ID de qualquer formato comum de link do YouTube. */
export function youtubeId(url: string): string | null {
  const match = url.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/,
  );
  return match ? match[1] : null;
}

export const youtubeEmbed = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;

/** "/videos/x.mp4" <-> "/videos/x.mov", só para arquivos do próprio site. */
export function alternativeSource(src: string): string | null {
  if (!src.startsWith('/')) return null;
  if (/\.mp4$/i.test(src)) return src.replace(/\.mp4$/i, '.mov');
  if (/\.mov$/i.test(src)) return src.replace(/\.mov$/i, '.mp4');
  return null;
}

/** Tenta abrir o vídeo e devolve a duração em segundos. Rejeita se não tocar. */
export function probeVideo(src: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const timer = window.setTimeout(() => finish(() => reject(new Error('tempo esgotado'))), 15000);
    const finish = (settle: () => void) => {
      window.clearTimeout(timer);
      video.onloadedmetadata = null;
      video.onerror = null;
      video.removeAttribute('src');
      settle();
    };
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const { duration, videoWidth } = video;
      // videoWidth 0 = só o áudio abriu (codec de vídeo não suportado).
      finish(() => (videoWidth > 0 ? resolve(duration) : reject(new Error('sem imagem'))));
    };
    video.onerror = () => finish(() => reject(new Error('não carregou')));
    video.src = src;
  });
}