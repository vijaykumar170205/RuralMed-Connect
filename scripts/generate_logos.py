import os
import base64
from PIL import Image

logo_path = r'client\public\logo.png'
logo = Image.open(logo_path).convert('RGBA')
lw, lh = logo.size

# 1. 512x512 square transparent logo
sq_size = 512
square_logo = Image.new('RGBA', (sq_size, sq_size), (0, 0, 0, 0))
target_w = 480
target_h = int(lh * (target_w / lw))
resized = logo.resize((target_w, target_h), Image.Resampling.LANCZOS)
offset_x = (sq_size - target_w) // 2
offset_y = (sq_size - target_h) // 2
square_logo.paste(resized, (offset_x, offset_y), resized)
square_logo.save(r'client\public\logo-square.png', 'PNG')

# 2. Favicon PNG (64x64, 32x32)
fav64 = square_logo.resize((64, 64), Image.Resampling.LANCZOS)
fav64.save(r'client\public\favicon.png', 'PNG')

# 3. Favicon SVG with embedded clean PNG
with open(r'client\public\logo-square.png', 'rb') as f:
    b64_data = base64.b64encode(f.read()).decode('utf-8')

svg_content = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <image href="data:image/png;base64,{b64_data}" width="512" height="512" />
</svg>'''

with open(r'client\public\favicon.svg', 'w', encoding='utf-8') as f:
    f.write(svg_content)

# 4. Also create rounded app-badge icon (e.g. for PWA or Apple Touch Icon)
badge_size = 512
badge = Image.new('RGBA', (badge_size, badge_size), (0x5B, 0x4B, 0x8A, 255))
# Place square logo on it
badge.paste(square_logo, (0, 0), square_logo)
badge.save(r'client\public\logo-badge.png', 'PNG')

print('Generated logo-square.png, favicon.png, favicon.svg, and logo-badge.png successfully!')
