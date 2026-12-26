export interface CompressedImage {
  base64Data: string;
  mimeType: string;
  fileName: string;
}

/**
 * Nén ảnh phía client bằng Canvas (JPEG chất lượng 0.8, maxWidth 1200px)
 * trước khi gửi lên Google Apps Script -> Google Drive.
 */
export function compressImageToJpeg(
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<CompressedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không thể đọc file ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File ảnh không hợp lệ'));
      img.onload = () => {
        let targetWidth = img.width;
        let targetHeight = img.height;

        if (targetWidth > maxWidth) {
          targetHeight = Math.round((targetHeight * maxWidth) / targetWidth);
          targetWidth = maxWidth;
        }

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ Canvas'));
          return;
        }

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const base64Data = canvas.toDataURL('image/jpeg', quality);
        const baseName = file.name.replace(/\.[^.]+$/, '') || 'image';

        resolve({
          base64Data,
          mimeType: 'image/jpeg',
          fileName: `${baseName}.jpg`,
        });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
