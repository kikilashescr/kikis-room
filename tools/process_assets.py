#!/usr/bin/env python3
"""
Pipeline de assets y validación para Kiki's Room (sin dependencias externas).

Uso:
  1) Procesar un fondo 3:2 (JPG/PNG -> PNG):
     python3 tools/process_assets.py bg <entrada.jpg> generated_images/<id>.png

  2) Procesar una hoja de sprites 4x5 (quita fondo blanco, defringe sin orillas blancas, imprime crops):
     python3 tools/process_assets.py sheet <entrada.jpg> generated_images/<id>-piezas.png --cols 4 --rows 5

  3) Procesar una hoja 2x2 de outfits de Kiki (quita fondo blanco + defringe):
     python3 tools/process_assets.py sheet <entrada.jpg> generated_images/kiki-outfits-3.png --cols 2 --rows 2

  4) Validar niveles, dimensiones de sprites y caché de sw.js:
     python3 tools/process_assets.py validate
"""
import argparse
import json
import os
import re
import struct
import subprocess
import sys
import tempfile
import zlib
from collections import deque

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def to_png_bytes(src_path):
    if src_path.lower().endswith('.png'):
        return src_path, False
    fd, tmp = tempfile.mkstemp(suffix='.png')
    os.close(fd)
    subprocess.run(['sips', '-s', 'format', 'png', src_path, '--out', tmp], check=True, stdout=subprocess.DEVNULL)
    return tmp, True


def read_png(path):
    data = open(path, 'rb').read()
    assert data[:8] == b'\x89PNG\r\n\x1a\n', f'Archivo PNG inválido: {path}'
    pos = 8
    idat = bytearray()
    w = h = bd = ct = 0
    while pos < len(data):
        length = struct.unpack('>I', data[pos:pos + 4])[0]
        ctype = data[pos + 4:pos + 8]
        chunk = data[pos + 8:pos + 8 + length]
        pos += 12 + length
        if ctype == b'IHDR':
            w, h, bd, ct = struct.unpack('>IIBB', chunk[:10])
        elif ctype == b'IDAT':
            idat.extend(chunk)
        elif ctype == b'IEND':
            break
    assert bd == 8 and ct in (2, 6), f'Solo se soporta PNG 8-bit RGB/RGBA (bd={bd}, ct={ct})'
    bpp = 3 if ct == 2 else 4
    raw = zlib.decompress(bytes(idat))
    stride = w * bpp
    img = bytearray(h * w * 4)
    prev = bytearray(stride)
    p = 0
    for y in range(h):
        ftype = raw[p]; p += 1
        row = bytearray(raw[p:p + stride]); p += stride
        if ftype == 1:
            for i in range(bpp, stride):
                row[i] = (row[i] + row[i - bpp]) & 0xFF
        elif ftype == 2:
            for i in range(stride):
                row[i] = (row[i] + prev[i]) & 0xFF
        elif ftype == 3:
            for i in range(stride):
                a = row[i - bpp] if i >= bpp else 0
                row[i] = (row[i] + ((a + prev[i]) >> 1)) & 0xFF
        elif ftype == 4:
            for i in range(stride):
                a = row[i - bpp] if i >= bpp else 0
                b = prev[i]
                c = prev[i - bpp] if i >= bpp else 0
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                pr = a if (pa <= pb and pa <= pc) else (b if pb <= pc else c)
                row[i] = (row[i] + pr) & 0xFF
        prev = row
        off = y * w * 4
        if bpp == 3:
            for x in range(w):
                si = x * 3; di = off + x * 4
                img[di] = row[si]; img[di + 1] = row[si + 1]; img[di + 2] = row[si + 2]; img[di + 3] = 255
        else:
            img[off:off + w * 4] = row
    return w, h, img


def write_png_rgba(path, w, h, img):
    def chunk(ct, d):
        return struct.pack('>I', len(d)) + ct + d + struct.pack('>I', zlib.crc32(ct + d) & 0xFFFFFFFF)
    raw = bytearray()
    stride = w * 4
    for y in range(h):
        raw.append(0)
        raw.extend(img[y * stride:(y + 1) * stride])
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    with open(path, 'wb') as f:
        f.write(b'\x89PNG\r\n\x1a\n')
        f.write(chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)))
        f.write(chunk(b'IDAT', zlib.compress(bytes(raw), 6)))
        f.write(chunk(b'IEND', b''))


