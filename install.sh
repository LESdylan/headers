#!/bin/bash

echo "🚀 Installing Custom File Header Extension..."

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
EXTENSION_DIR="$HOME/.vscode/extensions/custom-file-header-1.0.0"

# Create extension directory
echo "📁 Creating extension directory..."
mkdir -p "$EXTENSION_DIR"

# Copy files
echo "📋 Copying extension files..."
cp "$SCRIPT_DIR/package.json" "$EXTENSION_DIR/"
cp "$SCRIPT_DIR/extension.js" "$EXTENSION_DIR/"

# Install dependencies
echo "📦 Installing dependencies..."
cd "$EXTENSION_DIR"
npm install

# Read config and update VS Code settings
echo "⚙️  Applying configuration..."
CONFIG_FILE="$SCRIPT_DIR/config.json"

if [ -f "$CONFIG_FILE" ]; then
    AUTHOR=$(jq -r '.author' "$CONFIG_FILE")
    EMAIL=$(jq -r '.email' "$CONFIG_FILE")
    PROJECT=$(jq -r '.projectName' "$CONFIG_FILE")
    WIDTH=$(jq -r '.width' "$CONFIG_FILE")
    
    # Update VS Code settings
    VSCODE_SETTINGS="$HOME/.config/Code/User/settings.json"
    
    if [ ! -f "$VSCODE_SETTINGS" ]; then
        echo "{}" > "$VSCODE_SETTINGS"
    fi
    
    # Update settings using jq
    jq ". + {
        \"customHeader.author\": \"$AUTHOR\",
        \"customHeader.email\": \"$EMAIL\",
        \"customHeader.projectName\": \"$PROJECT\",
        \"customHeader.width\": $WIDTH
    }" "$VSCODE_SETTINGS" > "${VSCODE_SETTINGS}.tmp" && mv "${VSCODE_SETTINGS}.tmp" "$VSCODE_SETTINGS"
    
    echo "✅ Configuration applied!"
else
    echo "⚠️  Config file not found, using defaults"
fi

# Update user keybindings to ensure Ctrl/Cmd+A triggers the header
echo "🔧 Configuring keybindings..."
KEYBINDINGS_FILE="$HOME/.config/Code/User/keybindings.json"

if [ ! -f "$KEYBINDINGS_FILE" ]; then
  echo "[]" > "$KEYBINDINGS_FILE"
fi

# Apply keybindings: unbind Select All and bind our command
# Linux/Windows: ctrl+a, macOS: cmd+a
tmp_file="$(mktemp)"
jq '(. // [])
  + [
      {"key":"ctrl+a","command":"-editor.action.selectAll","when":"editorTextFocus"},
      {"key":"ctrl+a","command":"extension.insertHeader","when":"editorTextFocus && !editorReadonly && !notebookEditorFocused"},
      {"key":"cmd+a","command":"-editor.action.selectAll","when":"editorTextFocus"},
      {"key":"cmd+a","command":"extension.insertHeader","when":"editorTextFocus && !editorReadonly && !notebookEditorFocused"}
    ]
  | unique_by(.key + "|" + .command)' \
  "$KEYBINDINGS_FILE" > "$tmp_file" && mv "$tmp_file" "$KEYBINDINGS_FILE"

echo "✅ Keybindings configured."

echo "✨ Installation complete!"
echo ""
echo "Usage:"
echo "  - Press Ctrl+Alt+H (Cmd+Alt+H on Mac) to insert a header"
echo "  - Or use Command Palette (Ctrl+Shift+P) and search 'Insert File Header'"
echo ""
echo "To customize settings:"
echo "  1. Edit config.json in $SCRIPT_DIR"
echo "  2. Run this script again"
echo ""
echo "🔄 Please restart VS Code to activate the extension"
