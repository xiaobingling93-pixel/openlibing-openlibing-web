
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ------------------ 参数 ------------------
const root    = process.argv[2] || process.cwd();
const doBak   = true;
// -----------------------------------------

const walk = (dir) => {
  const stat = fs.statSync(dir);
  if (stat.isFile()) return [dir];
  return fs.readdirSync(dir).flatMap(n => walk(path.join(dir, n)));
};

const cleanBlock = (text) =>
  text.split(/\r?\n/).filter(l => !/^\s*\/\/.*/.test(l)).join('\n');

const cleanVue = (content) =>
  content.replace(
    /(<style[^>]*lang=["'](scss|less)["'][^>]*>)([\s\S]*?)(<\/style>)/gi,
    (_, open, __, body, close) => {
      const cleaned = body
        .split(/\r?\n/)
        .filter(l => !/^\s*\/\/.*/.test(l))   // 同样改这里
        .join('\n');
      return open + cleaned + close;
    }
  );

console.log('Start cleaning // comments in', root);
try {
  walk(root)
    .filter(f => /\.(scss|less)$/i.test(f) || /\.vue$/i.test(f))
    .forEach(file => {
      const raw = fs.readFileSync(file, 'utf8');
      const out = /\.vue$/i.test(file) ? cleanVue(raw) : cleanBlock(raw);
      if (raw === out) return;
      if (doBak) fs.writeFileSync(file + '.bak', raw);
      fs.writeFileSync(file, out, 'utf8');
      console.log('✔', path.relative(process.cwd(), file));
    });
  console.log('Done.');
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}
