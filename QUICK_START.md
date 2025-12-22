# Docling Studio - Quick Start Cheat Sheet

## 🎯 Build DMG in 3 Steps

### 1. Install Dependencies
```bash
# Frontend
cd frontend
npm install

# Backend (from project root)
cd ..
pip3 install -e .
```

### 2. Run the Build Script
```bash
./build-dmg.sh
```
Choose option 1 (Quick build) or 2 (Universal)

### 3. Find Your DMG
```
frontend/dist/Docling Studio-1.0.0.dmg
```

Done! 🚀

---

## 📝 Manual Build Commands

```bash
# Quick build (current architecture)
cd frontend
npm run dist:mac

# Universal build (Intel + Apple Silicon)
npm run dist

# Test build (no DMG)
npm run pack
```

---

## 🧪 Test Before Building

```bash
# Terminal 1: Start backend
cd backend
python app.py

# Terminal 2: Start frontend
cd frontend
npm run dev
```

Visit http://127.0.0.1:5000/health to verify backend is running.

---

## 🎨 Optional: Add Custom Icons

```bash
cd frontend/build

# Create icon.icns (see ICON_INSTRUCTIONS.md)
# Or skip - app will use default Electron icons
```

---

## 📦 What Gets Built

```
frontend/dist/
├── Docling Studio-1.0.0.dmg          ← Installer
├── Docling Studio-1.0.0-mac.zip      ← Zipped app
└── mac/
    └── Docling Studio.app            ← App bundle
```

---

## 🚀 Distribution - Tell Users

**1. Install the app:**
- Mount DMG, drag to Applications

**2. Install Python dependencies:**
```bash
pip3 install fastapi uvicorn[standard] python-multipart docling
```

**3. Launch:**
- Open from Applications or Spotlight

**4. If blocked by macOS:**
```bash
xattr -cr "/Applications/Docling Studio.app"
```

---

## 🐛 Quick Troubleshooting

**Build fails:**
```bash
rm -rf frontend/dist frontend/node_modules
cd frontend && npm install && npm run dist
```

**Backend won't start:**
```bash
pip3 install fastapi uvicorn[standard] python-multipart docling
```

**Port 5000 in use:**
```bash
lsof -ti:5000 | xargs kill -9
```

**App won't open:**
```bash
xattr -cr "/Applications/Docling Studio.app"
```

---

## 📚 Full Documentation

- `README.md` - Complete project guide
- `BUILD_DMG_INSTRUCTIONS.md` - Detailed build guide
- `USER_INSTALL_GUIDE.md` - For end users
- `PACKAGING_SUMMARY.md` - What's been configured

---

## ⚡ Super Quick Start (If everything is ready)

```bash
./build-dmg.sh
# Press 1 for quick build
# Wait 2-5 minutes
# DMG is in frontend/dist/
```

That's it! 🎉