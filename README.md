# Custom File Header Extension

A personalized VS Code extension to insert beautiful file headers.

## Installation

1. Make the install script executable:

   ```bash
   chmod +x install.sh
   ```

2. Run the installation script:

   ```bash
   ./install.sh
   ```

3. Restart VS Code

## Usage

- **Keyboard Shortcut**: `Ctrl+A` (Windows/Linux) or `Cmd+A` (Mac)
- **Command Palette**: `Ctrl+Shift+P` → "Insert File Header"

Note: This overrides the default Select All shortcut in the editor.

## Configuration

Edit `config.json` to customize:

```json
{
  "author": "your-name",
  "email": "your-email@example.com",
  "projectName": "your-project",
  "width": 80
}
```

After editing, run `./install.sh` again to apply changes.

## Supported File Types

- JavaScript/TypeScript (.js, .ts, .jsx, .tsx)
- C/C++ (.c, .h, .cpp, .hpp)
- Python (.py)
- Shell scripts (.sh)
- And many more...

## Example Output

```
# ============================================================================ #
#                                                                              #
#                               FILE HEADER                                    #
# ---------------------------------------------------------------------------- #
#   File:       example.py                                                     #
#   Author:     dlesieur                                                       #
#   Email:      dlesieur@student.42.fr                                         #
#   Created:    2025/11/03 20:03:56                                            #
#   Updated:    2025/11/03 20:03:57                                            #
#                                                                              #
# ============================================================================ #
```
