import { CurrencyInfo, RoundResult } from '../types';
import { formatMoney, getOverallRank } from './game';

export function downloadDeluluReceipt(options: {
  dayNumber: number;
  dayKey: string;
  results: RoundResult[];
  totalScore: number;
  noHints: boolean;
  streak: number;
  currencies: Record<string, CurrencyInfo>;
  isDark: boolean;
}) {
  const { dayNumber, dayKey, results, totalScore, noHints, streak, currencies, isDark } = options;
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Palette
  const bg = isDark ? '#0E0F11' : '#F6F4EF';
  const card = isDark ? '#17191D' : '#FFFFFF';
  const ink = isDark ? '#F2EFE9' : '#141413';
  const muted = isDark ? '#9A968E' : '#635E57';
  const line = isDark ? '#272B33' : '#E3DDD3';
  const accent = isDark ? '#E06244' : '#C84B31';

  // Background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid
  ctx.strokeStyle = isDark ? 'rgba(242,239,233,0.035)' : 'rgba(20,20,19,0.035)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Main Receipt Dossier Card
  const pad = 64;
  const cw = W - pad * 2;
  const ch = H - pad * 2;
  ctx.fillStyle = card;
  ctx.fillRect(pad, pad, cw, ch);
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, cw, ch);

  // Top accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(pad, pad, cw, 10);

  let y = pad + 72;

  // Masthead
  ctx.fillStyle = muted;
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.fillText(`OFFICIAL VALUATION DOSSIER  ·  ISSUE #${String(dayNumber).padStart(3, '0')}`, pad + 54, y);
  y += 56;

  ctx.fillStyle = ink;
  ctx.font = 'italic 68px "Instrument Serif", Georgia, serif';
  ctx.fillText('Rent or Delulu', pad + 54, y);

  // Date & Streak on right
  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText(dayKey, W - pad - 54, y - 24);
  if (streak > 0) {
    ctx.fillStyle = accent;
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText(`${streak}-DAY STREAK`, W - pad - 54, y + 6);
  }
  ctx.textAlign = 'left';

  y += 38;
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad + 54, y);
  ctx.lineTo(W - pad - 54, y);
  ctx.stroke();

  // Score hero block
  y += 84;
  ctx.fillStyle = ink;
  ctx.font = '600 84px "IBM Plex Mono", monospace';
  ctx.fillText(totalScore.toLocaleString(), pad + 54, y);

  const scoreWidth = ctx.measureText(totalScore.toLocaleString()).width;
  ctx.fillStyle = muted;
  ctx.font = '400 34px "IBM Plex Mono", monospace';
  ctx.fillText(' / 5,000 PTS', pad + 62 + scoreWidth, y - 6);

  y += 46;
  const rank = getOverallRank(totalScore);
  ctx.fillStyle = accent;
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(rank.toUpperCase(), pad + 54, y);

  if (noHints) {
    ctx.textAlign = 'right';
    ctx.fillStyle = isDark ? '#34C77B' : '#1F6E43';
    ctx.font = '600 22px "IBM Plex Mono", monospace';
    ctx.fillText('✦ NO-HINT PURIST', W - pad - 54, y);
    ctx.textAlign = 'left';
  }

  y += 36;
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = line;
  ctx.beginPath();
  ctx.moveTo(pad + 54, y);
  ctx.lineTo(W - pad - 54, y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Round-by-round breakdown
  y += 52;
  ctx.fillStyle = muted;
  ctx.font = '600 20px "IBM Plex Mono", monospace';
  ctx.fillText('ROUND BREAKDOWN', pad + 54, y);
  y += 28;

  const tierColors: Record<string, string> = {
    'spot-on': isDark ? '#34C77B' : '#1F6E43',
    close: isDark ? '#E5A93C' : '#B87A14',
    mild: isDark ? '#E07A3F' : '#C65D21',
    delulu: isDark ? '#E85B48' : '#B83B28'
  };

  results.forEach((r, idx) => {
    const rowY = y + idx * 124;
    ctx.fillStyle = isDark ? '#1E2127' : '#F6F4EF';
    ctx.fillRect(pad + 54, rowY, cw - 108, 106);

    const col = tierColors[r.evalData.tier] || accent;
    ctx.fillStyle = col;
    ctx.fillRect(pad + 54, rowY, 10, 106);

    // City & country
    ctx.fillStyle = ink;
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${idx + 1}. ${r.city}, ${r.country}`, pad + 84, rowY + 40);

    ctx.fillStyle = muted;
    ctx.font = '500 20px "IBM Plex Mono", monospace';
    const guessStr = formatMoney(r.guess, r.currency, currencies, true);
    const actualStr = formatMoney(r.actualRent, r.currency, currencies, true);
    const offStr = `${Math.round(r.evalData.pctError)}% off`;
    ctx.fillText(`Guess ${guessStr}  ·  Actual ${actualStr}  (${offStr})`, pad + 84, rowY + 78);

    // Points right
    ctx.textAlign = 'right';
    ctx.fillStyle = col;
    ctx.font = '600 30px "IBM Plex Mono", monospace';
    ctx.fillText(`+${r.evalData.points}`, W - pad - 78, rowY + 44);
    ctx.fillStyle = muted;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(r.evalData.verdict, W - pad - 78, rowY + 76);
    ctx.textAlign = 'left';
  });

  // Footer
  const footerY = H - pad - 54;
  ctx.strokeStyle = line;
  ctx.beginPath();
  ctx.moveTo(pad + 54, footerY - 46);
  ctx.lineTo(W - pad - 54, footerY - 46);
  ctx.stroke();

  const host = typeof window !== 'undefined' ? window.location.host : 'rent-or-delulu.pages.dev';
  ctx.fillStyle = ink;
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText(`PLAY DAILY AT ${host.toUpperCase()}`, pad + 54, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '500 20px "IBM Plex Mono", monospace';
  ctx.fillText('52 COUNTRIES · 130+ GLOBAL LISTINGS', W - pad - 54, footerY);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `rent-or-delulu-${dayNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
