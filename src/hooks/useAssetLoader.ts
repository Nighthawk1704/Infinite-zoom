// src/hooks/useAssetLoader.ts
import { useEffect, useState } from 'react';

export function useAssetLoader(urls: string[]) {
  const [loaded, setLoaded] = useState(false);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let mounted = true;
    const imgs: HTMLImageElement[] = [];
    let count = 0;
    const total = urls.length || 1;

    const onProgress = () => {
      count++;
      if (!mounted) return;
      setProgress(count / Math.max(1, total));
      if (count >= total) {
        setLoaded(true);
        setImages(imgs);
      }
    };

    urls.forEach((u, i) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imgs[i] = img;
        onProgress();
      };
      img.onerror = () => {
        // create a small placeholder image
        const c = document.createElement('canvas');
        c.width = 800;
        c.height = 400;
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#0b0b0f';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = '#222';
        ctx.fillRect(20, 20, c.width - 40, c.height - 40);
        const imgElem = new Image();
        imgElem.src = c.toDataURL('image/png');
        imgs[i] = imgElem;
        onProgress();
      };
      img.src = u;
    });

    return () => {
      mounted = false;
    };
  }, [urls]);

  return { loaded, progress, images };
}
