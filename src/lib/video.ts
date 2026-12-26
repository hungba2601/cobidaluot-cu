export type VideoEmbedResult =
  | { type: 'youtube'; embedUrl: string }
  | { type: 'drive'; embedUrl: string }
  | { type: 'tiktok'; embedUrl: string; originalUrl: string }
  | { type: 'facebook'; embedUrl: string; originalUrl: string }
  | { type: 'mp4'; src: string }
  | { type: 'external'; originalUrl: string };

/**
 * Phân tích URL video (YouTube, Google Drive, TikTok, Facebook, MP4)
 * để hiển thị trình phát nhúng phù hợp.
 */
export function parseVideoUrl(rawUrl: string): VideoEmbedResult | null {
  const url = rawUrl.trim();
  if (!url) return null;

  // 1. YouTube (watch?v=, youtu.be/, shorts/)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,15})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }

  // 2. Google Drive (/file/d/<ID>/view)
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (driveMatch && driveMatch[1]) {
    return {
      type: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    };
  }

  // 3. TikTok
  const tiktokMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  if (tiktokMatch && tiktokMatch[1]) {
    return {
      type: 'tiktok',
      embedUrl: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`,
      originalUrl: url,
    };
  }

  // 4. Facebook Video / Reel
  if (url.includes('facebook.com') || url.includes('fb.watch')) {
    return {
      type: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
        url
      )}&show_text=false`,
      originalUrl: url,
    };
  }

  // 5. Direct MP4 / WebM
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return {
      type: 'mp4',
      src: url,
    };
  }

  return {
    type: 'external',
    originalUrl: url,
  };
}
