import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');

function walkHtml(dir: string): string[] {
  const files: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walkHtml(full));
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(full);
  }
  return files;
}

function targetExists(rawUrl: string): boolean {
  const clean = rawUrl.split('#')[0].split('?')[0];
  if (!clean || clean === '/') {
    return fs.existsSync(path.join(distDir, 'index.html'));
  }
  const rel = clean.replace(/^\/+/, '');
  const exact = path.join(distDir, rel);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return true;
  if (fs.existsSync(path.join(exact, 'index.html'))) return true;
  if (fs.existsSync(`${exact}.html`)) return true;
  return false;
}

function main() {
  if (!fs.existsSync(distDir)) {
    console.error('dist/ directory not found. Run "npm run build" first.');
    process.exit(1);
  }

  const htmlFiles = walkHtml(distDir);
  const broken: Array<{ page: string; ref: string }> = [];
  const attrRe = /(?:href|src)=["']([^"']+)["']/gi;
  let checked = 0;

  for (const file of htmlFiles) {
    const relPage = path.relative(distDir, file);
    const content = fs
      .readFileSync(file, 'utf-8')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    let match: RegExpExecArray | null;
    while ((match = attrRe.exec(content)) !== null) {
      const url = match[1].trim();
      if (
        !url ||
        url.startsWith('http://') ||
        url.startsWith('https://') ||
        url.startsWith('mailto:') ||
        url.startsWith('tel:') ||
        url.startsWith('data:') ||
        url.startsWith('javascript:') ||
        url.startsWith('#')
      ) {
        continue;
      }
      checked++;
      if (!targetExists(url)) {
        broken.push({ page: relPage, ref: url });
      }
    }
  }

  if (broken.length > 0) {
    console.error(`Found ${broken.length} broken internal link(s) across ${htmlFiles.length} HTML file(s):`);
    for (const b of broken) {
      console.error(`  ${b.page} -> ${b.ref}`);
    }
    process.exit(1);
  }

  console.log(`Link check PASSED: ${checked} internal link(s) checked across ${htmlFiles.length} HTML page(s), 0 broken.`);
}

main();
