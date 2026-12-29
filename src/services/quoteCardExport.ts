import { Quote } from '../core/types';

export interface QuoteCardExportOptions {
  quote: Quote;
  displayText: string;
  isDark: boolean;
  isRtl?: boolean;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const lastIdx = lines.length - 1;
    lines[lastIdx] = lines[lastIdx].replace(/[.,;:\s]*$/, '') + '…';
  }
  return lines;
}

/**
 * Genera localmente su <canvas> 1080×1350 una card editoriale PNG ad alta risoluzione
 * coordinata col tema attivo (Biblioteca Notturna o Pergamena Chiara) e avvia il download.
 */
export function exportQuoteCardPng({
  quote,
  displayText,
  isDark,
  isRtl = false,
}: QuoteCardExportOptions): void {
  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Palette coordinata col tema editoriale
  const bg = isDark ? '#0e0f14' : '#f5f1e8';
  const surface = isDark ? '#15161e' : '#fdfbf7';
  const textMain = isDark ? '#f4efe4' : '#161513';
  const textMuted = isDark ? '#b5ae9f' : '#524d44';
  const gold = isDark ? '#d4a959' : '#8c6728';
  const border = isDark ? 'rgba(212, 169, 89, 0.34)' : 'rgba(140, 103, 40, 0.3)';
  const accent =
    quote.category === 'biblical'
      ? isDark
        ? '#6ea1d8'
        : '#23476e'
      : isDark
      ? '#e07652'
      : '#a84726';

  // Sfondo base
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Bagliore radiale discreto
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.34,
    40,
    width * 0.5,
    height * 0.34,
    560
  );
  glow.addColorStop(
    0,
    isDark ? 'rgba(212, 169, 89, 0.14)' : 'rgba(168, 71, 38, 0.08)'
  );
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Pannello editoriale interno
  const pad = 68;
  ctx.fillStyle = surface;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(pad, pad, width - pad * 2, height - pad * 2, 36);
  ctx.fill();
  ctx.stroke();

  // Cornice sottile interna
  ctx.strokeStyle = isDark
    ? 'rgba(244, 239, 228, 0.08)'
    : 'rgba(22, 21, 19, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(pad + 20, pad + 20, width - (pad + 20) * 2, height - (pad + 20) * 2, 24);
  ctx.stroke();

  // Header Badge categoria + data
  const categoryLabel =
    quote.category === 'biblical'
      ? quote.sacredTradition === 'Corano'
        ? 'SACRE SCRITTURE · IL CORANO'
        : 'SACRE SCRITTURE · LA BIBBIA'
      : 'STORIA, FILOSOFIA & LETTERATURA';

  ctx.fillStyle = accent;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(categoryLabel, pad + 64, pad + 98);

  ctx.fillStyle = textMuted;
  ctx.textAlign = 'right';
  ctx.fillText(quote.dateLabel.toUpperCase(), width - pad - 64, pad + 98);

  // Linea orizzontale header
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 64, pad + 128);
  ctx.lineTo(width - pad - 64, pad + 128);
  ctx.stroke();

  // Virgolette decorative
  ctx.fillStyle = gold;
  ctx.font = 'italic 400 120px "Instrument Serif", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('«', pad + 56, pad + 260);

  // Testo della citazione con dimensione dinamica
  const cleanText = displayText.trim();
  const fontSize =
    cleanText.length > 260 ? 44 : cleanText.length > 160 ? 52 : 62;
  const lineHeight = Math.round(fontSize * 1.28);
  const contentWidth = width - (pad + 64) * 2;

  ctx.fillStyle = textMain;
  ctx.font = `400 ${fontSize}px "Instrument Serif", Georgia, serif`;
  ctx.direction = isRtl ? 'rtl' : 'ltr';
  ctx.textAlign = isRtl ? 'right' : 'left';

  const wrappedLines = wrapCanvasText(
    ctx,
    isRtl ? cleanText : `«${cleanText}»`,
    contentWidth,
    10
  );

  const totalTextHeight = wrappedLines.length * lineHeight;
  const startY = Math.max(
    pad + 320,
    Math.round(height * 0.46 - totalTextHeight * 0.5)
  );
  const textX = isRtl ? width - pad - 64 : pad + 64;

  wrappedLines.forEach((line, idx) => {
    ctx.fillText(line, textX, startY + idx * lineHeight);
  });

  // Reset direzione
  ctx.direction = 'ltr';

  // Divisore oro sopra autore
  const authorBlockY = height - pad - 250;
  ctx.fillStyle = gold;
  ctx.fillRect(pad + 64, authorBlockY - 46, 92, 4);

  // Autore e fonte
  ctx.fillStyle = textMain;
  ctx.textAlign = 'left';
  ctx.font = '700 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(quote.author, pad + 64, authorBlockY + 12);

  ctx.fillStyle = textMuted;
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  const workLine = `${quote.work} · ${quote.dateLabel}`;
  ctx.fillText(
    workLine.length > 68 ? workLine.slice(0, 65) + '…' : workLine,
    pad + 64,
    authorBlockY + 56
  );

  // Firma editoriale in basso
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(pad + 64, height - pad - 110);
  ctx.lineTo(width - pad - 64, height - pad - 110);
  ctx.stroke();

  ctx.fillStyle = gold;
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('Μ  MEMORABLE QUOTES', pad + 64, height - pad - 58);

  ctx.fillStyle = textMuted;
  ctx.textAlign = 'right';
  ctx.font = '400 20px "JetBrains Mono", monospace';
  ctx.fillText('BY SIMON KOLA', width - pad - 64, height - pad - 58);

  // Download PNG
  const slug = quote.author
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `memorable-quotes-${slug || 'citazione'}.png`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}
