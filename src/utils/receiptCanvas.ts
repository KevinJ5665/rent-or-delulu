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

  const bg = isDark ? '#111312' : '#F4F3EF';
  const card = isDark ? '#181B19' : '#FAF9F6';
  const well = isDark ? '#212523' : '#EBE9E3';
  const ink = isDark ? '#EEEDE8' : '#181918';
  const muted = isDark ? '#9BA09A' : '#5E605D';
  const rule = isDark ? '#2E3330' : '#D8D5CD';
  const pine = isDark ? '#52A88A' : '#1B4D3E';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const pad = 56;
  const cw = W - pad * 2;
  const ch = H - pad * 2;

  // Flat card with crisp 2px border (no shadow, no colored left stripes)
  ctx.fillStyle = card;
  ctx.fillRect(pad, pad, cw, ch);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, pad, cw, ch);

  let y = pad + 78;

  ctx.fillStyle = pine;
  ctx.font = '600 22px "DM Sans", sans-serif';
  ctx.fillText(`DAILY EDITION #${String(dayNumber).padStart(3, '0')}  |  ${dayKey}`, pad + 56, y);

  if (streak > 0) {
    ctx.textAlign = 'right';
    ctx.fillStyle = muted;
    ctx.font = '600 22px "DM Sans", sans-serif';
    ctx.fillText(`${streak}-day streak`, W - pad - 56, y);
    ctx.textAlign = 'left';
  }

  y += 66;
  ctx.fillStyle = ink;
  ctx.font = '600 62px "Newsreader", Georgia, serif';
  ctx.fillText('Rent or Delulu', pad + 56, y);

  y += 40;
  ctx.fillStyle = well;
  ctx.fillRect(pad + 56, y, cw - 112, 174);
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad + 56, y, cw - 112, 174);

  ctx.fillStyle = ink;
  ctx.font = '700 72px "DM Sans", sans-serif';
  ctx.fillText(totalScore.toLocaleString(), pad + 90, y + 92);

  const sw = ctx.measureText(totalScore.toLocaleString()).width;
  ctx.fillStyle = muted;
  ctx.font = '500 30px "DM Sans", sans-serif';
  ctx.fillText('/ 5,000', pad + 106 + sw, y + 88);

  const rank = getOverallRank(totalScore);
  ctx.fillStyle = pine;
  ctx.font = '600 26px "DM Sans", sans-serif';
  ctx.fillText(rank, pad + 90, y + 140);

  if (noHints) {
    ctx.textAlign = 'right';
    ctx.fillStyle = muted;
    ctx.font = '600 21px "DM Sans", sans-serif';
    ctx.fillText('No clues used', W - pad - 90, y + 138);
    ctx.textAlign = 'left';
  }

  // Round breakdown table with horizontal hairline rules (no colored left stripe)
  y += 224;
  ctx.fillStyle = muted;
  ctx.font = '600 18px "DM Sans", sans-serif';
  ctx.fillText('ROUND SUMMARY', pad + 56, y);

  y += 22;
  ctx.strokeStyle = rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad + 56, y);
  ctx.lineTo(W - pad - 56, y);
  ctx.stroke();

  const tierText: Record<string, string> = {
    'spot-on': isDark ? '#8CD4AE' : '#1B5E3A',
    close: isDark ? '#9AC4E6' : '#234E70',
    mild: isDark ? '#E2BA82' : '#7D4C10',
    delulu: isDark ? '#E7A0A0' : '#942828'
  };

  results.forEach((r, idx) => {
    const ry = y + idx * 124;
    ctx.fillStyle = ink;
    ctx.font = '600 26px "DM Sans", sans-serif';
    ctx.fillText(`${idx + 1}. ${r.city}, ${r.country}`, pad + 56, ry + 48);

    ctx.fillStyle = muted;
    ctx.font = '400 21px "DM Sans", sans-serif';
    const gStr = formatMoney(r.guess, r.currency, currencies, true);
    const aStr = formatMoney(r.actualRent, r.currency, currencies, true);
    ctx.fillText(`Estimate ${gStr}  |  Actual ${aStr}`, pad + 56, ry + 86);

    ctx.textAlign = 'right';
    ctx.fillStyle = tierText[r.evalData.tier] || ink;
    ctx.font = '700 28px "DM Sans", sans-serif';
    ctx.fillText(`+${r.evalData.points}`, W - pad - 56, ry + 48);
    ctx.fillStyle = muted;
    ctx.font = '500 20px "DM Sans", sans-serif';
    ctx.fillText(r.evalData.verdict, W - pad - 56, ry + 86);
    ctx.textAlign = 'left';

    ctx.strokeStyle = rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad + 56, ry + 116);
    ctx.lineTo(W - pad - 56, ry + 116);
    ctx.stroke();
  });

  // Footer
  const fy = H - pad - 52;
  const host = typeof window !== 'undefined' ? window.location.host : 'rent-or-delulu.pages.dev';
  ctx.fillStyle = ink;
  ctx.font = '600 23px "DM Sans", sans-serif';
  ctx.fillText(host, pad + 56, fy);

  ctx.textAlign = 'right';
  ctx.fillStyle = muted;
  ctx.font = '400 21px "DM Sans", sans-serif';
  ctx.fillText('52 Countries | Daily Rent Game', W - pad - 56, fy);
  ctx.textAlign = 'left';

  const link = document.createElement('a');
  link.download = `rent-or-delulu-${dayNumber}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
