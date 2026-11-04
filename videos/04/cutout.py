# Cut the cars out of the BMW press photos (rembg, isnet-general-use) for the cover lineup → public/v04/cover/<name>.png (trimmed)
import sys
from rembg import remove, new_session
from PIL import Image
s = new_session("isnet-general-use")
for name in sys.argv[1:]:
    im = Image.open(f"out/cover04/{name}.jpg").convert("RGB")
    out = remove(im, session=s, post_process_mask=True)
    out = out.crop(out.getbbox())
    out.save(f"public/v04/cover/{name}.png")
    print(name, out.size, flush=True)
