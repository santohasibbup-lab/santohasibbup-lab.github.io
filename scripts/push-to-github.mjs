import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const REPO = 'santohasibbup-lab/santohasibbup-lab.github.io';
const BRANCH = 'main';
const GH_CANDIDATES = [
  'C:\\Users\\20240197\\.gemini\\config\\plugins\\github\\skills\\github\\scripts\\gh.cmd',
  'gh',
];

function findGh() {
  for (const c of GH_CANDIDATES) {
    if (c === 'gh' || fs.existsSync(c)) return c;
  }
  return 'gh';
}

const GH = findGh();

function sleepSync(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    // brief synchronous backoff without external dependencies
  }
}

function ghApi(endpoint, { method = 'GET', body = null, retries = 3 } = {}) {
  const args = ['api'];
  if (method !== 'GET') args.push('-X', method);
  args.push(endpoint);
  let tmpFile = null;
  try {
    if (body !== null) {
      tmpFile = path.join(os.tmpdir(), `gh-body-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.json`);
      fs.writeFileSync(tmpFile, JSON.stringify(body), 'utf-8');
      args.push('--input', tmpFile);
    }
    let lastErr = null;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        const raw = execFileSync(GH, args, {
          encoding: 'utf-8',
          maxBuffer: 40 * 1024 * 1024,
          shell: process.platform === 'win32',
        });
        return raw.trim() ? JSON.parse(raw) : null;
      } catch (err) {
        lastErr = err;
        if (attempt < retries) {
          const waitMs = 1500 * Math.pow(2, attempt - 1);
          console.warn(`gh api retry ${attempt}/${retries} for ${method} ${endpoint} in ${waitMs}ms...`);
          sleepSync(waitMs);
        }
      }
    }
    throw lastErr;
  } finally {
    if (tmpFile && fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
  }
}

function gitBlobSha1(buf) {
  const header = Buffer.from(`blob ${buf.byteLength}\0`, 'utf-8');
  return crypto.createHash('sha1').update(header).update(buf).digest('hex');
}

const IGNORE_DIRS = new Set([
  '.git',
  'node_modules',
  'dist',
  '.astro',
  '.cache',
  '.shots',
  '.jury',
  'logs',
]);

// Skip regenerable exports/catalog mirrors because GitHub Actions rebuilds them before deploy
const IGNORE_REL_PREFIXES = [
  'storage/vault/',
  'storage/catalog/',
  'public/exports/',
  'scripts/sources/',
];

const MANAGED_DELETE_PREFIXES = [
  'data/',
  'public/pdfs/',
  'src/',
  'pipeline/',
  'scripts/',
  'tests/',
];

function shouldIgnoreFile(relPosix) {
  for (const p of IGNORE_REL_PREFIXES) {
    if (relPosix.startsWith(p)) return true;
  }
  const base = path.posix.basename(relPosix);
  if (base === '.env') return true;
  if (base.startsWith('.env.') && base !== '.env.example') return true;
  if (base.endsWith('.log')) return true;
  if (base === '.DS_Store' || base === 'Thumbs.db') return true;
  return false;
}

function walkWorkspace(root, rel = '') {
  const out = [];
  const fullDir = rel ? path.join(root, rel) : root;
  for (const entry of fs.readdirSync(fullDir, { withFileTypes: true })) {
    const childRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      if (IGNORE_REL_PREFIXES.includes(`${childRel}/`)) continue;
      out.push(...walkWorkspace(root, childRel));
    } else if (entry.isFile()) {
      if (shouldIgnoreFile(childRel)) continue;
      out.push(childRel);
    }
  }
  return out;
}

