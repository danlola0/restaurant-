import QRCode from 'qrcode';

export interface QRCodeOptions {
  width?: number;
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

export async function generateQRCodeDataUrl(
  text: string,
  options: QRCodeOptions = {}
): Promise<string> {
  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: options.width || 400,
      margin: options.margin || 2,
      color: {
        dark: options.color?.dark || '#0f172a',
        light: options.color?.light || '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });
    return dataUrl;
  } catch (err) {
    console.error('Failed to generate QR Code Data URL:', err);
    throw err;
  }
}

export async function generateQRCodeSVG(
  text: string,
  options: QRCodeOptions = {}
): Promise<string> {
  try {
    const svg = await QRCode.toString(text, {
      type: 'svg',
      width: options.width || 400,
      margin: options.margin || 2,
      color: {
        dark: options.color?.dark || '#0f172a',
        light: options.color?.light || '#ffffff',
      },
      errorCorrectionLevel: 'H',
    });
    return svg;
  } catch (err) {
    console.error('Failed to generate QR Code SVG:', err);
    throw err;
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadDataUrl(dataUrl: string, filename: string): void {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
