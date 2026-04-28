"""Generate a minimal, clean clock icon - gray/white style."""
from PIL import Image, ImageDraw
import math
import os

def create_clock_icon(size):
    """Create a minimal gray clock icon with no background fill."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    cx, cy = size / 2, size / 2
    margin = size * 0.04
    radius = (size - 2 * margin) / 2
    
    # Draw outer circle (gray ring)
    ring_w = max(2, size // 20)
    draw.ellipse(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        outline=(120, 120, 120, 230),
        width=ring_w
    )
    
    # Draw hour markers as small dots/lines
    inner_r = radius * 0.82
    outer_r = radius * 0.92
    for i in range(12):
        angle = math.radians(i * 30 - 90)
        if i % 3 == 0:
            # Major markers (12, 3, 6, 9)
            x1 = cx + inner_r * math.cos(angle)
            y1 = cy + inner_r * math.sin(angle)
            x2 = cx + outer_r * math.cos(angle)
            y2 = cy + outer_r * math.sin(angle)
            w = max(2, size // 28)
            draw.line([(x1, y1), (x2, y2)], fill=(100, 100, 100, 220), width=w)
        else:
            # Minor markers - small dots
            dot_r = max(1, size // 80)
            dx = cx + (inner_r + 3) * math.cos(angle)
            dy = cy + (inner_r + 3) * math.sin(angle)
            draw.ellipse(
                [dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r],
                fill=(150, 150, 150, 180)
            )
    
    # Draw hour hand (pointing to ~10)
    hour_angle = math.radians(300 - 90)
    hour_len = radius * 0.45
    hx = cx + hour_len * math.cos(hour_angle)
    hy = cy + hour_len * math.sin(hour_angle)
    hour_w = max(3, size // 14)
    draw.line([(cx, cy), (hx, hy)], fill=(80, 80, 80, 240), width=hour_w)
    
    # Draw minute hand (pointing to ~2)
    min_angle = math.radians(60 - 90)
    min_len = radius * 0.65
    mx = cx + min_len * math.cos(min_angle)
    my = cy + min_len * math.sin(min_angle)
    min_w = max(2, size // 22)
    draw.line([(cx, cy), (mx, my)], fill=(100, 100, 100, 220), width=min_w)
    
    # Draw center dot
    dot_r = max(2, size // 28)
    draw.ellipse(
        [cx - dot_r, cy - dot_r, cx + dot_r, cy + dot_r],
        fill=(80, 80, 80, 240)
    )
    
    return img

# Generate icon sizes
icon_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buildResources')
os.makedirs(icon_dir, exist_ok=True)

sizes = [16, 24, 32, 48, 64, 128, 256]
icons = []
for s in sizes:
    img = create_clock_icon(s)
    icons.append(img)

# Save PNG
icons[-1].save(os.path.join(icon_dir, 'icon.png'), 'PNG')

# Save ICO
ico_path = os.path.join(icon_dir, 'icon.ico')
icons[-1].save(
    ico_path,
    format='ICO',
    sizes=[(s, s) for s in sizes],
    append_images=icons[:-1]
)

print(f'Icons saved to {icon_dir}')
for f in os.listdir(icon_dir):
    fpath = os.path.join(icon_dir, f)
    print(f'  {f} ({os.path.getsize(fpath)} bytes)')