def remove_bg_and_defringe(w, h, img, cols, rows):
    def is_bg(i):
        r, g, b = img[i], img[i + 1], img[i + 2]
        return r >= 236 and g >= 236 and b >= 236 and (max(r, g, b) - min(r, g, b) <= 20)

    visited = bytearray(w * h)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(idx * 4):
                visited[idx] = 1; q.append(idx)
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(idx * 4):
                visited[idx] = 1; q.append(idx)
    for c in range(1, cols):
        cx = int(w * c / cols)
        for y in range(0, h, 4):
            idx = y * w + cx
            if not visited[idx] and is_bg(idx * 4):
                visited[idx] = 1; q.append(idx)
    for r in range(1, rows):
        ry = int(h * r / rows)
        for x in range(0, w, 4):
            idx = ry * w + x
            if not visited[idx] and is_bg(idx * 4):
                visited[idx] = 1; q.append(idx)

    while q:
        idx = q.popleft()
        x = idx % w; y = idx // w
        img[idx * 4 + 3] = 0
        if x > 0 and not visited[idx - 1] and is_bg((idx - 1) * 4):
            visited[idx - 1] = 1; q.append(idx - 1)
        if x < w - 1 and not visited[idx + 1] and is_bg((idx + 1) * 4):
            visited[idx + 1] = 1; q.append(idx + 1)
        if y > 0 and not visited[idx - w] and is_bg((idx - w) * 4):
            visited[idx - w] = 1; q.append(idx - w)
        if y < h - 1 and not visited[idx + w] and is_bg((idx + w) * 4):
            visited[idx + w] = 1; q.append(idx + w)

    # Peel 2 passes of pale white matte halo touching transparency
    for rnd in range(2):
        to_zero = []
        thresh = 205 if rnd == 0 else 218
        for y in range(1, h - 1):
            row = y * w
            for x in range(1, w - 1):
                idx = row + x
                di = idx * 4
                if img[di + 3] == 0:
                    continue
                if (img[(idx - 1) * 4 + 3] < 40 or img[(idx + 1) * 4 + 3] < 40 or
                        img[(idx - w) * 4 + 3] < 40 or img[(idx + w) * 4 + 3] < 40):
                    r, g, b = img[di], img[di + 1], img[di + 2]
                    if (r + g + b) / 3.0 >= thresh and (max(r, g, b) - min(r, g, b) <= 36):
                        to_zero.append(di + 3)
        for ai in to_zero:
            img[ai] = 0

    # Color decontamination on remaining 1px outline touching alpha == 0
    updates = []
    for y in range(2, h - 2):
        row = y * w
        for x in range(2, w - 2):
            idx = row + x
            di = idx * 4
            a = img[di + 3]
            if a == 0:
                continue
            touches = (img[(idx - 1) * 4 + 3] == 0 or img[(idx + 1) * 4 + 3] == 0 or
                       img[(idx - w) * 4 + 3] == 0 or img[(idx + w) * 4 + 3] == 0 or
                       img[(idx - w - 1) * 4 + 3] == 0 or img[(idx - w + 1) * 4 + 3] == 0 or
                       img[(idx + w - 1) * 4 + 3] == 0 or img[(idx + w + 1) * 4 + 3] == 0)
            if not touches:
                continue
            r, g, b = img[di], img[di + 1], img[di + 2]
            lum = (r + g + b) / 3.0
            best_lum = 999.0; br, bg, bb = r, g, b
            for dy in (-2, -1, 0, 1, 2):
                for dx in (-2, -1, 0, 1, 2):
                    if dx == 0 and dy == 0:
                        continue
                    ni = ((y + dy) * w + (x + dx)) * 4
                    if img[ni + 3] == 255:
                        nr, ng, nb = img[ni], img[ni + 1], img[ni + 2]
                        nl = (nr + ng + nb) / 3.0
                        if nl < best_lum:
                            best_lum = nl; br, bg, bb = nr, ng, nb
            if best_lum < lum - 15 and lum > 155:
                est_a = max(0.0, min(1.0, (255.0 - lum) / max(1.0, 255.0 - best_lum)))
                new_a = int(round(est_a * 255))
                updates.append((di, br, bg, bb, 0 if new_a < 28 else min(a, new_a)))
    for di, nr, ng, nb, na in updates:
        img[di] = nr; img[di + 1] = ng; img[di + 2] = nb; img[di + 3] = na


