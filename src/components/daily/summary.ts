import { File, Directory } from 'expo-file-system';
import * as Print from 'expo-print';
import { Platform } from 'react-native';
import { MOODS } from '@/data/lists';
import { cycleInfo } from '@/lib/cycle';
import { fmtLong, fmtShort, type ISODate, parts, plural } from '@/lib/dates';
import { device } from '@/services/device';
import { topSymptoms } from '@/state/selectors';
import type { AppState } from '@/state/types';
import { summaryStart } from './patterns';

export interface SummaryChoice { months: number; cycle: boolean; symptoms: boolean; mood: boolean }
export interface Summary { range: string; name: string; stats: [value: string, label: string][]; periods: string[]; rows: [label: string, value: string][] }

/** Everything on the page, from her own logs. The preview and the PDF both use it. */
export function buildSummary(s: AppState, c: ReturnType<typeof cycleInfo>, today: ISODate, pick: SummaryChoice): Summary {
  const from = summaryStart(today, pick.months);
  const periods = s.periods.filter((p) => p.start >= from && p.start <= today).sort((a, b) => b.start.localeCompare(a.start));
  const moods = Object.entries(s.logs).filter(([d]) => d >= from && d <= today).map(([, l]) => l.mood);
  return {
    range: `${fmtShort(from)}${parts(from).y === parts(today).y ? '' : ` ${parts(from).y}`} to ${fmtShort(today)} ${parts(today).y}`,
    name: s.profile.name,
    stats: pick.cycle && c.hasData ? [[String(c.length), 'day cycle'], [String(c.periodLength), 'day period'], [String(periods.length), periods.length === 1 ? 'cycle' : 'cycles']] : [],
    periods: pick.cycle ? periods.map((p) => `${fmtLong(p.start)}${p.end ? ` to ${fmtLong(p.end)}` : ''}`) : [],
    rows: [
      ...(pick.symptoms ? topSymptoms(s.logs, from).map(([x, n]): [string, string] => [x, plural(n, 'day')]) : []),
      ...(pick.mood ? MOODS.map((m): [string, number] => [`Mood: ${m.toLowerCase()}`, moods.filter((x) => x === m).length]).filter(([, n]) => n).map(([m, n]): [string, string] => [m, plural(n, 'day')]) : []),
    ],
  };
}

const safe = (t: string) => t.replace(/[&<>"]/g, (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[x]!);
export function summaryHtml(d: Summary) {
  return `<!doctype html><meta charset="utf-8"><style>body{font:14px/20px sans-serif;color:#2B174B;margin:40px}h1{font-size:22px}table{width:100%;border-collapse:collapse}td{border-top:1px solid #DCCEFA;padding:8px 0}td+td{text-align:right;font-weight:700}.s{display:inline-block;margin-right:48px}.s b{display:block;font-size:32px;line-height:38px;font-weight:300}</style>
<p>Femi9, ${safe(d.range)}</p><h1>Activity summary, ${safe(d.name)}</h1><p>Made by ${safe(d.name)} from her own logs. Not a medical report.</p>
<p>${d.stats.map(([v, l]) => `<span class="s"><b>${v}</b>${l}</span>`).join('')}</p>
<table>${d.rows.map(([l, v]) => `<tr><td>${safe(l)}</td><td>${v}</td></tr>`).join('')}</table>
${d.periods.length ? `<h2>Period dates</h2>${d.periods.map((p) => `<p>${p}</p>`).join('')}` : ''}`;
}

/**
 * Android lets her pick a folder. iPhone's share sheet has "Save to Files", and a browser's print window has "Save as PDF".
 * False when she closed the folder picker without choosing one.
 */
export async function saveSummary(html: string): Promise<boolean> {
  if (Platform.OS !== 'android') { await device.sharePdf(html); return Platform.OS === 'web'; }
  let folder: Directory;
  try { folder = await Directory.pickDirectoryAsync(); } catch { return false; }
  const { uri } = await Print.printToFileAsync({ html });
  const made = new File(uri);
  folder.createFile('Femi9 activity summary', 'application/pdf').write(await made.bytes());
  made.delete();
  return true;
}
