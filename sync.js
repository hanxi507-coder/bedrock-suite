/* 把四个单文件站点同步进 suite 的 pages/ 目录
   用法：
     node sync.js                 # 默认去本目录的同级目录里找四个源站
     node sync.js ../my-sites     # 或指定源站根目录
     SUITE_SRC=/path/to/sites node sync.js
   只复制构建产物 index.html 与它运行时需要的图片，不改源文件。 */
const fs = require('fs');

/* 同步进来的页面位于 pages/ 下，图标与 manifest 都在仓库根，故用 ../ 前缀。 */
const SUITE_ICON_TAGS = [
  '<link rel="icon" href="../icons/favicon.ico" sizes="any">',
  '<link rel="icon" type="image/png" sizes="32x32" href="../icons/icon-32.png">',
  '<link rel="icon" type="image/png" sizes="192x192" href="../icons/icon-192.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="../icons/icon-180.png">',
  '<link rel="icon" type="image/svg+xml" href="../icons/favicon-light.svg" media="(prefers-color-scheme: light)">',
  '<link rel="icon" type="image/svg+xml" href="../icons/favicon-dark.svg" media="(prefers-color-scheme: dark)">',
  '<meta name="theme-color" content="#09090B">',
].join('\n');

function withIcons(html) {
  if (/rel="icon"/.test(html)) return html;
  const m = html.match(/<meta charset="[^"]*">/i);
  if (m) return html.replace(m[0], m[0] + '\n' + SUITE_ICON_TAGS);
  return html.replace(/<head([^>]*)>/i, '<head$1>\n' + SUITE_ICON_TAGS);
}
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const OUT = path.join(ROOT, 'pages');
// 源站根目录：命令行参数 > 环境变量 > 本目录的上一级（即四个源站与本仓库同级）
const SRC_ROOT = path.resolve(process.argv[2] || process.env.SUITE_SRC || path.join(ROOT, '..'));

const SITES = [
  { key: 'anim',  dir: 'bedrock-anim-lab',   label: '动画叠加', desc: '资源包 animations/*.json 叠加台' },
  { key: 'geo',   dir: 'bedrock-geo-lab',    label: '几何结构', desc: '.geo.json 骨骼树 / 结构图 / UV / 检查' },
  { key: 'query', dir: 'bedrock-anim-query', label: '动画查询', desc: '按骨骼 / 动画名 / Molang 查谁写了它' },
  { key: 'ctrl',  dir: 'bedrock-ctrl-lab',   label: '控制器',   desc: '动画控制器状态机与转移条件' },
];

fs.mkdirSync(OUT, { recursive: true });
console.log('源站根目录  ' + SRC_ROOT + '\n');

const manifest = [];
let fail = 0;

for (const site of SITES) {
  const src = path.join(SRC_ROOT, site.dir, 'index.html');
  if (!fs.existsSync(src)) {
    console.error('MISS  ' + site.key + '  ' + src);
    fail++;
    continue;
  }
  const buf = fs.readFileSync(src);
  const dest = path.join(OUT, site.key + '.html');
  const outBuf = Buffer.from(withIcons(buf.toString('utf8')), 'utf8');
  fs.writeFileSync(dest, outBuf);

  const text = buf.toString('utf8');
  const title = (text.match(/<title>([^<]*)<\/title>/) || [, ''])[1];
  // 状态栏里的构建戳，例如 “构建 11-30 14:28”
  const built = (text.match(/构建\s*(\d{2}-\d{2}\s+\d{2}:\d{2})/) || [, ''])[1];
  const sha = crypto.createHash('sha1').update(outBuf).digest('hex').slice(0, 8);

  manifest.push({
    key: site.key, label: site.label, desc: site.desc,
    page: 'pages/' + site.key + '.html',
    title, built, bytes: outBuf.length, sha,
  });
  console.log(`ok    ${site.key.padEnd(5)} ${(outBuf.length / 1024).toFixed(0).padStart(4)} KB  ${(built || '-').padEnd(12)} ${sha}  ${title}`);
}

// 外壳自己的构建戳：写进 index.html，给 iframe 地址加 ?v=（页面内容变了才会变）
const stamp = crypto.createHash('sha1').update(manifest.map(m => m.sha).join('')).digest('hex').slice(0, 10);
const shellPath = path.join(ROOT, 'index.html');
if (fs.existsSync(shellPath)) {
  const shell = fs.readFileSync(shellPath, 'utf8');
  const next = shell.replace(/window\.__SUITE_V__\s*=\s*'[^']*'/, "window.__SUITE_V__ = '" + stamp + "'");
  if (next !== shell) { fs.writeFileSync(shellPath, next); console.log('\n外壳版本戳 → ' + stamp); }
}

// 供外壳的「关于」读取（可选）
fs.writeFileSync(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log(`\nmanifest → pages/manifest.json  (${manifest.length}/${SITES.length})`);
if (fail) { console.error(`${fail} 个站点缺失`); process.exitCode = 1; }
