# Building Docling Studio DMG Package

This guide will help you package Docling Studio as a macOS DMG installer that bundles both the Electron frontend and Python backend.

## Prerequisites

### 1. System Requirements
- macOS (for building DMG packages)
- Node.js 18+ and npm
- Python 3.9 or higher
- Xcode Command Line Tools (for code signing)

### 2. Install Dependencies

#### Frontend Dependencies
```bash
cd frontend
npm install
```

This will install:
- Electron
- electron-builder (for packaging)

#### Backend Dependencies
```bash
cd ..
pip install -e .
# or with uv:
uv pip install -e .
```

## Preparing for Build

### Step 1: Create App Icons (Optional)

Creating custom app icons is optional. The app will use default Electron icons if you skip this step.

**To create custom icons:**

**Quick method:**
```bash
cd frontend/build
# If you have a 1024x1024 PNG called icon.png:
mkdir icon.iconset
sips -z 16 16     icon.png --out icon.iconset/icon_16x16.png
sips -z 32 32     icon.png --out icon.iconset/icon_16x16@2x.png
sips -z 32 32     icon.png --out icon.iconset/icon_32x32.png
sips -z 64 64     icon.png --out icon.iconset/icon_32x32@2x.png
sips -z 128 128   icon.png --out icon.iconset/icon_128x128.png
sips -z 256 256   icon.png --out icon.iconset/icon_128x128@2x.png
sips -z 256 256   icon.png --out icon.iconset/icon_256x256.png
sips -z 512 512   icon.png --out icon.iconset/icon_256x256@2x.png
sips -z 512 512   icon.png --out icon.iconset/icon_512x512.png
sips -z 1024 1024 icon.png --out icon.iconset/icon_512x512@2x.png
iconutil -c icns icon.iconset -o icon.icns
rm -rf icon.iconset
```

**Alternative:** Use an online converter like https://cloudconvert.com/png-to-icns

Then add `"icon": "build/icon.icns"` to the `mac` section in `frontend/package.json`.

### Step 2: Create DMG Background (Optional)

Creating a custom DMG background is optional. A default background will be used if you skip this step.

**To create a custom background:**

Create a 540x380 PNG image for the DMG installer background:
```bash
# Create or copy your background image
cp your-background.png frontend/build/background.png
```

Then add `"background": "build/background.png"` to the `dmg` section in `frontend/package.json`.

### Step 3: Test Backend Locally (Recommended)

Make sure your backend runs correctly:
```bash
cd backend
python app.py
```

Visit http://127.0.0.1:5000/health to verify it's working.

## Building the DMG

### Option 1: Build for Your Architecture Only (Faster)
```bash
cd frontend
npm run dist:mac
```

### Option 2: Build Universal Binary (x64 + arm64)
This is already configured in package.json and will create a universal app that works on both Intel and Apple Silicon Macs:
```bash
cd frontend
npm run dist
```

### Option 3: Build Directory Only (Testing)
To test packaging without creating a DMG:
```bash
cd frontend
npm run pack
```

## Build Output

After building, you'll find:
- `frontend/dist/Docling Studio-1.0.0.dmg` - The installer
- `frontend/dist/Docling Studio-1.0.0-mac.zip` - Zipped app
- `frontend/dist/mac/Docling Studio.app` - The application bundle

## Installation and Usage

### For End Users

1. **Mount the DMG:**
   - Double-click `Docling Studio-1.0.0.dmg`
   - Drag "Docling Studio" to the Applications folder

2. **Install Python Dependencies:**
   
   The app requires Python 3.9+ and dependencies. Users need to:
   
   ```bash
   # Install Python if not already installed
   brew install python3
   
   # Install dependencies
   pip3 install fastapi uvicorn[standard] python-multipart docling
   ```

3. **Launch the App:**
   - Open from Applications folder or Spotlight
   - The app will automatically start the backend server
   - Upload a PDF and convert!

### First Launch Issues

If macOS blocks the app:
1. Go to System Preferences → Security & Privacy
2. Click "Open Anyway" for Docling Studio

