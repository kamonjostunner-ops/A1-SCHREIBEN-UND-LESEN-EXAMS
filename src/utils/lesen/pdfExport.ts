import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

/**
 * Sanitizes any oklch(), oklab(), or modern CSS color functions by converting them to standard RGB/RGBA
 * using an in-memory 2D canvas context, preventing html2canvas parser crashes.
 */
function sanitizeCssColorValue(val: string): string {
  if (!val || typeof val !== 'string') return val;
  if (!val.includes('oklch') && !val.includes('oklab') && !val.includes('color(')) {
    return val;
  }
  return val.replace(/(?:oklch|oklab|color)\([^)]+\)/gi, (match) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 1;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillStyle = match;
        const res = ctx.fillStyle;
        if (res && res !== '#000000') return res;
      }
    } catch {
      // ignore
    }
    return 'rgb(30, 41, 59)';
  });
}

function createStyleProxy(realStyle: CSSStyleDeclaration): CSSStyleDeclaration {
  return new Proxy(realStyle, {
    get(target, prop) {
      // Must pass target (not receiver/proxy) to Reflect.get to avoid "TypeError: Illegal invocation"
      // on native CSSStyleDeclaration getters (such as length, item, etc.)
      const value = Reflect.get(target, prop, target);
      if (typeof value === 'function') {
        if (prop === 'getPropertyValue') {
          return function (propertyName: string) {
            const raw = target.getPropertyValue(propertyName);
            return sanitizeCssColorValue(raw);
          };
        }
        return value.bind(target);
      }
      if (typeof value === 'string') {
        return sanitizeCssColorValue(value);
      }
      return value;
    },
  });
}

export async function generatePdfFromHtmlElement(
  element: HTMLElement,
  filename: string,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  onProgress?.(10);
  // We find all page elements with data-exam-page attribute
  const pageElements = element.querySelectorAll<HTMLElement>('[data-exam-page]');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });
  const pdfWidth = 210;
  const pdfHeight = 297;

  // Intercept window.getComputedStyle to translate oklch to rgb during html2canvas
  const originalGetComputedStyle = window.getComputedStyle;
  window.getComputedStyle = function (elt: Element, pseudoElt?: string | null) {
    const realStyle = originalGetComputedStyle.call(window, elt, pseudoElt);
    return createStyleProxy(realStyle);
  };

  const html2canvasOptions = {
    scale: 2, // High resolution
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
    onclone: (clonedDoc: Document) => {
      if (clonedDoc.defaultView) {
        const clonedGetComputedStyle = clonedDoc.defaultView.getComputedStyle;
        clonedDoc.defaultView.getComputedStyle = function (elt: Element, pseudoElt?: string | null) {
          const realStyle = clonedGetComputedStyle.call(clonedDoc.defaultView, elt, pseudoElt);
          return createStyleProxy(realStyle);
        };
      }
      // Sanitize style tags
      clonedDoc.querySelectorAll('style').forEach((styleTag) => {
        if (styleTag.textContent && styleTag.textContent.includes('oklch')) {
          styleTag.textContent = sanitizeCssColorValue(styleTag.textContent);
        }
      });
    },
  };

  try {
    if (pageElements.length > 0) {
      for (let i = 0; i < pageElements.length; i++) {
        const pageEl = pageElements[i];
        if (i > 0) {
          pdf.addPage('a4', 'portrait');
        }
        onProgress?.(15 + Math.round((i / pageElements.length) * 75));
        const canvas = await html2canvas(pageEl, html2canvasOptions);
        const imgData = canvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      }
    } else {
      // Single page fallback
      const canvas = await html2canvas(element, html2canvasOptions);
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
    }
  } finally {
    window.getComputedStyle = originalGetComputedStyle;
  }

  onProgress?.(100);
  const blob = pdf.output('blob');
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
