/* Liệt kê mọi câu cần đọc -> audio/list.tsv và audio/manifest.json */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const root = path.join(__dirname, '..');
global.window = global;
const C = require(path.join(root, 'js/content.js'));
global.ART = {};
require(path.join(root, 'js/lessons.js'));

const texts = [];
Object.values(global.LESSONS).forEach((steps) => steps.forEach((s) => texts.push(s.say)));
C.ALL.forEach((q) => { texts.push(C.ask(q)); texts.push(C.explain(q).join(' ')); });
C.TOPICS.forEach((t) => texts.push(t.tip));
Object.values(C.PHRASES).forEach((p) => (Array.isArray(p) ? texts.push(...p) : texts.push(p)));

/* Sửa chữ mà giọng Linh (macOS) đọc sai. Chỉ áp dụng cho bản đọc, không đổi chữ hiển thị.
   - "bé" bị đọc thành "bớ" -> viết "béé" thì đọc đúng "bé" (đã nghe lại bằng Whisper). */
const TTS_FIX = [[/(^|[^\p{L}])([Bb])é(?![\p{L}])/gu, '$1$2éé']];
const forTts = (t) => TTS_FIX.reduce((acc, [re, to]) => acc.replace(re, to), t);

const manifest = {};
const rows = [];
texts.forEach((t) => {
  const spoken = C.speak(t);
  if (!spoken || manifest[spoken]) return;
  const tts = forTts(spoken);
  const file = crypto.createHash('md5').update(tts).digest('hex').slice(0, 12) + '.mp3';
  manifest[spoken] = file;
  rows.push(`${file}\t${tts}`);
});
fs.mkdirSync(path.join(root, 'audio'), { recursive: true });
fs.writeFileSync(path.join(root, 'audio/manifest.json'), JSON.stringify(manifest));
fs.writeFileSync(path.join(root, 'audio/manifest.js'), 'window.AUDIO_MANIFEST = ' + JSON.stringify(manifest) + ';\n');
fs.writeFileSync(path.join(root, 'tools/list.tsv'), rows.join('\n') + '\n');
console.log(rows.length, 'clips');