Or use Terminal:
```bash
xattr -cr "/Applications/Docling Studio.app"
```

## Advanced: Bundling Python (Optional)

To create a truly standalone app with Python bundled, you have several options:

### Option 1: PyInstaller (Recommended)

```bash
# Install PyInstaller
pip install pyinstaller

# Create standalone executable
cd backend
pyinstaller --onefile --name docling-backend app.py

# Update main.js to use the bundled executable
# Change pythonCmd to point to the bundled binary
```

### Option 2: Include Virtual Environment

```bash
# Create a virtual environment
python3 -m venv backend_venv
source backend_venv/bin/activate
pip install fastapi uvicorn[standard] python-multipart docling

# Update package.json extraResources to include:
{
  "from": "../backend_venv",
  "to": "backend_venv"
}
```

### Option 3: Use py2app

```bash
pip install py2app
# Follow py2app documentation to create a standalone Python app
```

## Code Signing and Notarization (For Distribution)

To distribute outside the Mac App Store:

### 1. Get Developer Certificates
- Enroll in Apple Developer Program ($99/year)
- Generate Developer ID Application certificate

### 2. Sign the App
```bash
cd frontend
# Update package.json with your signing identity:
# "mac": {
#   "identity": "Developer ID Application: Your Name (TEAMID)"
# }
npm run dist
```

### 3. Notarize with Apple
```bash
xcrun notarytool submit "dist/Docling Studio-1.0.0.dmg" \
  --apple-id "your@email.com" \
  --password "app-specific-password" \
  --team-id "TEAMID" \
  --wait
```

## Troubleshooting

### Backend Not Starting
- Check that Python 3.9+ is installed: `python3 --version`
- Verify dependencies are installed: `pip3 list | grep docling`
- Check Console.app for error messages

### DMG Build Fails
- Ensure electron-builder is installed: `npm ls electron-builder`
- Check that all files in `build/` directory exist
- Try cleaning: `rm -rf frontend/dist && npm run dist`

### App Won't Open
- Check Gatekeeper: `spctl --assess --verbose "/Applications/Docling Studio.app"`
- Remove quarantine: `xattr -cr "/Applications/Docling Studio.app"`

### Backend Port Already in Use
- Kill existing process: `lsof -ti:5000 | xargs kill -9`
- Or change port in `backend/app.py` and `frontend/renderer.js`

## Development vs Production

### Development Mode
```bash
cd frontend
npm run dev
```
- Uses local backend from `../backend/app.py`
- Opens DevTools automatically
- Hot reload for frontend changes

### Production Build
```bash
npm run dist:mac
```
- Bundles backend from `../backend/`
- Creates optimized, signed app
- Ready for distribution

## File Structure After Build

```
Docling Studio.app/
├── Contents/
│   ├── Info.plist
│   ├── MacOS/
│   │   └── Docling Studio (executable)
│   ├── Resources/
│   │   ├── backend/
│   │   │   ├── __init__.py
│   │   │   └── app.py
│   │   ├── pyproject.toml
│   │   ├── requirements.txt
│   │   ├── BACKEND_README.txt
│   │   ├── app.asar (Electron frontend)
│   │   └── icon.icns
│   └── Frameworks/
│       └── Electron Framework.framework
```

## Next Steps

1. Create proper app icons
2. Test the packaged app thoroughly
3. Consider bundling Python for easier distribution
4. Sign and notarize for public distribution
5. Create installation instructions for users
6. Set up auto-updates with electron-updater (optional)

## Additional Resources

- [electron-builder Documentation](https://www.electron.build/)
- [Docling Documentation](https://github.com/DS4SD/docling)
- [Apple Code Signing Guide](https://developer.apple.com/documentation/security/notarizing_macos_software_before_distribution)
- [PyInstaller Documentation](https://pyinstaller.org/)

## Support

For issues:
- Check the Console.app for error logs
- Look in `~/Library/Logs/Docling Studio/`
- Verify Python dependencies are installed
- Check that port 5000 is available

Happy packaging! 🚀