"""Converts a .glb into a single self-contained glTF JSON file (buffer embedded as base64), for hosts that only serve .json.
Usage: python glb2json.py in.glb out.json"""
import base64, json, struct, sys
src, dst = sys.argv[1], sys.argv[2]
data = open(src, 'rb').read()
magic, version, length = struct.unpack_from('<4sII', data, 0)
assert magic == b'glTF', 'not a GLB file'
off, doc, binary = 12, None, b''
while off < length:
    clen, ctype = struct.unpack_from('<I4s', data, off); chunk = data[off + 8: off + 8 + clen]; off += 8 + clen
    if ctype == b'JSON': doc = json.loads(chunk)
    elif ctype == b'BIN\x00': binary = chunk
doc['buffers'][0]['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(binary).decode()
json.dump(doc, open(dst, 'w'), separators=(',', ':'))
print('wrote', dst)
