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

  const bg = isDark ? '#0B0F19' : '#F2F4F7';
  const card = isDark ? '#131A29' : '#FFFFFF';
  const rowBg = isDark ? '#1C2538' : '#F8FAFC';
  const ink = isDark ? '#F9FAFB' : '#101828';
  const muted = isDark ? '#98A2B3' : '#667085';
  const border = isDark ? '#232D42' : '#E4E7EC';
  const blue = isDark ? '#3B82F6' : '#2563EB';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const drawRoundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Main rounded card
  const pad = 56;
  drawRoundRect(pad, pad, W - pad * 2, H - pad * 2, 36);
  ctx.fillStyle = card;
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.stroke();

  let y = pad + 78;

  // Brand + Issue Pill
  ctx.fillStyle = blue;
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText(`DAILY #${String(dayNumber).padStart(3, '0')}  ·  ${dayKey}`, pad + 56, y);

  if (streak > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#F59E0B';
    ctx.font = '700 24px "Inter", sans-serif';
    ctx.fillText(`🔥 ${streak}-Day Streak`, W - pad - 56, y);
    ctx.textAlign = 'left';
  }

  y += 66;
  ctx.fillStyle = ink;
  ctx.font = '800 60px "Outfit", "Inter", sans-serif';
  ctx.fillText('Rent or Delulu', pad + 56, y);

  // Score hero box
  y += 42;
  drawRoundRect(pad + 56, y, W - (pad + 56) * 2, 180, 24);
  ctx.fillStyle = rowBg;
  ctx.fill();

  ctx.fillStyle = ink;
  ctx.font = '800 76px "Outfit", "Inter", sans-serif';
  ctx.fillText(totalScore.toLocaleString(), pad + 92, y + 96);

  const sw = ctx.measureText(totalScore.toLocaleString()).width;
  ctx.fillStyle = muted;
  ctx.font = '600 32px "Inter", sans-serif';
  ctx.fillText('/ 5,000', pad + 108 + sw, y + 92);

  const rank = getOverallRank(totalScore);
  ctx.fillStyle = blue;
  ctx.font = '700 28px "Inter", sans-serif';
  ctx.fillText(rank, pad + 92, y + 146);

  if (noHints) {
    ctx.textAlign = 'right';
    ctx.fillStyle = '#16A34A';
    ctx.font = '700 22px "Inter", sans-serif';
    ctx.fillText('★ No Hints Used', W - pad - 92, y + 144);
    ctx.textAlign = 'left';
  }

  // Round rows
  y += 224;
  const tierColors: Record<string, string> = {
    'spot-on': '#16A34A',
    close: '#0284C7',
    mild: '#D97706',
    delulu: '#E11D48'
  };

  results.forEach((r, idx) => {
    const ry = y + idx * 124;
    drawRoundRect(pad + 56, ry, W - (pad + 56) * 2, 106, 20);
    ctx.fillStyle = rowBg;
    ctx.fill();

    const col = tierColors[r.evalData.tier] || blue;
    drawRoundRect(pad + 74, ry + 26, 10, 54, 5);
    ctx.fillStyle = col;
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.font = '700 26px "Inter", sans-serif';
    ctx.fillText(`${idx + 1}. ${r.city}, ${r.country}`, pad + 104, ry + 45);

    ctx.fillStyle = muted;
    ctx.font = '500 21px "Inter", sans-serif';
    const gStr = formatMoney(r.guess, r.currency, currencies, true);
    const aStr = formatMoney(r.actualRent, r.currency, currencies, true);
    ctx.fillText(`Guessed ${gStr}  ·  Actual ${aStr}`, pad + 104, ry + 80);

    ctx.textAlign = 'right';
    ctx.fillStyle = col;
    ctx.font = '800 30px "Outfit", "Inter", sans-serif';
    ctx.fillText(`+${r.evalData.points}`, W - pad - 86, ry + 48);
    ctx.fillStyle = muted;
    ctx.font = '600 19px "Inter", sans-serif';
    ctx.fillText(r.evalData.verdict, W - pad - 86, ry + 80);
    ctx.textAlign = 'left';
  });

  // Footer
  const fy = H - pad - 52;
  const host = typeof window !== 'undefined' ? window.location.host : 'rent-or-delulu.pages.dev';
  ctx.fillStyle = ink;
  ctx.font = '700 24px "Inter", sans-serif';
  ctx.fillText(`Play daily at ${host}`, pad + 56, fy);

  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '500 21px "Inter", sans-serif';
  ctx.fillText('52 Countries · Free to Play', W - pad - 56, fy);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `rent-or-delulu-${dayNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
