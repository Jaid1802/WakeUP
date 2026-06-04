from PIL import Image, ImageDraw

def make_transparent(input_path, output_path):
    img = Image.open(input_path).convert("RGBA")
    
    # Floodfill from corners to make background transparent
    # corners: top-left, top-right, bottom-left, bottom-right
    corners = [(0, 0), (img.width - 1, 0), (0, img.height - 1), (img.width - 1, img.height - 1)]
    
    for corner in corners:
        ImageDraw.floodfill(img, corner, (0, 0, 0, 0), thresh=25)
        
    img.save(output_path, "PNG")

make_transparent(r"C:\Users\jaidm\.gemini\antigravity-ide\brain\d5f686be-5cb6-460c-9b8d-fe9259e45ffe\media__1780411552104.png", r"e:\WakeUP\public\logo.png")

# Also generate favicon
img = Image.open(r"e:\WakeUP\public\logo.png")
favicon = img.resize((32, 32), Image.Resampling.LANCZOS)
favicon.save(r"e:\WakeUP\public\favicon.png", "PNG")

# Generate smaller icon for mobile/apple touch
icon = img.resize((192, 192), Image.Resampling.LANCZOS)
icon.save(r"e:\WakeUP\public\apple-touch-icon.png", "PNG")
icon.save(r"e:\WakeUP\public\icon-192.png", "PNG")

icon512 = img.resize((512, 512), Image.Resampling.LANCZOS)
icon512.save(r"e:\WakeUP\public\icon-512.png", "PNG")