function isManagedForDeletion(relPosix) {
  if (shouldIgnoreFile(relPosix)) return false;
  return MANAGED_DELETE_PREFIXES.some((prefix) => relPosix.startsWith(prefix));
}

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const msgIdx = args.indexOf('--message');
  const message =
    msgIdx !== -1 && args[msgIdx + 1]
      ? args[msgIdx + 1]
      : `feat: sync live BB/BFIU official circular archive (${new Date().toISOString().slice(0, 10)})`;

  const root = process.cwd();
  console.log(`Target repo: ${REPO} (${BRANCH})`);

  const ref = ghApi(`repos/${REPO}/git/ref/heads/${BRANCH}`);
  const headCommitSha = ref.object.sha;
  const commit = ghApi(`repos/${REPO}/git/commits/${headCommitSha}`);
  const baseTreeSha = commit.tree.sha;
  const remoteTree = ghApi(`repos/${REPO}/git/trees/${baseTreeSha}?recursive=1`);

  const remoteMap = new Map();
  for (const item of remoteTree.tree || []) {
    if (item.type === 'blob') remoteMap.set(item.path, item.sha);
  }
  console.log(`Remote HEAD: ${headCommitSha.slice(0, 7)} (${remoteMap.size} files)`);

  const localFiles = walkWorkspace(root).sort();
  const localSet = new Set(localFiles);
  const changed = [];
  let totalBytes = 0;

  for (const rel of localFiles) {
    const full = path.join(root, rel);
    const buf = fs.readFileSync(full);
    const sha = gitBlobSha1(buf);
    if (remoteMap.get(rel) === sha) continue;
    changed.push({ rel, full, sha, size: buf.byteLength });
    totalBytes += buf.byteLength;
  }

  const deletions = [];
  for (const remotePath of remoteMap.keys()) {
    if (!localSet.has(remotePath) && isManagedForDeletion(remotePath)) {
      deletions.push(remotePath);
    }
  }
  deletions.sort();

  console.log(
    `Local files: ${localFiles.length} | New/modified: ${changed.length} (${(totalBytes / 1024 / 1024).toFixed(2)} MB) | Deleted: ${deletions.length}`
  );

  if (changed.length === 0 && deletions.length === 0) {
    console.log('Nothing to push; remote is up to date.');
    return;
  }

  if (dryRun) {
    for (const c of changed.slice(0, 30)) {
      console.log(`  ${remoteMap.has(c.rel) ? 'MOD' : 'NEW'} ${c.rel} (${(c.size / 1024).toFixed(1)} KB)`);
    }
    if (changed.length > 30) console.log(`  ...and ${changed.length - 30} more new/modified file(s)`);
    for (const d of deletions.slice(0, 30)) {
      console.log(`  DEL ${d}`);
    }
    if (deletions.length > 30) console.log(`  ...and ${deletions.length - 30} more deletion(s)`);
    return;
  }

  const treeEntries = [];
  const uploadedBySha = new Map();
  let uploaded = 0;
  let reused = 0;
  for (const c of changed) {
    let blobSha = uploadedBySha.get(c.sha);
    if (blobSha) {
      reused++;
    } else {
      const buf = fs.readFileSync(c.full);
      const blob = ghApi(`repos/${REPO}/git/blobs`, {
        method: 'POST',
        body: { content: buf.toString('base64'), encoding: 'base64' },
      });
      if (!blob?.sha) {
        throw new Error(`Failed to upload blob for ${c.rel}`);
      }
      blobSha = blob.sha;
      uploadedBySha.set(c.sha, blobSha);
      uploaded++;
      if (uploaded % 25 === 0) {
        console.log(`Uploaded ${uploaded} unique blobs (${reused} reused)...`);
      }
    }
    treeEntries.push({
      path: c.rel,
      mode: '100644',
      type: 'blob',
      sha: blobSha,
    });
  }

  for (const delPath of deletions) {
    treeEntries.push({
      path: delPath,
      mode: '100644',
      type: 'blob',
      sha: null,
    });
  }
  console.log(
    `Uploaded ${uploaded} unique blobs total (${reused} reused). Applying ${deletions.length} deletion(s).`
  );

  // Create tree(s) referencing base_tree in chunks of 250 entries
  let currentTreeSha = baseTreeSha;
  const CHUNK = 250;
  for (let i = 0; i < treeEntries.length; i += CHUNK) {
    const slice = treeEntries.slice(i, i + CHUNK);
    const nextTree = ghApi(`repos/${REPO}/git/trees`, {
      method: 'POST',
      body: { base_tree: currentTreeSha, tree: slice },
    });
    currentTreeSha = nextTree.sha;
  }

  const newCommit = ghApi(`repos/${REPO}/git/commits`, {
    method: 'POST',
    body: {
      message,
      tree: currentTreeSha,
      parents: [headCommitSha],
    },
  });

  ghApi(`repos/${REPO}/git/refs/heads/${BRANCH}`, {
    method: 'PATCH',
    body: { sha: newCommit.sha, force: false },
  });

  console.log(`PUSHED ${newCommit.sha.slice(0, 7)} to https://github.com/${REPO}/commit/${newCommit.sha}`);
}

main();
