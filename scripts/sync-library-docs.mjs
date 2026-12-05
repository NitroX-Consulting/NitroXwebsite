#!/usr/bin/env node
// @ts-check
/**
 * Copy the NitroX library's user documentation into this site.
 *
 *   node scripts/sync-library-docs.mjs <path-to-library-checkout> [--ref <git-ref>] [--label <name>] [--repo-url <url>]
 *
 * Runs in the deploy workflow (.github/workflows/deploy-pages.yml) against the PUBLIC
 * library repo named in library-docs.config.json. Run it by hand only to preview locally:
 * the output is gitignored and must never be committed — this site's repo is public, and
 * the library is not until launch.
 *
 * Reads docs/user/*.md from <ref> (default HEAD) of the library repository — from git,
 * not the working tree, so uncommitted edits never reach the site — and writes them to
 * src/content/library-docs/, replacing what is there:
 *   - README.md becomes index.md (the docs landing page);
 *   - `sourceFile` and `syncedFrom` are added to each file's front matter;
 *   - links between chapters (`curves.md#x`) become site URLs (/finance/open-source/docs/curves#x);
 *   - other relative links (`../../examples/...`) become GitHub URLs if --repo-url is given,
 *     and are reported otherwise.
 * --label names the ref in `syncedFrom` and in GitHub links (default: --ref, or the short SHA).
 * The library stays the source of truth.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

const DOCS_BASE = '/finance/open-source/docs';
const SRC_DIR = 'docs/user';
const OUT_DIR = join(process.cwd(), 'src', 'content', 'library-docs');

const args = process.argv.slice(2);
/** @param {string} name */
const opt = (name) => {
  const i = args.indexOf(name);
  if (i === -1) return undefined;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const ref = opt('--ref') ?? 'HEAD';
const label = opt('--label');
const repoUrl = opt('--repo-url')?.replace(/\/$/, '');
const lib = args[0];
if (!lib) {
  console.error('usage: node scripts/sync-library-docs.mjs <library-checkout> [--ref <git-ref>] [--label <name>] [--repo-url <url>]');
  process.exit(1);
}

/** @param {...string} a */
const git = (...a) => execFileSync('git', ['-C', lib, ...a], { encoding: 'utf8' });
const sha = git('rev-parse', '--short', ref).trim();
const refName = label ?? (ref === 'HEAD' ? sha : ref);
const syncedFrom = refName === sha ? sha : `${refName} (${sha})`;
const files = git('ls-tree', '--name-only', `${ref}:${SRC_DIR}`)
  .split('\n')
  .filter((f) => f.endsWith('.md'));
if (files.length === 0) {
  console.error(`No Markdown files in ${SRC_DIR} at ${ref}.`);
  process.exit(1);
}

/** @param {string} file */
const slugOf = (file) => (file === 'README.md' ? 'index' : file.replace(/\.md$/, ''));
/** @param {string} file */
const docUrl = (file) => (file === 'README.md' ? DOCS_BASE : `${DOCS_BASE}/${slugOf(file)}`);
/** @type {string[]} */
const unresolved = [];

/**
 * Rewrite relative Markdown link targets: `](target)` with no scheme, no leading slash or #.
 * @param {string} body
 * @param {string} file
 */
function rewriteLinks(body, file) {
  return body.replace(/\]\((?!https?:|mailto:|#|\/)([^)\s]+)\)/g, (/** @type {string} */ match, /** @type {string} */ target) => {
    const [path, hash = ''] = target.split('#');
    const anchor = hash ? `#${hash}` : '';
    if (!path.includes('/') && files.includes(path)) return `](${docUrl(path)}${anchor})`;
    const repoPath = posix.normalize(posix.join(SRC_DIR, path));
    if (repoUrl) return `](${repoUrl}/blob/${refName}/${repoPath}${anchor})`;
    unresolved.push(`${file}: ${target}`);
    return match;
  });
}

/**
 * Add sourceFile / syncedFrom to the YAML front matter (which every chapter must have).
 * @param {string} text
 * @param {string} file
 */
function withProvenance(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  if (!m) throw new Error(`${file}: missing YAML front matter (title, order, description).`);
  const extra = `sourceFile: ${JSON.stringify(file)}\nsyncedFrom: ${JSON.stringify(syncedFrom)}`;
  return `---\n${m[1]}\n${extra}\n---\n${rewriteLinks(text.slice(m[0].length), file)}`;
}

mkdirSync(OUT_DIR, { recursive: true });
for (const old of readdirSync(OUT_DIR).filter((f) => f.endsWith('.md'))) rmSync(join(OUT_DIR, old));
for (const file of files) {
  const text = git('show', `${ref}:${SRC_DIR}/${file}`);
  writeFileSync(join(OUT_DIR, `${slugOf(file)}.md`), withProvenance(text, file));
}

console.log(`Synced ${files.length} file(s) from ${lib} at ${syncedFrom} → src/content/library-docs/`);
if (unresolved.length) {
  console.warn(`\n${unresolved.length} link(s) point outside docs/user and were left as-is (pass --repo-url to turn them into GitHub links):`);
  for (const u of unresolved) console.warn(`  ${u}`);
}
