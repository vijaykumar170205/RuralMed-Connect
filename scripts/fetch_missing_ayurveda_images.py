import os
import urllib.request
import re

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
}

dest_dir = r'client\public\ayurveda\images'

def download_img(url, filename):
    dest_path = os.path.join(dest_dir, filename)
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=10) as resp:
        data = resp.read()
        if len(data) > 1000:
            with open(dest_path, 'wb') as f:
                f.write(data)
            print(f'Downloaded {filename}: {len(data)} bytes')
            return True
    return False

# 1. Honitus
honitus_urls = [
    'https://cdn01.pharmeasy.in/dam/products_otc/054550/dabur-honitus-cough-syrup-bottle-of-100ml-2-1671740924.jpg',
    'https://images.apollo247.in/pub/media/catalog/product/d/a/dab0112_1-july23_1.jpg',
    'https://www.dabur.com/sites/default/files/2021-09/Honitus%20Cough%20Syrup.png'
]
for url in honitus_urls:
    try:
        if download_img(url, 'dabur-honitus-syrup.jpg'):
            break
    except Exception as e:
        print('Honitus try failed:', url, e)

# 2. Triphala
triphala_urls = [
    'https://cdn01.pharmeasy.in/dam/products_otc/054590/dabur-triphala-churna-500g-2-1671740939.jpg',
    'https://images.apollo247.in/pub/media/catalog/product/d/a/dab0130_1-july23_1.jpg',
    'https://www.dabur.com/sites/default/files/2021-08/Triphala%20Churna.png'
]
for url in triphala_urls:
    try:
        if download_img(url, 'dabur-triphala-churna.jpg'):
            break
    except Exception as e:
        print('Triphala try failed:', url, e)

