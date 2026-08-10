Simple Text Editor with Advanced Search Features

Open `editor.html` in your browser (double-click or `live-server`) to use the editor.

## Features

### Core Editor
- Large editable textarea for typing or pasting text
- Open and save local text files
- Auto-save with `Ctrl/Cmd+S` keyboard shortcut

### Character Search (Single File)
- Search box with live match counting
- Next/Previous navigation between matches
- Case-sensitive toggle option
- Shows current match position (e.g., "3/15 matches")

### Word Search (Single File)
- Find complete words only (whole word matching)
- Separate from character search
- Word boundary detection to avoid partial matches
- Navigate through word matches independently

### Project Search (Cross-File)
- Search across multiple project files: `script.js`, `style.css`, `editor.html`
- Displays all matches with file names and line numbers
- Shows context around each match
- Click any result to open that file and view the match
- Results panel shows number of matches per file

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+F` / `Cmd+F` | Focus character search box |
| `Ctrl+Shift+F` / `Cmd+Shift+F` | Open project search dialog |
| `Ctrl+S` / `Cmd+S` | Save current file |
| `Enter` (in search field) | Go to next match |

## Usage Guide

### 1. Basic Editing
1. Open [editor.html](editor.html) in a browser
2. Type or paste text into the editor area
3. Use the toolbar buttons or keyboard shortcuts to perform actions

### 2. Character Search (Find Strings)
1. Click the search box at the top (or press `Ctrl+F`)
2. Type the text you want to find
3. Press `Enter` or click ▶ to navigate to the next match
4. Click ◀ to go to the previous match
5. Toggle "Case-sensitive" for case-sensitive matching
6. Match counter shows your position (e.g., "2/5 matches")

### 3. Word Search (Find Complete Words)
1. Click the "Find word..." input field
2. Type the word you want to find
3. Press `Enter` or click ▶ to navigate to the next word occurrence
4. Click ◀ to go to the previous word
5. Only complete words are matched (e.g., "the" won't match "there")
6. Word counter shows your position (e.g., "1/8 words")

### 4. Project Search (Search All Files)
1. Click the "🔍 Project Search" button (or press `Ctrl+Shift+F`)
2. Enter your search term in the prompt
3. Results panel opens on the right showing all matches
4. Results are organized by file with match counts
5. Click any result to open that file and view the match
6. Close the results panel with the ✕ button

### 5. File Operations
- **Open**: Click the "Open" button to select a local text or Markdown file
- **Save**: Click the "Save" button or press `Ctrl+Cmd+S` to download the file
  - If you opened a file, the original filename is used
  - Otherwise, saves as "untitled.txt"
- **Export as Markdown**: Click the "Export MD" button to download the current editor contents as Markdown. By default, the editor exports to `ExportedNotes.md` when working from an untitled document.

## Notes Export Script
- `ExportNotesToOneDrive.scpt` is a separate macOS Notes export script.
- It exports all Notes into `ExportedNotes.md` in your OneDrive folder if available, otherwise it writes to the Desktop.

## Layout

The editor features a responsive toolbar with:
- **Left side**: Open and Save buttons
- **Center**: Character search with navigation and options
- **Right side**: Word search with navigation, and Project Search button
- **Main area**: Text editor textarea
- **Side panel**: Results from project search (appears when needed)

## Tips

- Use character search for finding strings including special characters or partial words
- Use word search when you want to find complete words only
- Use project search to quickly navigate between your project files
- The editor automatically updates search results as you type or edit
- All searches are performed locally in your browser—no data is sent anywhere
