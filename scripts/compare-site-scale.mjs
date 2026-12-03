import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const directory = process.argv[2] || "site-scale";
const read = phase => readFile(join(directory, phase, "measurements.json"), "utf8").then(JSON.parse);
const [before, after] = await Promise.all([read("before"), read("after")]);
const key = row => `${row.width}/${row.name}`;
const baseline = new Map(before.map(row => [key(row), row]));
assert.equal(baseline.size, after.length);
const rows = after.map(row => {
  const previous = baseline.get(key(row));
  assert.ok(previous, `Missing baseline for ${key(row)}`);
  return { ...row, before: previous };
});

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const change = (a, b) => a == null || b == null ? "—" : `${a} → ${b}`;
const pages = [...new Set(rows.map(row => row.name))];
const widths = [...new Set(rows.map(row => row.width))];
const option = value => `<option>${escape(value)}</option>`;
const table = rows.map(row => `
 <tr>
  <th scope="row"><button type="button" data-page="${escape(row.name)}" data-width="${row.width}">${escape(row.name)}</button></th>
  <td>${row.width}</td><td>${change(row.before.h1?.font,row.h1?.font)}</td>
  <td>${change(row.before.header?.height,row.header?.height)}</td>
  <td>${change(row.before.pageHeight,row.pageHeight)}</td>
  <td>${row.overflow}</td>
 </tr>`).join("");

await writeFile(join(directory, "index.html"), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Almanac before and after</title>
<style>
 body{margin:0;background:#faf9f6;color:#15263b;font:16px/1.5 system-ui,sans-serif}
 main{max-width:1280px;margin:auto;padding:24px} h1,h2{line-height:1.15} h1{font-size:2rem}
 .controls,.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
 select{display:block;min-height:44px;width:100%;margin-top:4px;font:inherit}
 figure{margin:0;min-width:0} img{display:block;width:100%;height:auto;border:1px solid #d9d5c9}
 figcaption{margin:12px 0} a,button{color:#1835c4} button{font:inherit;cursor:pointer}
 .table{overflow:auto} table{border-collapse:collapse;width:100%;text-align:left} td,th{padding:8px;border-bottom:1px solid #d9d5c9}
 @media(max-width:640px){main{padding:16px}.pair{grid-template-columns:1fr}}
</style>
<main>
 <h1>Almanac before and after</h1>
 <p>Full-page Chromium screenshots at identical widths. Invoice and signed-in learner captures use synthetic data. Dimensions are in CSS pixels.</p>
 <div class="controls">
  <label>Viewport <select id="width" aria-label="Viewport">${widths.map(option).join("")}</select></label>
  <label>Page <select id="page" aria-label="Page">${pages.map(option).join("")}</select></label>
 </div>
 <p id="measurements" aria-live="polite"></p>
 <div class="pair">
  <figure><figcaption><a id="before-link">Before · full-size capture</a></figcaption><img id="before" alt="Baseline capture"></figure>
  <figure><figcaption><a id="after-link">After · full-size capture</a></figcaption><img id="after" alt="Refined capture"></figure>
 </div>
 <h2>Rendered measurements</h2>
 <div class="table"><table>
  <thead><tr><th>Page</th><th>Viewport</th><th>Title size</th><th>Navigation height</th><th>Page height</th><th>Overflow after</th></tr></thead>
  <tbody>${table}</tbody>
 </table></div>
</main>
<script>
const data = ${JSON.stringify(rows.map(({width,name,file,completeCards,card, gap,before, pageHeight}) =>
  ({width,name,file,completeCards,card,gap,pageHeight,before: {file: before.file, pageHeight: before.pageHeight}}))).replace(/</g,"\\u003c")};
const page = document.querySelector('#page');
const width = document.querySelector('#width');
function render() {
  const entry = data.find(item => item.name === page.value && item.width === Number(width.value));
  if (!entry) return;
  for (const phase of ['before','after']) {
    const file = phase + '/' + (phase === 'before' ? entry.before.file : entry.file);
    document.getElementById(phase).src = file;
    document.getElementById(phase + '-link').href = file;
  }
  const card = entry.completeCards ? ' · ' + entry.completeCards + ' complete course cards at ' + entry.card.width + ' × ' + entry.card.height + ' px with ' + entry.gap + ' px gaps' : '';
  document.querySelector('#measurements').textContent = 'Page height ' + entry.before.pageHeight + ' → ' + entry.pageHeight + ' px' + card;
}
page.addEventListener('change', render);
width.addEventListener('change', render);
document.querySelector('table').addEventListener('click', event => {
  const item = event.target.closest('button[data-page]');
  if (!item) return;
  page.value = item.dataset.page;
  width.value = item.dataset.width;
  render();
  document.querySelector('.controls').scrollIntoView();
});
width.value = '1440';
render();
</script>
</html>`);
console.log(`Compared ${rows.length} before and after pairs`);
