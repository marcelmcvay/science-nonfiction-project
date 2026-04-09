#!/usr/bin/env python3
"""Generate og-image.png for Science Nonfiction Project."""

from PIL import Image, ImageDraw, ImageFont

WIDTH, HEIGHT = 1200, 630
BG = (15, 15, 13)       # #0F0F0D
WHITE = (255, 255, 255)
MUSTARD = (201, 168, 0)  # #C9A800

img = Image.new("RGB", (WIDTH, HEIGHT), BG)
draw = ImageDraw.Draw(img)

# Mustard accent bar at top
draw.rectangle([0, 0, WIDTH, 6], fill=MUSTARD)

# Try to load Syne font, fall back to default
def get_font(size):
    paths = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
    for p in paths:
        try:
            return ImageFont.truetype(p, size)
        except (OSError, IOError):
            continue
    return ImageFont.load_default()

font_large = get_font(64)
font_small = get_font(24)

# Main title - two lines
line1 = "Science Nonfiction"
line2 = "Project"

# Center vertically
bbox1 = draw.textbbox((0, 0), line1, font=font_large)
bbox2 = draw.textbbox((0, 0), line2, font=font_large)
h1 = bbox1[3] - bbox1[1]
h2 = bbox2[3] - bbox2[1]
total_h = h1 + 16 + h2  # 16px gap
y_start = (HEIGHT - total_h) // 2 - 20

# Draw lines centered horizontally
w1 = bbox1[2] - bbox1[0]
draw.text(((WIDTH - w1) // 2, y_start), line1, fill=WHITE, font=font_large)

w2 = bbox2[2] - bbox2[0]
draw.text(((WIDTH - w2) // 2, y_start + h1 + 16), line2, fill=WHITE, font=font_large)

# Mustard "N" accent to the left of title
font_accent = get_font(120)
bbox_n = draw.textbbox((0, 0), "N", font=font_accent)
n_w = bbox_n[2] - bbox_n[0]
n_h = bbox_n[3] - bbox_n[1]
n_x = (WIDTH - w1) // 2 - n_w - 30
n_y = y_start + (total_h - n_h) // 2
if n_x > 20:
    draw.text((n_x, n_y), "N", fill=MUSTARD, font=font_accent)

# Subtitle
subtitle = "Pre-formation  ·  Assembling founding cohort"
bbox_s = draw.textbbox((0, 0), subtitle, font=font_small)
sw = bbox_s[2] - bbox_s[0]
draw.text(((WIDTH - sw) // 2, y_start + total_h + 40), subtitle, fill=MUSTARD, font=font_small)

# Bottom accent bar
draw.rectangle([0, HEIGHT - 6, WIDTH, HEIGHT], fill=MUSTARD)

img.save("og-image.png", "PNG")
print("Created og-image.png (1200×630)")
