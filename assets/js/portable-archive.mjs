const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });
const MAX_ENTRIES = 2048;
const MAX_FILE_BYTES = 32 * 1024 * 1024;
const MAX_TOTAL_BYTES = 64 * 1024 * 1024;

const crcTable = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let value = n;
    for (let bit = 0; bit < 8; bit += 1) value = (value & 1) ? (0xedb88320 ^ (value >>> 1)) : (value >>> 1);
    table[n] = value >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function safePath(value) {
  if (typeof value !== 'string' || !value || value.length > 240 || value.startsWith('/') || value.includes('\\') || /[\u0000-\u001f]/.test(value)) {
    throw new Error('ZIP contains an invalid path.');
  }
  const directory = value.endsWith('/');
  const parts = value.split('/');
  if (directory) parts.pop();
  if (!parts.length || parts.some(part => !part || part === '.' || part === '..' || part.includes(':'))) {
    throw new Error('ZIP contains an unsafe path.');
  }
  return value;
}

function concat(parts, totalLength) {
  const output = new Uint8Array(totalLength);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.length;
  }
  return output;
}

function dosDateTime(date = new Date()) {
  const year = Math.max(1980, date.getFullYear());
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day = ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

export function createZip(entries) {
  const input = entries instanceof Map ? entries : new Map(Object.entries(entries || {}));
  const files = new Map();
  let totalPayload = 0;
  for (const [rawPath, rawValue] of input) {
    const path = safePath(String(rawPath));
    const directory = path.endsWith('/');
    const data = directory ? new Uint8Array(0) : (typeof rawValue === 'string' ? encoder.encode(rawValue) : new Uint8Array(rawValue));
    if (data.byteLength > MAX_FILE_BYTES) throw new Error('A ZIP entry exceeds the 32 MiB limit.');
    totalPayload += data.byteLength;
    if (totalPayload > MAX_TOTAL_BYTES) throw new Error('The aLandi ZIP exceeds the 64 MiB limit.');
    files.set(path, data);
    const parts = path.split('/');
    if (directory) parts.pop();
    for (let index = 1; index < parts.length; index += 1) {
      const folder = parts.slice(0, index).join('/') + '/';
      if (!files.has(folder)) files.set(folder, new Uint8Array(0));
    }
  }
  if (files.size > MAX_ENTRIES) throw new Error('The ZIP contains too many entries.');

  const localParts = [];
  const centralParts = [];
  const { time, day } = dosDateTime();
  let localOffset = 0;
  let centralSize = 0;
  for (const [path, data] of [...files.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const name = encoder.encode(path);
    if (name.byteLength > 65535) throw new Error('A ZIP path is too long.');
    const checksum = crc32(data);
    const local = new Uint8Array(30 + name.byteLength + data.byteLength);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, 0, true);
    localView.setUint16(10, time, true);
    localView.setUint16(12, day, true);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, data.byteLength, true);
    localView.setUint32(22, data.byteLength, true);
    localView.setUint16(26, name.byteLength, true);
    localView.setUint16(28, 0, true);
    local.set(name, 30);
    local.set(data, 30 + name.byteLength);
    localParts.push(local);

    const central = new Uint8Array(46 + name.byteLength);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, 0, true);
    centralView.setUint16(12, time, true);
    centralView.setUint16(14, day, true);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, data.byteLength, true);
    centralView.setUint32(24, data.byteLength, true);
    centralView.setUint16(28, name.byteLength, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, localOffset, true);
    central.set(name, 46);
    centralParts.push(central);
    centralSize += central.byteLength;
    localOffset += local.byteLength;
  }

  if (files.size > 65535 || localOffset > 0xffffffff || centralSize > 0xffffffff) throw new Error('ZIP64 archives are not supported.');
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, files.size, true);
  endView.setUint16(10, files.size, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);
  return concat([...localParts, ...centralParts, end], localOffset + centralSize + end.byteLength);
}

