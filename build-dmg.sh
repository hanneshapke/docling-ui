#!/bin/bash

# Docling Studio DMG Build Script
# This script automates the process of building a DMG package

set -e  # Exit on error

echo "================================================"
echo "  Docling Studio DMG Builder"
echo "================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if we're on macOS
if [[ "$OSTYPE" != "darwin"* ]]; then
    echo -e "${RED}Error: This script must be run on macOS${NC}"
    exit 1
fi

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "${YELLOW}Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}Error: Node.js is not installed${NC}"
    echo "Install it from: https://nodejs.org/"
    exit 1
fi

if ! command_exists python3; then
    echo -e "${RED}Error: Python 3 is not installed${NC}"
    echo "Install it with: brew install python3"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}Error: npm is not installed${NC}"
    exit 1
fi

echo -e "${GREEN}✓ All prerequisites found${NC}"
echo ""

# Get the directory where the script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
FRONTEND_DIR="$SCRIPT_DIR/frontend"
BUILD_DIR="$FRONTEND_DIR/build"
DIST_DIR="$FRONTEND_DIR/dist"

cd "$SCRIPT_DIR"

# Check if frontend dependencies are installed
echo -e "${YELLOW}Checking frontend dependencies...${NC}"
if [ ! -d "$FRONTEND_DIR/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd "$FRONTEND_DIR"
    npm install
    cd "$SCRIPT_DIR"
fi
echo -e "${GREEN}✓ Frontend dependencies ready${NC}"
echo ""

# Check for icon files
echo -e "${YELLOW}Checking for app icons...${NC}"
if [ ! -f "$BUILD_DIR/icon.icns" ]; then
    echo -e "${YELLOW}Warning: icon.icns not found in $BUILD_DIR${NC}"
    echo "The build will use default Electron icons."
    echo "See frontend/build/ICON_INSTRUCTIONS.md for how to create proper icons."
    echo ""
else
    echo -e "${GREEN}✓ App icon found${NC}"
fi

# Check for background image
if [ ! -f "$BUILD_DIR/background.png" ]; then
    echo -e "${YELLOW}Note: background.png not found (optional)${NC}"
    echo "DMG will use default background."
    echo ""
else
    echo -e "${GREEN}✓ DMG background found${NC}"
fi
echo ""

# Check Python dependencies
echo -e "${YELLOW}Checking Python backend dependencies...${NC}"
if ! python3 -c "import docling" 2>/dev/null; then
    echo -e "${YELLOW}Warning: Python dependencies not installed${NC}"
    echo "The packaged app will require users to install dependencies."
    echo ""
    echo "To install now, run:"
    echo "  pip3 install fastapi uvicorn[standard] python-multipart docling"
    echo ""
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo -e "${GREEN}✓ Python dependencies installed${NC}"
fi
echo ""

# Ask user what type of build they want
echo "Build options:"
echo "  1) Quick build (current architecture only)"
echo "  2) Universal build (x64 + arm64) - slower but compatible with all Macs"
echo "  3) Test build (directory only, no DMG)"
echo ""
read -p "Select option (1-3): " BUILD_OPTION

cd "$FRONTEND_DIR"

case $BUILD_OPTION in
    1)
        echo ""
        echo -e "${YELLOW}Building for current architecture...${NC}"
        npm run dist:mac
        ;;
    2)
        echo ""
        echo -e "${YELLOW}Building universal binary (this may take a while)...${NC}"
        npm run dist
        ;;
    3)
        echo ""
        echo -e "${YELLOW}Building directory for testing...${NC}"
        npm run pack
        ;;
    *)
        echo -e "${RED}Invalid option${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}================================================${NC}"
echo -e "${GREEN}  Build completed successfully!${NC}"
echo -e "${GREEN}================================================${NC}"
echo ""

# Show output location
if [ -d "$DIST_DIR" ]; then
    echo "Build artifacts location:"
    echo "  $DIST_DIR"
    echo ""

    # List DMG files if they exist
    if ls "$DIST_DIR"/*.dmg 1> /dev/null 2>&1; then
        echo "DMG installer(s):"
        ls -lh "$DIST_DIR"/*.dmg | awk '{print "  " $9 " (" $5 ")"}'
        echo ""
    fi

    # List app bundles
    if [ -d "$DIST_DIR/mac" ]; then
        echo "App bundle:"
        echo "  $DIST_DIR/mac/Docling Studio.app"
        echo ""
    fi
fi

# Provide next steps
echo "Next steps:"
echo "  1. Test the app by opening it from the dist folder"
echo "  2. If testing the DMG, mount it and drag to Applications"
echo "  3. Install Python dependencies on the target system:"
echo "     pip3 install fastapi uvicorn[standard] python-multipart docling"
echo ""
echo "For distribution:"
echo "  - See BUILD_DMG_INSTRUCTIONS.md for code signing and notarization"
echo "  - Consider bundling Python using PyInstaller for easier distribution"
echo ""
echo -e "${GREEN}Done! 🚀${NC}"
