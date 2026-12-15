"""生成 VortLudo 应用图标：暗色牌面 + 像素绿星（世界语标志色）。"""
from PIL import Image, ImageDraw

S = 1024
img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)
# 牌面
d.rounded_rectangle([96, 40, 928, 984], radius=96, fill=(18, 24, 28, 255), outline=(244, 239, 226, 255), width=36)
d.rounded_rectangle([168, 112, 856, 912], radius=56, fill=(22, 58, 46, 255))

# 16x16 像素五角星
STAR = [
    ".......##.......",
    ".......##.......",
    "......####......",
    "......####......",
    ".....######.....",
    "################",
    ".##############.",
    "..############..",
    "...##########...",
    "....########....",
    "....########....",
    "...####..####...",
    "...###....###...",
    "..###......###..",
    "..##........##..",
    ".#............#.",
]
px = 38
ox = (S - 16 * px) // 2
oy = 210
for y, row in enumerate(STAR):
    for x, ch in enumerate(row):
        if ch == "#":
            d.rectangle([ox + x * px, oy + y * px, ox + (x + 1) * px - 1, oy + (y + 1) * px - 1], fill=(64, 201, 120, 255))
img.save("app-icon.png")
print("ok")
