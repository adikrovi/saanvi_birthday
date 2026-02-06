# Jurassic Safari - Birthday Adventure 🦕🌿

A beautiful Jurassic Park-style safari experience that reveals birthday images as you explore through a virtual jungle!

## Features

- 🎨 Jurassic Park-themed design with jungle aesthetics
- 🎲 Random image order discovery
- 🖼️ Displays all images from the `images` folder
- ⌨️ Keyboard navigation (arrow keys)
- 📊 Progress tracking
- 🔀 Shuffle route to randomize discoveries
- 📱 Responsive design for all devices

## How to Run

### Option 1: Python Server (Recommended)

```bash
python3 server.py
```

The server will automatically open your browser. If not, navigate to:
**http://localhost:8000**

### Option 2: Simple HTTP Server

```bash
# Python 3
python3 -m http.server 8000

# Or Python 2
python -m SimpleHTTPServer 8000
```

### Option 3: Node.js Server

```bash
# If you have npx installed
npx http-server -p 8000

# Or if you have http-server globally
http-server -p 8000
```

### Option 4: VS Code Live Server

If you're using VS Code, you can use the Live Server extension:
1. Right-click on `index.html`
2. Select "Open with Live Server"

## How to Use

1. **Start Exploration**: Click the "Explore Jungle" button to begin
2. **Navigate**: Use the Previous/Next buttons or arrow keys on your keyboard
3. **Shuffle**: Click "Shuffle Route" to randomize the image order
4. **Discover**: Watch as images are revealed one by one during your safari!

## Controls

- **Explore Jungle**: Start the adventure
- **Previous Discovery**: Go back to the previous image
- **Next Discovery**: Advance to the next image
- **Shuffle Route**: Randomize the remaining discoveries
- **Arrow Keys**: Navigate left/right through discoveries

## Customization

- All images are automatically loaded from the `images/` folder
- To add more images, just place them in the `images/` folder
- Update the `imageFiles` array in `script.js` if you add new images

## Technical Details

- Pure HTML, CSS, and JavaScript (no external dependencies)
- Responsive design works on desktop, tablet, and mobile
- Smooth animations and transitions
- Jurassic Park aesthetic with golden borders and jungle green theme

Enjoy your Jurassic Safari adventure! 🎂🎉

