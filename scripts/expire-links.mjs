// 古い月のカレンダーから、配信・アーカイブのリンクを消すスクリプト。
// 残すのは当月と前月の分だけ。例: 11月のカレンダーは、日本時間の1月1日以降の実行でリンクが消える。
// 消すのはこのページのリンクだけで、Vimeo や YouTube の動画には触らない。
//
// 使い方:
//   node scripts/expire-links.mjs            期限が過ぎていればリンクを消す
//   node scripts/expire-links.mjs --dry-run  書き換えずに結果だけ表示
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = new URL('../index.html', import.meta.url);
const html = readFileSync(FILE, 'utf8');

// カレンダーの年月を index.html の new Date(YYYY,M,1) から読む（M は 0 始まり）
const ym = html.match(/first\s*=\s*new Date\((\d{4}),\s*(\d{1,2}),\s*1\)/);
if (!ym) { console.error('::error::カレンダーの年月が見つかりません'); process.exit(1); }
const year = Number(ym[1]), month = Number(ym[2]);

const expires = Date.UTC(year, month + 2, 1, -9); // 翌々月1日 0:00（日本時間）
if (Date.now() < expires) {
  console.log(`${year}年${month + 1}月のリンクはまだ残します`);
  process.exit(0);
}

let removed = 0;
const out = html.replace(/^\s*\{d:\d+,time:"[^\n]*$/gm, line =>
  line.replace(/,(?:url|arc):"[^"]*"/g, () => { removed++; return ''; }));
if (removed && !process.argv.includes('--dry-run')) writeFileSync(FILE, out);
console.log(`${year}年${month + 1}月のリンクを ${removed} 件消しました`);
