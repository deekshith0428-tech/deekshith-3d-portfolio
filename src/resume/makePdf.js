// Makes the ATS-friendly PDF from src/content/resume.js: one column, normal headings, real text.
// If there is too much text for one page it makes the letters a little smaller until it fits.
import { jsPDF } from 'jspdf'
import { SAMPLE } from '../content/profile.js'
import { resume as r, fileName } from '../content/resume.js'

const W = 595.28, H = 841.89, M = 46
const plain = (t) => String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-')
function draw(k) {
  const d = new jsPDF({ unit: 'pt', format: 'a4', compress: true }); let y = M + 14 * k
  const font = (size, bold) => { d.setFont('helvetica', bold ? 'bold' : 'normal'); d.setFontSize(size * k) }
  const para = (t, size = 10, x = M, bold = false, gap = 1.34) => { font(size, bold); for (const l of d.splitTextToSize(plain(t), W - M - x)) { d.text(l, x, y); y += size * k * gap } }
  const head = (t) => { y += 7 * k; font(12, true); d.text(t, M, y); y += 4.5 * k; d.setLineWidth(0.8); d.line(M, y, W - M, y); y += 13 * k }
  // a bold start followed by normal text, wrapped. Written line by line so a reader gets whole lines
  const mixed = (bold, rest) => {
    const b = plain(bold), words = plain(rest).split(' '), space = () => { font(10, false); return d.getTextWidth(' ') }; font(10, true); d.text(b, M, y); let x = M + d.getTextWidth(b) + space(), line = ''; font(10, false)
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x + d.getTextWidth(t) > W - M) { d.text(line, x, y); y += 13.4 * k; x = M; line = w } else line = t } d.text(line, x, y); y += 13.4 * k
  }
  const bullet = (t) => { font(10, false); const L = d.splitTextToSize(plain(t), W - M * 2 - 20); L.forEach((l, i) => { d.text(i ? l : `- ${l}`, i ? M + 13 : M + 8, y); y += 13.2 * k }) }
  font(21, true); d.text(plain(r.name), M, y); y += 17 * k; para(r.title, 11.5); y += 1 * k; para(r.contact.join(' | '), 9.6)
  head('Summary'); para(r.summary)
  head('Skills'); r.skills.forEach(([a, b]) => mixed(`${a}:`, b.join(', ')))
  head('Projects'); r.projects.forEach((p) => { mixed(p.name, `(${p.made.join(', ')})`); p.points.forEach(bullet); y += 3 * k })
  head('Education'); r.education.forEach((e) => { mixed(e.what, `| ${e.when}`); para([e.where, e.note].filter(Boolean).join('. ')); y += 2 * k })
  head('Achievements'); r.achievements.forEach(bullet)
  if (SAMPLE) { d.setTextColor('#b3200d'); d.setFont('helvetica', 'normal'); d.setFontSize(8.5); d.text('Sample resume. Change the details before you send it.', M, H - 22); d.setTextColor('#000000') }
  d.setProperties({ title: `${plain(r.name)}, resume`, author: plain(r.name), subject: plain(r.title), keywords: r.skills.flatMap((s) => s[1]).join(', ') })
  return { d, y }
}
export function makePdf() { let k = 1.06, o = draw(k); while (o.y > H - 36 && k > 0.72) { k -= 0.02; o = draw(k) } return o.d }
export async function savePdf() { makePdf().save(fileName) }
