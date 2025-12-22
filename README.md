# Docling Studio

A beautiful desktop application for converting PDF documents to Markdown and JSON formats using [Docling](https://github.com/DS4SD/docling).

![Platform](https://img.shields.io/badge/platform-macOS-lightgrey)
![Python](https://img.shields.io/badge/python-3.9+-blue)
![Electron](https://img.shields.io/badge/electron-28.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

- 🎨 **Beautiful Native UI** - Clean, modern interface built with Electron
- 📄 **PDF Conversion** - Convert PDFs to Markdown or JSON format
- 👁️ **Side-by-Side View** - View original PDF and converted output simultaneously
- 💾 **Easy Export** - Save converted files with a single click
- 📍 **Menu Bar Integration** - Quick access from macOS menu bar
- 🚀 **Fast & Local** - All processing happens locally on your machine
- 🔒 **Private** - Your documents never leave your computer

## 📸 Screenshots

**Main Interface**
- Upload PDFs with drag-and-drop or file picker
- Real-time conversion progress
- Split-panel view for comparison

**Menu Bar Integration**
- Quick access from system tray
- Upload directly from menu bar
- Show/hide with a click

## 🚀 Quick Start

### Prerequisites

- macOS 10.13 or later
- Python 3.9 or higher
- Node.js 18+ and npm

### Installation for Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/docling-ui.git
   cd docling-ui
   ```

2. **Install Python dependencies**
   ```bash
   pip install -e .
   # or with uv:
   uv pip install -e .
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   ```

4. **Start the backend**
   ```bash
   # From the project root
   cd backend
   python app.py
   ```
   Backend will start on `http://127.0.0.1:5000`

5. **Start the frontend** (in a new terminal)
   ```bash
   cd frontend
   npm run dev
   ```

The application will launch with developer tools enabled.

## 📦 Building DMG Package

To create a distributable DMG installer for macOS:

### Quick Build

```bash
./build-dmg.sh
```

This script will guide you through the build process with options for:
- Quick build (current architecture)
- Universal build (Intel + Apple Silicon)
- Test build (directory only)

### Manual Build

1. **Prepare app icons** (optional)
   ```bash
   cd frontend/build
   # Place your icon.icns file here
   # See frontend/build/ICON_INSTRUCTIONS.md for details
   ```

2. **Build the DMG**
   ```bash
   cd frontend
   npm run dist:mac
   ```

3. **Find your DMG**
   ```
   frontend/dist/Docling Studio-1.0.0.dmg
   ```

### For End Users

After building, distribute the DMG with these instructions:

1. **Install the app**
   - Mount the DMG by double-clicking
   - Drag "Docling Studio" to Applications folder

2. **Install Python dependencies**
   ```bash
   pip3 install fastapi uvicorn[standard] python-multipart docling
   ```

3. **Launch**
   - Open from Applications or Spotlight
   - The app automatically starts the backend server

### Advanced Packaging

For a truly standalone app with Python bundled, see [BUILD_DMG_INSTRUCTIONS.md](BUILD_DMG_INSTRUCTIONS.md) for:
- PyInstaller integration
- Code signing and notarization
- Virtual environment bundling
- Distribution best practices

## 🏗️ Project Structure

```
docling-ui/
├── backend/                    # Python FastAPI backend
│   ├── __init__.py
│   └── app.py                 # Main FastAPI application
├── frontend/                   # Electron frontend
│   ├── build/                 # Build assets
│   │   ├── afterPack.js      # Post-build script
│   │   ├── entitlements.mac.plist
│   │   ├── icon.icns         # App icon (create this)
│   │   └── background.png    # DMG background (optional)
│   ├── main.js               # Electron main process
│   ├── preload.js            # Electron preload script
│   ├── renderer.js           # Frontend logic
│   ├── index.html            # Main HTML
│   ├── styles.css            # Styles
│   └── package.json          # Frontend dependencies & build config
├── pyproject.toml            # Python project configuration
├── build-dmg.sh              # DMG build helper script
├── BUILD_DMG_INSTRUCTIONS.md # Detailed build guide
└── README.md                 # This file
```

## 🛠️ Technology Stack

### Frontend
- **Electron** - Cross-platform desktop framework
- **HTML/CSS/JavaScript** - Native web technologies
- **Custom UI** - Hand-crafted interface with no frameworks

### Backend
- **FastAPI** - Modern Python web framework
- **Docling** - Document conversion library
- **Uvicorn** - ASGI server
- **Python 3.9+** - Programming language

### Build Tools
- **electron-builder** - Application packaging
- **npm** - Package management
- **uv** - Fast Python package installer

## 🔧 Development

### Available Scripts

**Frontend:**
```bash
npm start          # Run in production mode
npm run dev        # Run with developer tools
npm run pack       # Build app directory (testing)
npm run dist       # Build DMG (universal)
npm run dist:mac   # Build DMG (current arch)
```

**Backend:**
```bash
python backend/app.py          # Run backend server
make dev                        # Install dev dependencies
make lint                       # Run code linting
make format                     # Format code
make check                      # Run all checks
```

### Code Quality

This project uses:
- **Ruff** - Fast Python linter and formatter
- **Pyright** - Static type checker
- **Bandit** - Security linter

Run checks:
```bash
make check    # Run all checks
make format   # Auto-fix formatting
```

### Architecture

**Process Flow:**
1. Electron main process starts
2. Backend Python server launches automatically
3. Renderer process loads UI
4. User uploads PDF → Sent to backend
5. Backend converts using Docling
6. Results displayed in split view

**IPC Communication:**
- `select-pdf` - Opens file dialog
- `save-file` - Opens save dialog
- `trigger-upload` - Triggered from menu bar

## 📝 API Endpoints

The backend exposes these endpoints:

### `GET /health`
Health check endpoint
```json
{ "status": "healthy" }
```

### `POST /convert`
Convert PDF to single format
- **Body:** `multipart/form-data`
  - `file` - PDF file
  - `format` - "markdown" or "json"
- **Returns:** Converted content

### `POST /convert/both`
Convert PDF to both formats
- **Body:** `multipart/form-data`
  - `file` - PDF file
- **Returns:** Both markdown and JSON

## 🐛 Troubleshooting

### Backend Won't Start
```bash
# Check Python version
python3 --version  # Should be 3.9+

# Verify dependencies
pip3 list | grep docling

# Check port availability
lsof -ti:5000 | xargs kill -9  # Kill existing process
```

### App Won't Open (macOS Security)
```bash
# Remove quarantine attribute
xattr -cr "/Applications/Docling Studio.app"

# Or in System Preferences → Security & Privacy → "Open Anyway"
```

### Build Fails
```bash
# Clean and rebuild
rm -rf frontend/dist frontend/node_modules
cd frontend
npm install
npm run dist
```

### Missing Icons
The app will work with default Electron icons if custom icons aren't provided.
See `frontend/build/ICON_INSTRUCTIONS.md` for creating proper icons.

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Make your changes
4. Run code quality checks (`make check`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing`)
7. Open a Pull Request

### Commit Convention

Use conventional commits:
```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Docling](https://github.com/DS4SD/docling) - The powerful document conversion library
- [Electron](https://www.electronjs.org/) - Cross-platform desktop framework
- [FastAPI](https://fastapi.tiangolo.com/) - Modern Python web framework

## 🔗 Links

- [Docling Documentation](https://github.com/DS4SD/docling)
- [Electron Documentation](https://www.electronjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [electron-builder Documentation](https://www.electron.build/)

## 📧 Support

For issues, questions, or suggestions:
- Open an [issue](https://github.com/YOUR_USERNAME/docling-ui/issues)
- Check the [troubleshooting section](#-troubleshooting)
- Review [BUILD_DMG_INSTRUCTIONS.md](BUILD_DMG_INSTRUCTIONS.md)

## 🗺️ Roadmap

- [ ] Windows and Linux support
- [ ] Batch PDF processing
- [ ] Custom conversion settings
- [ ] Dark mode theme
- [ ] Drag-and-drop upload
- [ ] Recent files history
- [ ] Built-in PDF viewer improvements
- [ ] Auto-update functionality
- [ ] Standalone Python bundling

## ⭐ Star History

If you find this project useful, please consider giving it a star!

---

**Made with ❤️ using Electron and Docling**