def measure_crops(w, h, img, cols, rows):
    row_counts = [sum(1 for x in range(w) if img[(y * w + x) * 4 + 3] > 20) for y in range(h)]
    splits_y = [0]
    for r in range(1, rows):
        t = h * r / rows
        splits_y.append(min(range(int(t - 40), int(t + 40)), key=lambda y: (row_counts[y], abs(y - t))))
    splits_y.append(h)

    crops = []
    for r in range(rows):
        y0, y1 = splits_y[r], splits_y[r + 1]
        col_counts = [sum(1 for y in range(y0, y1) if img[(y * w + x) * 4 + 3] > 20) for x in range(w)]
        splits_x = [0]
        for c in range(1, cols):
            t = w * c / cols
            splits_x.append(min(range(int(t - 30), int(t + 30)), key=lambda x: (col_counts[x], abs(x - t))))
        splits_x.append(w)
        for c in range(cols):
            x0, x1 = splits_x[c], splits_x[c + 1]
            minx, miny, maxx, maxy = x1, y1, x0, y0
            for y in range(y0, y1):
                for x in range(x0, x1):
                    if img[(y * w + x) * 4 + 3] > 20:
                        if x < minx: minx = x
                        if x > maxx: maxx = x
                        if y < miny: miny = y
                        if y > maxy: maxy = y
            pad = 2
            bx = max(x0, minx - pad); by = max(y0, miny - pad)
            bw = min(x1, maxx + pad + 1) - bx; bh = min(y1, maxy + pad + 1) - by
            crops.append([bx, by, bw, bh])
    return crops, [row_counts[y] for y in splits_y[1:-1]]


def cmd_bg(args):
    subprocess.run(['sips', '-s', 'format', 'png', args.src, '--out', args.dst], check=True)
    print(f'OK fondo guardado en {args.dst}')


def cmd_sheet(args):
    tmp, is_tmp = to_png_bytes(args.src)
    try:
        w, h, img = read_png(tmp)
        remove_bg_and_defringe(w, h, img, args.cols, args.rows)
        write_png_rgba(args.dst, w, h, img)
        crops, gutters = measure_crops(w, h, img, args.cols, args.rows)
        print(f'OK {args.dst} ({w}x{h}) gutters={gutters}')
        for i, cr in enumerate(crops):
            print(f'  [{i // args.cols},{i % args.cols}] {cr}')
    finally:
        if is_tmp and os.path.exists(tmp):
            os.remove(tmp)


def cmd_validate(_args):
    jsc = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
    levels_js = os.path.join(REPO_ROOT, 'levels.js')
    out = subprocess.check_output([
        jsc, '-e',
        f"load('{levels_js}'); print(JSON.stringify({{val: window.KikiLevels.validateAll(), levels: window.KikiLevels.levels}}));"
    ], text=True)
    payload = json.loads(out)
    val = payload['val']
    if not val['valid']:
        print('ERRORES en KikiLevels.validateAll():', val['errors'])
        sys.exit(1)

    sw_text = open(os.path.join(REPO_ROOT, 'sw.js'), encoding='utf-8').read()
    missing_disk = []
    missing_sw = []
    referenced = set()
    for lv in payload['levels']:
        referenced.add(lv['scene']['image'])
        referenced.add(f"generated_images/{lv['sheet']}.png")
        for c in lv['companions']:
            referenced.add(c['image'])
        for p in lv['pieceList']:
            if p.get('image'):
                referenced.add(p['image'])
    for rel in sorted(referenced):
        if not os.path.exists(os.path.join(REPO_ROOT, rel)):
            missing_disk.append(rel)
        if f"'{rel}'" not in sw_text and f'"{rel}"' not in sw_text:
            missing_sw.append(rel)

    print(f"KikiLevels: OK ({len(payload['levels'])} habitaciones válidas)")
    if missing_disk:
        print('FALTAN EN DISCO:', missing_disk)
        sys.exit(1)
    if missing_sw:
        print('FALTAN EN sw.js:', missing_sw)
        sys.exit(1)
    print(f'Assets y caché sw.js: OK ({len(referenced)} imágenes verificadas)')


def main():
    parser = argparse.ArgumentParser(description="Pipeline de assets de Kiki's Room")
    sub = parser.add_subparsers(dest='cmd', required=True)

    p_bg = sub.add_parser('bg', help='Convertir fondo 3:2 a PNG')
    p_bg.add_argument('src')
    p_bg.add_argument('dst')
    p_bg.set_defaults(func=cmd_bg)

    p_sh = sub.add_parser('sheet', help='Limpiar fondo blanco + defringe + recortes de hoja')
    p_sh.add_argument('src')
    p_sh.add_argument('dst')
    p_sh.add_argument('--cols', type=int, default=4)
    p_sh.add_argument('--rows', type=int, default=5)
    p_sh.set_defaults(func=cmd_sheet)

    p_val = sub.add_parser('validate', help='Validar levels.js, imágenes en disco y caché sw.js')
    p_val.set_defaults(func=cmd_validate)

    args = parser.parse_args()
    args.func(args)


if __name__ == '__main__':
    main()
