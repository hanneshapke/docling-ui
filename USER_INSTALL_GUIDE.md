# Docling Studio Installation Guide

Welcome to Docling Studio! This guide will help you install and run the application on your Mac.

## System Requirements

- macOS 10.13 (High Sierra) or later
- Python 3.9 or higher
- At least 500 MB of free disk space

## Installation Steps

### Step 1: Install Docling Studio

1. **Mount the DMG**
   - Double-click the `Docling Studio-1.0.0.dmg` file
   - A window will open showing the app icon

2. **Install the Application**
   - Drag the "Docling Studio" icon to the Applications folder
   - Wait for the copy to complete
   - Eject the DMG by clicking the eject button in Finder

### Step 2: Install Python (if not already installed)

Check if Python is installed by opening **Terminal** and typing:
```bash
python3 --version
```

If Python is not installed or the version is below 3.9:

**Option 1: Using Homebrew (Recommended)**
```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Python
brew install python3
```

**Option 2: Download from Python.org**
- Visit https://www.python.org/downloads/
- Download Python 3.9 or higher for macOS
- Run the installer and follow the prompts

### Step 3: Install Required Python Libraries

Open **Terminal** and run:
```bash
pip3 install fastapi uvicorn[standard] python-multipart docling
```

This may take a few minutes. Wait for the installation to complete.

**Note:** If you get a "permission denied" error, try:
```bash
pip3 install --user fastapi uvicorn[standard] python-multipart docling
```

### Step 4: Launch Docling Studio

1. **Open the Application**
   - Go to your Applications folder
   - Double-click "Docling Studio"
   - Or use Spotlight (⌘ + Space) and type "Docling Studio"

2. **First Launch Security**
   - If macOS blocks the app, you'll see a security warning
   - Click "OK" to dismiss the warning
   - Go to **System Preferences → Security & Privacy**
   - Click "Open Anyway" next to the Docling Studio message
   - Click "Open" in the confirmation dialog

3. **Alternative: Remove Quarantine**
   - Open Terminal
   - Run: `xattr -cr "/Applications/Docling Studio.app"`
   - Try launching again

## Using Docling Studio

### Converting Your First PDF

1. **Upload a PDF**
   - Click the "Upload PDF" button in the header
   - Or click "Select PDF Document" in the welcome screen
   - Choose a PDF file from your computer

2. **View Results**
   - The original PDF appears on the left panel
   - Converted content appears on the right panel
   - Default format is Markdown

3. **Switch Formats**
   - Click "Markdown" or "JSON" buttons to switch between formats
   - The output updates instantly

4. **Export Results**
   - Click the "Export" button
   - Choose where to save the file
   - The file will be saved with the appropriate extension (.md or .json)

5. **Convert Another Document**
   - Click "New Document" to start over
   - Or use the "Upload PDF" button in the header

### Menu Bar Features

Docling Studio lives in your menu bar for quick access:

1. **Menu Bar Icon**
   - Look for the document icon in your menu bar (top-right of screen)
   - Click the icon to show/hide the main window

2. **Quick Actions**
   - Right-click (or left-click) the menu bar icon
   - Choose from:
     - **Show Docling Studio** - Open the main window
     - **Upload PDF** - Start converting immediately
     - **Quit** - Close the application completely

3. **Keep Running in Background**
   - Closing the window doesn't quit the app
   - The app stays in your menu bar
   - Click "Quit" from the menu bar icon to fully exit

## Troubleshooting

### Problem: "Backend not responding" or conversion fails

**Solution 1: Check Python dependencies**
```bash
# Verify installation
pip3 list | grep -E "fastapi|uvicorn|docling"
```

If missing, reinstall:
```bash
pip3 install fastapi uvicorn[standard] python-multipart docling
```

**Solution 2: Check if port 5000 is available**
```bash
# Check what's using port 5000
lsof -ti:5000

# If something is using it, kill the process
lsof -ti:5000 | xargs kill -9
```

**Solution 3: Restart the application**
- Quit Docling Studio completely (from menu bar → Quit)
- Wait 5 seconds
- Launch again

### Problem: App won't open

**Solution 1: Security settings**
- System Preferences → Security & Privacy
- Click "Open Anyway"

**Solution 2: Remove quarantine**
```bash
xattr -cr "/Applications/Docling Studio.app"
```

**Solution 3: Check system requirements**
- Ensure you're running macOS 10.13 or later
- Check available disk space

### Problem: Conversion is very slow

This is normal for large or complex PDFs:
- First conversion after launch may be slower (loading models)
- Complex PDFs with many images take longer
- Wait for the "Converting document..." message to complete

### Problem: Exported file won't open

**For Markdown (.md) files:**
- Use a text editor (TextEdit, VS Code, etc.)
- Or a Markdown viewer app

**For JSON (.json) files:**
- Use a text editor or JSON viewer
- Or open in a web browser

## Uninstalling

To remove Docling Studio:

1. **Remove the Application**
   - Open Applications folder
   - Drag "Docling Studio" to Trash
   - Empty Trash

2. **Remove Python Dependencies (Optional)**
   ```bash
   pip3 uninstall fastapi uvicorn python-multipart docling
   ```

3. **Remove Application Data (Optional)**
   ```bash
   rm -rf ~/Library/Application\ Support/Docling\ Studio
   rm -rf ~/Library/Preferences/com.docling.studio.plist
   rm -rf ~/Library/Logs/Docling\ Studio
   ```

## Tips & Tricks

- **Keyboard Shortcuts:** Use ⌘+O to open file dialog (when implemented)
- **Menu Bar:** Keep the app running in the background for quick access
- **Batch Processing:** Convert multiple files by repeating the upload process
- **Export Naming:** Exported files automatically use the original PDF name
- **Format Switching:** Switch between Markdown and JSON without re-converting

## Getting Help

If you continue to experience issues:

1. **Check Logs:**
   - Open Console.app
   - Search for "Docling Studio"
   - Look for error messages

2. **Report Issues:**
   - Visit the project GitHub page
   - Open an issue with:
     - Your macOS version
     - Python version (`python3 --version`)
     - Error messages from Console.app
     - Steps to reproduce the problem

## Privacy & Security

- **Local Processing:** All conversions happen on your computer
- **No Internet Required:** After installation, no internet connection needed
- **Your Data:** Your documents never leave your machine
- **No Tracking:** We don't collect any usage data or analytics

## Updates

To update Docling Studio:
1. Download the latest DMG
2. Install the new version (replaces the old one)
3. Update Python dependencies if needed:
   ```bash
   pip3 install --upgrade fastapi uvicorn python-multipart docling
   ```

## About Docling

Docling is a powerful document understanding library developed by IBM Research.
Learn more at: https://github.com/DS4SD/docling

---

**Version:** 1.0.0  
**Last Updated:** December 2024  

Thank you for using Docling Studio! 🚀