export function readZip(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.byteLength < 22 || bytes.byteLength > MAX_TOTAL_BYTES + 4 * 1024 * 1024) throw new Error('ZIP size is outside the supported range.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const minOffset = Math.max(0, bytes.byteLength - 22 - 65535);
  let endOffset = -1;
  for (let offset = bytes.byteLength - 22; offset >= minOffset; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) { endOffset = offset; break; }
  }
  if (endOffset < 0) throw new Error('ZIP end record was not found.');
  const disk = view.getUint16(endOffset + 4, true);
  const centralDisk = view.getUint16(endOffset + 6, true);
  const diskEntries = view.getUint16(endOffset + 8, true);
  const entryCount = view.getUint16(endOffset + 10, true);
  const centralSize = view.getUint32(endOffset + 12, true);
  const centralOffset = view.getUint32(endOffset + 16, true);
  const commentLength = view.getUint16(endOffset + 20, true);
  if (disk || centralDisk || diskEntries !== entryCount || entryCount > MAX_ENTRIES || endOffset + 22 + commentLength !== bytes.byteLength) {
    throw new Error('Multi-disk or malformed ZIP archives are not supported.');
  }
  const centralEnd = centralOffset + centralSize;
  if (centralEnd !== endOffset || centralEnd > bytes.byteLength) throw new Error('ZIP central directory is malformed.');

  const output = new Map();
  let cursor = centralOffset;
  let totalPayload = 0;
  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + 46 > centralEnd || view.getUint32(cursor, true) !== 0x02014b50) throw new Error('ZIP central directory entry is malformed.');
    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const checksum = view.getUint32(cursor + 16, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const entryCommentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const next = cursor + 46 + nameLength + extraLength + entryCommentLength;
    if (next > centralEnd || (flags & 1) || (flags & 8) || method !== 0 || compressedSize !== uncompressedSize || uncompressedSize > MAX_FILE_BYTES) {
      throw new Error('Encrypted, compressed or oversized ZIP entries are not supported.');
    }
    let path;
    try { path = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength)); }
    catch (_) { throw new Error('ZIP contains an invalid UTF-8 path.'); }
    safePath(path);
    if (output.has(path)) throw new Error('ZIP contains duplicate paths.');
    if (localOffset + 30 > centralOffset || view.getUint32(localOffset, true) !== 0x04034b50) throw new Error('ZIP local entry is malformed.');
    const localFlags = view.getUint16(localOffset + 6, true);
    const localMethod = view.getUint16(localOffset + 8, true);
    const localChecksum = view.getUint32(localOffset + 14, true);
    const localCompressedSize = view.getUint32(localOffset + 18, true);
    const localUncompressedSize = view.getUint32(localOffset + 22, true);
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    if (localFlags !== flags || localMethod !== method || localChecksum !== checksum
        || localCompressedSize !== compressedSize || localUncompressedSize !== uncompressedSize
        || localNameLength !== nameLength || localOffset + 30 + localNameLength + localExtraLength > centralOffset) {
      throw new Error('ZIP local and central entry metadata differ.');
    }
    const localName = decoder.decode(bytes.subarray(localOffset + 30, localOffset + 30 + localNameLength));
    if (localName !== path) throw new Error('ZIP local and central paths differ.');
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const dataEnd = dataStart + compressedSize;
    if (dataEnd > centralOffset) throw new Error('ZIP entry data is truncated.');
    const data = bytes.slice(dataStart, dataEnd);
    if (crc32(data) !== checksum) throw new Error('ZIP entry checksum failed.');
    totalPayload += data.byteLength;
    if (totalPayload > MAX_TOTAL_BYTES) throw new Error('The aLandi ZIP exceeds the 64 MiB limit.');
    output.set(path, data);
    cursor = next;
  }
  if (cursor !== centralEnd) throw new Error('ZIP central directory length does not match its entries.');
  return output;
}

export const portableArchiveLimits = Object.freeze({ maxEntries: MAX_ENTRIES, maxFileBytes: MAX_FILE_BYTES, maxTotalBytes: MAX_TOTAL_BYTES });