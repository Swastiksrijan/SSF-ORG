"""Build the 1200x630 share cards used by the pages that have no single photo.

Run once per change:  python3 scripts/generate-og-cards.py
Outputs land in public/images/og/ and are committed with the site.

The look follows public/social-covers/: navy gradient, gold rule, white title,
gold Hindi line, white subtitle. Bharat Vikas Model adds a mosaic of the six
work areas because that page is about all of them at once.

Needs Pillow and a Devanagari font. Set OG_DEVANAGARI_FONT to a .ttf path; the
script falls back to English-only text when the font is missing.
"""

import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REAL = os.path.join(ROOT, "public", "images", "real")
OUT = os.path.join(ROOT, "public", "images", "og")
FONT_DIR = "/usr/share/fonts/truetype/dejavu"
DEVA = os.environ.get("OG_DEVANAGARI_FONT", "/tmp/noto-dev.ttf")

W, H = 1200, 630
NAVY_TOP = (11, 42, 70)
NAVY_BOTTOM = (6, 22, 39)
GOLD = (247, 168, 20)
WHITE = (255, 255, 255)
MUTED = (214, 226, 238)


def font(name, size, devanagari=False):
    if devanagari:
        if os.path.exists(DEVA):
            try:
                return ImageFont.truetype(DEVA, size)
            except OSError:
                return None
        return None
    return ImageFont.truetype(os.path.join(FONT_DIR, name), size)


def background():
    img = Image.new("RGB", (W, H), NAVY_TOP)
    draw = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        draw.line(
            [(0, y), (W, y)],
            fill=tuple(int(NAVY_TOP[i] + (NAVY_BOTTOM[i] - NAVY_TOP[i]) * t) for i in range(3)),
        )
    hatch = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hatch)
    for x in range(-H, W, 46):
        hd.line([(x, H), (x + H, 0)], fill=(255, 255, 255, 8), width=1)
    img = Image.alpha_composite(img.convert("RGBA"), hatch).convert("RGB")
    ImageDraw.Draw(img).rectangle([0, 0, W, 6], fill=GOLD)
    return img


def cover(path, size):
    img = Image.open(path).convert("RGB")
    tw, th = size
    scale = max(tw / img.width, th / img.height)
    img = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left = (img.width - tw) // 2
    top = (img.height - th) // 2
    return img.crop((left, top, left + tw, top + th))


def tracked(draw, xy, text, fnt, fill, spacing=3):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += draw.textlength(ch, font=fnt) + spacing


def text_block(img, x, y, title, hindi, subtitle, width):
    draw = ImageDraw.Draw(img)
    title_font = font("DejaVuSans.ttf", 62)
    sub_font = font("DejaVuSans.ttf", 23)
    hi_font = font("DejaVuSans.ttf", 40, devanagari=True)
    brand_font = font("DejaVuSans.ttf", 15)

    tracked(draw, (x, y), "SWASTIK SRIJAN FOUNDATION SAMITI", brand_font, GOLD, spacing=3)
    y += 40
    draw.rectangle([x, y, x + 96, y + 5], fill=GOLD)
    y += 34
    for line in title:
        draw.text((x, y), line, font=title_font, fill=WHITE)
        y += 72
    if hindi and hi_font:
        y += 6
        draw.text((x, y), hindi, font=hi_font, fill=GOLD)
        y += 62
    else:
        y += 20
    y += 12
    for line in subtitle:
        draw.text((x, y), line, font=sub_font, fill=MUTED)
        y += 34


def card_bharat_vikas_model():
    img = background()
    tiles = [
        "ssf-classroom-2026-12.jpg",
        "health-center-visit.jpg",
        "sonauri-livelihood-training.jpg",
        "women_empowerment_tailoring.jpg",
        "village-community-center.jpg",
        "tree_plantation.jpg",
    ]
    tw, th = 270, 210
    x0 = W - tw * 2
    for i, name in enumerate(tiles):
        col, row = i % 2, i // 2
        tile = cover(os.path.join(REAL, name), (tw, th))
        img.paste(tile, (x0 + col * tw, row * th))
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for x in range(x0 - 90, W):
        a = int(150 * (1 - (x - (x0 - 90)) / (W - (x0 - 90))))
        sd.line([(x, 0), (x, H)], fill=(6, 22, 39, max(0, a)))
    img = Image.alpha_composite(img.convert("RGBA"), scrim).convert("RGB")
    ImageDraw.Draw(img).rectangle([0, 0, W, 6], fill=GOLD)
    text_block(
        img,
        70,
        96,
        ["Bharat Vikas", "Model"],
        "भारत विकास मॉडल",
        ["Education, health, skills, women,", "rural development and environment", "— one integrated village model."],
        W - 200,
    )
    return img


