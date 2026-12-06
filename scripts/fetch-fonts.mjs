// Downloads the Fontshare fonts into public/fonts/ before dev and build.
// The ITF Free Font License allows self-hosting on our own site but not sharing the files through a repository,
// so the .woff2 files are gitignored and fetched here. Files are used exactly as Fontshare ships them.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

const OUT = new URL('../public/fonts/', import.meta.url);
const FONTS = [
  { family: 'general-sans', file: 'GeneralSans-Variable.woff2' },
  { family: 'clash-display', file: 'ClashDisplay-Bold.woff2' },
];

// Minimal zip reader: find the entry in the central directory, inflate it.
function unzipEntry(zip, name) {
  let eocd = zip.length - 22;
  while (eocd >= 0 && zip.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('not a zip file');
  let p = zip.readUInt32LE(eocd + 16);
  const count = zip.readUInt16LE(eocd + 10);
  for (let i = 0; i < count; i++) {
    const method = zip.readUInt16LE(p + 10);
    const size = zip.readUInt32LE(p + 20);
    const nameLen = zip.readUInt16LE(p + 28);
    const extraLen = zip.readUInt16LE(p + 30);
    const commentLen = zip.readUInt16LE(p + 32);
    const local = zip.readUInt32LE(p + 42);
    const entry = zip.toString('utf8', p + 46, p + 46 + nameLen);
    if (entry.endsWith(`/WEB/fonts/${name}`)) {
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      if (method === 0) return data;
      if (method === 8) return inflateRawSync(data);
      throw new Error(`unsupported zip method ${method}`);
    }
    p += 46 + nameLen + extraLen + commentLen;
  }
  throw new Error(`${name} not found in zip`);
}

mkdirSync(OUT, { recursive: true });
for (const { family, file } of FONTS) {
  const target = new URL(file, OUT);
  if (existsSync(target)) continue;
  const res = await fetch(`https://api.fontshare.com/v2/fonts/download/${family}`);
  if (!res.ok) throw new Error(`Fontshare ${family}: HTTP ${res.status}`);
  writeFileSync(target, unzipEntry(Buffer.from(await res.arrayBuffer()), file));
  console.log(`fonts: fetched ${file}`);
}
