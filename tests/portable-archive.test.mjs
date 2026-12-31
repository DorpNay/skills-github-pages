import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createZip, readZip } from '../assets/js/portable-archive.mjs';

test('stored ZIP round-trips UTF-8 paths and nested files', () => {
  const source = new Map([
    ['aLandi/Chats/привет.json', '{"title":"Привет"}'],
    ['aLandi/Backups/backup.json', '{"version":1}'],
    ['aLandi/Offline-Core/README.txt', 'Reserved for Stage 2.']
  ]);
  const archive = createZip(source);
  const restored = readZip(archive);
  for (const [path, value] of source) assert.equal(new TextDecoder().decode(restored.get(path)), value);
  assert.ok(restored.has('aLandi/Chats/'));
  assert.ok(restored.has('aLandi/'));
});

test('ZIP creation rejects traversal and absolute paths', () => {
  assert.throws(() => createZip(new Map([['../outside.txt', 'x']])), /unsafe path/i);
  assert.throws(() => createZip(new Map([['/outside.txt', 'x']])), /invalid path/i);
});

test('ZIP reader rejects a corrupted entry checksum', () => {
  const path = 'aLandi/Backups/backup.json';
  const archive = createZip(new Map([[path, 'safe data']]));
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  let offset = 0, dataOffset = -1;
  while (offset + 30 < archive.length && view.getUint32(offset, true) === 0x04034b50) {
    const nameLength = view.getUint16(offset + 26, true);
    const extraLength = view.getUint16(offset + 28, true);
    const name = new TextDecoder().decode(archive.subarray(offset + 30, offset + 30 + nameLength));
    const size = view.getUint32(offset + 18, true);
    if (name === path) { dataOffset = offset + 30 + nameLength + extraLength; break; }
    offset += 30 + nameLength + extraLength + size;
  }
  assert.ok(dataOffset >= 0);
  archive[dataOffset] ^= 0x01;
  assert.throws(() => readZip(archive), /checksum/i);
});

test('ZIP reader rejects unsupported compressed entries', () => {
  const archive = createZip(new Map([['aLandi/Backups/backup.json', 'safe data']]));
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  let offset = 0;
  while (offset + 46 < archive.length && view.getUint32(offset, true) !== 0x02014b50) offset += 1;
  assert.ok(offset + 46 < archive.length);
  view.setUint16(offset + 10, 8, true);
  assert.throws(() => readZip(archive), /compressed/i);
});

test('ZIP reader rejects local-header size or checksum metadata that differs from the central directory', () => {
  for (const fieldOffset of [14, 18, 22]) {
    const archive = createZip(new Map([['aLandi/Backups/backup.json', 'safe data']]));
    const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
    assert.equal(view.getUint32(0, true), 0x04034b50);
    view.setUint32(fieldOffset, view.getUint32(fieldOffset, true) + 1, true);
    assert.throws(() => readZip(archive), /local and central entry metadata differ/i);
  }
});
