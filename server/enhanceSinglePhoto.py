import sys
import cv2
import numpy as np
from PIL import Image

def enhance_and_save_webp(src_path, dst_path):
    img = cv2.imread(src_path)
    if img is None:
        raise RuntimeError("Could not read uploaded image")

    h, w = img.shape[:2]
    # Gentle edge-preserving denoise without smoothing skin texture
    out = cv2.fastNlMeansDenoisingColored(img, None, 2.2, 2.2, 7, 21)

    # Upscale mildly if small, or cap max width at 1440px for fast mobile loading
    if w < 1000:
        scale = 1100.0 / float(w)
        out = cv2.resize(out, (1100, int(round(h * scale))), interpolation=cv2.INTER_LANCZOS4)
    elif w > 1440:
        scale = 1440.0 / float(w)
        out = cv2.resize(out, (1440, int(round(h * scale))), interpolation=cv2.INTER_AREA)

    # Balanced tone curve (gentle shadow lift + highlight safety)
    x = np.linspace(0, 1, 256, dtype=np.float32)
    y = np.power(x, 0.96) + 0.03 * np.exp(-6.0 * x) * (1.0 - x) - 0.04 * np.power(x, 4.0)
    lut = np.clip(y * 255.0, 0, 255).astype(np.uint8)
    out = cv2.LUT(out, lut)

    # Gentle local luminance clarity
    lab = cv2.cvtColor(out, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=1.15, tileGridSize=(8, 8))
    l2 = clahe.apply(l)
    l_blend = cv2.addWeighted(l2, 0.5, l, 0.5, 0)
    out = cv2.cvtColor(cv2.merge([l_blend, a, b]), cv2.COLOR_LAB2BGR)

    # Conservative clarity
    blurred = cv2.GaussianBlur(out, (0, 0), 1.0)
    out = cv2.addWeighted(out, 1.22, blurred, -0.22, 0)

    rgb = cv2.cvtColor(out, cv2.COLOR_BGR2RGB)
    Image.fromarray(rgb).save(dst_path, format="WEBP", quality=90, method=6)

if __name__ == "__main__":
    enhance_and_save_webp(sys.argv[1], sys.argv[2])
