"""
Optimiza imágenes en Images/parametric-nest/
Genera archivos WebP con nombres p16-01.webp, p16-02.webp, ...
Actualiza list-project/parametric-nest.html para apuntar a las nuevas versiones .webp
Uso: python optimize_p16.py
"""
from PIL import Image
import os
import urllib.parse

SRC_DIR = os.path.join('Images', 'parametric-nest')
OUT_PREFIX = 'p16-'
MAX_WIDTH = 1920
QUALITY = 85
HTML_FILE = os.path.join('list-project', 'parametric-nest.html')

def get_file_size_mb(path):
    return os.path.getsize(path) / (1024*1024)


def main():
    if not os.path.isdir(SRC_DIR):
        print(f"No existe el directorio: {SRC_DIR}")
        return

    files = [f for f in os.listdir(SRC_DIR) if f.lower().endswith(('.png', '.jpg', '.jpeg'))]
    files.sort()
    if not files:
        print('No hay imágenes para procesar en', SRC_DIR)
        return

    total_orig = 0.0
    total_opt = 0.0
    generated = []

    for i, fname in enumerate(files, start=1):
        in_path = os.path.join(SRC_DIR, fname)
        out_name = f"{OUT_PREFIX}{i:02d}.webp"
        out_path = os.path.join(SRC_DIR, out_name)

        print(f"Procesando {in_path} -> {out_path}")
        img = Image.open(in_path)
        # convert to RGB if needed (some PNGs may have alpha)
        if img.mode in ('RGBA', 'LA'):
            background = Image.new('RGB', img.size, (255,255,255))
            background.paste(img, mask=img.split()[3] if img.mode == 'RGBA' else None)
            img = background
        elif img.mode != 'RGB':
            img = img.convert('RGB')

        if img.width > MAX_WIDTH:
            ratio = MAX_WIDTH / img.width
            new_h = int(img.height * ratio)
            img = img.resize((MAX_WIDTH, new_h), Image.Resampling.LANCZOS)
            print(f"  Redimensionada a {MAX_WIDTH}x{new_h}")
        else:
            print(f"  Tamaño original: {img.width}x{img.height}")

        img.save(out_path, 'WEBP', quality=QUALITY, method=6)
        generated.append((fname, out_name))

        orig_mb = get_file_size_mb(in_path)
        opt_mb = get_file_size_mb(out_path)
        total_orig += orig_mb
        total_opt += opt_mb
        red = (orig_mb - opt_mb) / orig_mb * 100 if orig_mb > 0 else 0
        print(f"  Original: {orig_mb:.2f} MB, Optimizada: {opt_mb:.2f} MB, Reducción: {red:.1f}%")

    print("\nResumen:")
    print(f"  Original total: {total_orig:.2f} MB")
    print(f"  Optimizado total: {total_opt:.2f} MB")
    if total_orig > 0:
        print(f"  Ahorro total: {(total_orig-total_opt):.2f} MB ({(total_orig-total_opt)/total_orig*100:.1f}%)")

    # Update HTML references
    if os.path.exists(HTML_FILE):
        txt = open(HTML_FILE, 'r', encoding='utf-8').read()
        new_txt = txt
        for orig, new in generated:
            encoded = urllib.parse.quote(orig)
            # replace both raw and encoded filenames
            new_txt = new_txt.replace(orig, new)
            new_txt = new_txt.replace(encoded, new)
        if new_txt != txt:
            open(HTML_FILE, 'w', encoding='utf-8').write(new_txt)
            print(f"Updated HTML file: {HTML_FILE}")
        else:
            print("No se encontraron referencias que actualizar en el HTML.")
    else:
        print(f"No se encontró el archivo HTML para actualizar: {HTML_FILE}")

if __name__ == '__main__':
    main()
