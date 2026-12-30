// R236/R246. Standalone Node helper. Pin legacy metadata in source, never infer
// it from the file being verified. Only normalize freshly generated members.
import assert from 'node:assert/strict';
import {gzipSync, gunzipSync} from 'node:zlib';

export function canonicalGzip(bytes, source, {os=255, mtime=0}={}) {
  const data=Buffer.from(bytes);
  assert.ok(Number.isInteger(os) && os>=0 && os<=255,'Invalid gzip OS');
  assert.ok(Number.isInteger(mtime) && mtime>=0 && mtime<=0xffffffff,'Invalid gzip MTIME');
  assert.deepEqual([...data.subarray(0,4)],[31,139,8,0],'Expected plain gzip without optional header fields');
  assert.ok(gunzipSync(data).equals(Buffer.from(source)),'Compressed payload differs');
  data.writeUInt32LE(mtime,4);
  data[9]=os;
  assert.ok(gunzipSync(data).equals(Buffer.from(source)),'Normalized payload differs');
  return data;
}

export function offlineGzip(source, {level=9,os,mtime}={}) {
  return canonicalGzip(gzipSync(source,{level}),source,{os,mtime});
}

export function verifyOfflineBytes(shipped, rebuilt) {
  assert.ok(Buffer.from(shipped).equals(Buffer.from(rebuilt)),'Offline HTML byte mismatch');
}