def card_upcoming_projects():
    img = background()
    draw = ImageDraw.Draw(img)
    text_block(
        img,
        70,
        96,
        ["Upcoming", "Projects"],
        "आगामी परियोजनाएँ",
        ["Six announced projects that have not", "started — each stating what is still", "missing before work can begin."],
        W - 400,
    )
    # the six projects, named, because the page's whole point is what is missing
    projects = [
        "National Academy",
        "Skill & livelihood centre",
        "Water & soil conservation",
        "Elder & disability support",
        "Nutrition support",
        "Rewa campus",
    ]
    num_font = font("DejaVuSans.ttf", 20)
    name_font = font("DejaVuSans.ttf", 22)
    x, y = 700, 150
    for i, name in enumerate(projects, start=1):
        draw.ellipse([x, y, x + 42, y + 42], outline=GOLD, width=2)
        draw.text((x + 11, y + 9), f"{i:02d}", font=num_font, fill=GOLD)
        draw.text((x + 60, y + 9), name, font=name_font, fill=MUTED)
        y += 66
    return img


def card_transparency():
    img = background()
    draw = ImageDraw.Draw(img)
    text_block(
        img,
        70,
        96,
        ["Transparency"],
        "पारदर्शिता एवं रिपोर्ट",
        ["Audited accounts, 12A and 80G records,", "annual reports and governance papers —", "published, not promised."],
        W - 460,
    )
    # three report sheets, to read as documents rather than decoration
    bx, by = 800, 214
    for i in range(3):
        x = bx + i * 132
        y = by + i * 14
        draw.rounded_rectangle([x, y, x + 118, y + 162], radius=10, fill=(246, 248, 250))
        draw.rectangle([x + 16, y + 20, x + 102, y + 27], fill=(176, 189, 203))
        for line in range(5):
            draw.rectangle([x + 16, y + 48 + line * 18, x + 92 - line * 9, y + 55 + line * 18], fill=(205, 214, 224))
        draw.ellipse([x + 74, y + 122, x + 102, y + 150], outline=GOLD, width=3)
    return img


def card_complaint():
    img = background()
    photo = cover(os.path.join(REAL, "complaint-box-2027.jpg"), (640, H))
    img.paste(photo, (W - 640, 0))
    scrim = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sd = ImageDraw.Draw(scrim)
    for x in range(W - 740, W):
        a = int(235 * max(0.0, 1 - (x - (W - 740)) / 240))
        sd.line([(x, 0), (x, H)], fill=(11, 42, 70, a))
    img = Image.alpha_composite(img.convert("RGBA"), scrim).convert("RGB")
    ImageDraw.Draw(img).rectangle([0, 0, W, 6], fill=GOLD)
    text_block(
        img,
        70,
        96,
        ["Complaint &", "Grievance"],
        "शिकायत एवं शिकायत निवारण",
        ["Raise a concern about SSF services,", "programmes, representatives or", "donations. Every complaint gets a", "reference number for tracking."],
        W - 560,
    )
    return img


def main():
    os.makedirs(OUT, exist_ok=True)
    cards = {
        "bharat-vikas-model-2027.jpg": card_bharat_vikas_model(),
        "upcoming-projects-2027.jpg": card_upcoming_projects(),
        "transparency-2027.jpg": card_transparency(),
        "complaint-grievance-2027.jpg": card_complaint(),
    }
    for name, img in cards.items():
        path = os.path.join(OUT, name)
        img.save(path, quality=88, optimize=True)
        print(name, img.size, os.path.getsize(path), "bytes")


if __name__ == "__main__":
    main()
