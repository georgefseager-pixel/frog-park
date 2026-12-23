"""Cuts the sticker book's page backgrounds out of their two source sheets.

Each sheet (tools/art-src/book-pages-<n>-source.png, 1024 x 1536) holds four portrait scenes in a 2 x 2 grid.
Every scene is cut a few pixels inside its quarter (the scenes bleed into each other along the seams), then
enlarged to the size of the pond (720 x 1080, two by three) and saved as art/book/<name>.webp.

Run from pixel-clear/tools:  python3 cut_book.py
"""
from PIL import Image, ImageFilter

SHEETS = {
    'book-pages-1-source.png': ['teaparty', 'bath', 'castle', 'christmas'],
    'book-pages-2-source.png': ['sea', 'spooky', 'beach', 'village'],
}
TRIM = 4            # pixels dropped along every side of a quarter
SIZE = (720, 1080)

for sheet, names in SHEETS.items():
    im = Image.open('art-src/' + sheet).convert('RGB')
    w, h = im.width // 2, im.height // 2
    for k, name in enumerate(names):
        x, y = (k % 2) * w, (k // 2) * h
        page = im.crop((x + TRIM, y + TRIM, x + w - TRIM, y + h - TRIM))
        page = page.resize(SIZE, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.2, percent=40, threshold=2))
        page.save(f'../art/book/{name}.webp', quality=82, method=6)
        print(name, page.size)
