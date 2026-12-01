import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TARGET_DIRS = [path.join(ROOT, 'src'), path.join(ROOT, 'index.html')];

// Unicode emoji & pictograph ranges (excluding standard Arabic script, punctuation, and symbols)
const EMOJI_REGEX =
  /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/gu;

const KNOWN_OCR_ARTIFACTS = [
  'استفجرت',
  'تؤذوا الأمانات',
  'الصرّاء',
  'الملبكة',
  'وعيّك',
  'النبي به',
  'ابن مسعود له',
  'تغلبوا الطاغوت',
  'واجتلبوا الطاغوت',
  'ليتلوكم',
  'لكسوب',
  'على منايرة',
];

function walkFiles(entry) {
  const stat = fs.statSync(entry);
  if (stat.isFile()) return [entry];
  const files = [];
  for (const name of fs.readdirSync(entry)) {
    files.push(...walkFiles(path.join(entry, name)));
  }
  return files;
}

const files = TARGET_DIRS.flatMap(walkFiles).filter((f) =>
  /\.(ts|tsx|css|html)$/.test(f)
);

let hasErrors = false;

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const emojiMatches = content.match(EMOJI_REGEX);
  if (emojiMatches) {
    console.error(`EMOJI FOUND in ${path.relative(ROOT, file)}: ${emojiMatches.join(' ')}`);
    hasErrors = true;
  }
  if (file.includes(`${path.sep}data${path.sep}`)) {
    for (const bad of KNOWN_OCR_ARTIFACTS) {
      if (content.includes(bad)) {
        console.error(`OCR ARTIFACT "${bad}" in ${path.relative(ROOT, file)}`);
        hasErrors = true;
      }
    }
  }
}

// Check question counts per chapter
for (let ch = 1; ch <= 5; ch++) {
  const qFile = path.join(ROOT, 'src', 'data', 'questions', `ch${ch}.ts`);
  const text = fs.readFileSync(qFile, 'utf8');
  const ids = text.match(/id:\s*['"]ch\d+-q\d+['"]/g) ?? [];
  console.log(`Chapter ${ch}: ${ids.length} essay questions`);
  if (ids.length < 20) {
    console.error(`Chapter ${ch} has fewer than 20 questions (${ids.length})`);
    hasErrors = true;
  }
}

if (hasErrors) {
  process.exit(1);
}
console.log('Audit passed: 0 emojis, 0 OCR artifacts, all 5 chapters >= 20 essay questions.');

