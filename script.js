const editor = document.getElementById('editor');
const search = document.getElementById('search');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const countEl = document.getElementById('count');
const caseCb = document.getElementById('case');
const openBtn = document.getElementById('open');
const saveBtn = document.getElementById('save');
const fileInput = document.getElementById('fileInput');

let currentFileName = 'untitled.txt';

let matches = [];
let current = -1;

let wordMatches = [];
let wordCurrent = -1;

// Cross-file search data
const projectFiles = {
  'script.js': null,
  'style.css': null,
  'editor.html': null
};
let crossFileResults = [];

function computeMatches() {
  const text = editor.value;
  const q = search.value;
  matches = [];
  current = -1;
  if (!q) return updateCount();
  const hay = caseCb.checked ? text : text.toLowerCase();
  const needle = caseCb.checked ? q : q.toLowerCase();
  let idx = 0;
  const step = Math.max(needle.length, 1);
  while ((idx = hay.indexOf(needle, idx)) !== -1) {
    matches.push([idx, idx + needle.length]);
    idx += step;
  }
  if (matches.length) current = 0;
  updateCount();
}

function updateCount() {
  if (!matches.length) {
    countEl.textContent = '0 matches';
  } else {
    countEl.textContent = `${current+1}/${matches.length} matches`;
  }
}

function gotoMatch(i) {
  if (!matches.length) return;
  current = ((i % matches.length) + matches.length) % matches.length;
  const [s, e] = matches[current];
  editor.focus();
  editor.setSelectionRange(s, e);
  updateCount();
}

function computeWordMatches() {
  const text = editor.value;
  const q = document.getElementById('wordSearch').value;
  wordMatches = [];
  wordCurrent = -1;
  if (!q) return updateWordCount();
  
  // Create a word boundary regex to find whole words only
  const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const flags = 'g';
  const regex = new RegExp(`\\b${escapedQ}\\b`, flags);
  
  let match;
  while ((match = regex.exec(text)) !== null) {
    wordMatches.push([match.index, match.index + match[0].length]);
  }
  
  if (wordMatches.length) wordCurrent = 0;
  updateWordCount();
}

function updateWordCount() {
  const wordCountEl = document.getElementById('wordCount');
  if (!wordMatches.length) {
    wordCountEl.textContent = '0 words';
  } else {
    wordCountEl.textContent = `${wordCurrent+1}/${wordMatches.length} words`;
  }
}

function gotoWordMatch(i) {
  if (!wordMatches.length) return;
  wordCurrent = ((i % wordMatches.length) + wordMatches.length) % wordMatches.length;
  const [s, e] = wordMatches[wordCurrent];
  editor.focus();
  editor.setSelectionRange(s, e);
  updateWordCount();
}

// Cross-file search function
async function searchProjectFiles(query) {
  if (!query.trim()) {
    crossFileResults = [];
    displayCrossFileResults();
    return;
  }
  
  crossFileResults = [];
  
  // Search in each project file
  for (const fileName in projectFiles) {
    try {
      const response = await fetch(fileName);
      if (!response.ok) continue;
      const content = await response.text();
      
      const matches = [];
      let idx = 0;
      const hay = content.toLowerCase();
      const needle = query.toLowerCase();
      
      while ((idx = hay.indexOf(needle, idx)) !== -1) {
        // Get context around the match
        const start = Math.max(0, idx - 30);
        const end = Math.min(content.length, idx + needle.length + 30);
        const context = content.substring(start, end);
        const lineNum = content.substring(0, idx).split('\n').length;
        
        matches.push({
          line: lineNum,
          context: context,
          position: idx
        });
        idx += needle.length || 1;
      }
      
      if (matches.length > 0) {
        crossFileResults.push({
          file: fileName,
          matches: matches
        });
      }
    } catch (e) {
      console.log(`Could not search ${fileName}:`, e);
    }
  }
  
  displayCrossFileResults();
}

function displayCrossFileResults() {
  const resultsList = document.getElementById('resultsList');
  resultsList.innerHTML = '';
  
  if (crossFileResults.length === 0) {
    resultsList.innerHTML = '<div style="padding: 10px; color: #9ca3af;">No results found</div>';
    return;
  }
  
  crossFileResults.forEach(fileResult => {
    // File header
    const fileHeader = document.createElement('div');
    fileHeader.className = 'result-file';
    fileHeader.textContent = fileResult.file + ` (${fileResult.matches.length} matches)`;
    resultsList.appendChild(fileHeader);
    
    // Matches for this file
    fileResult.matches.forEach(match => {
      const matchEl = document.createElement('div');
      matchEl.className = 'result-match';
      matchEl.title = `Line ${match.line}`;
      matchEl.textContent = `Line ${match.line}: ${match.context.trim()}`;
      matchEl.addEventListener('click', () => {
        openFileFromSearch(fileResult.file, match);
      });
      resultsList.appendChild(matchEl);
    });
  });
}

function openFileFromSearch(fileName, match) {
  // Load the file into the editor
  fetch(fileName)
    .then(response => response.text())
    .then(content => {
      editor.value = content;
      currentFileName = fileName;
      computeMatches();
      
      // Position cursor at the match
      const lines = content.split('\n');
      let pos = 0;
      for (let i = 0; i < match.line - 1; i++) {
        pos += lines[i].length + 1; // +1 for newline
      }
      editor.focus();
      editor.setSelectionRange(pos, pos);
      editor.scrollIntoView();
    });
}

// Event listeners
nextBtn.addEventListener('click', () => { if (matches.length) gotoMatch(current+1); });
prevBtn.addEventListener('click', () => { if (matches.length) gotoMatch(current-1); });

search.addEventListener('input', () => { computeMatches(); });
caseCb.addEventListener('change', () => { computeMatches(); });
editor.addEventListener('input', () => { computeMatches(); computeWordMatches(); });

const wordSearchEl = document.getElementById('wordSearch');
const wordNextBtn = document.getElementById('wordNext');
const wordPrevBtn = document.getElementById('wordPrev');

wordSearchEl?.addEventListener('input', () => { computeWordMatches(); });
wordSearchEl?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); if (wordMatches.length) gotoWordMatch(wordCurrent+1); }
});
wordNextBtn?.addEventListener('click', () => { if (wordMatches.length) gotoWordMatch(wordCurrent+1); });
wordPrevBtn?.addEventListener('click', () => { if (wordMatches.length) gotoWordMatch(wordCurrent-1); });

// File operations
fileInput.addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    editor.value = String(reader.result || '');
    currentFileName = f.name || 'untitled.txt';
    computeMatches();
  };
  reader.readAsText(f);
});

openBtn?.addEventListener('click', () => fileInput.click());

function saveFile() {
  const blob = new Blob([editor.value], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = currentFileName || 'untitled.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

saveBtn?.addEventListener('click', () => saveFile());

const exportMdBtn = document.getElementById('exportMd');
exportMdBtn?.addEventListener('click', () => exportMarkdown());

function getMarkdownFileName() {
  if (!currentFileName || currentFileName === 'untitled.txt') return 'ExportedNotes.md';
  if (currentFileName.toLowerCase().endsWith('.md')) return currentFileName;
  const dotIndex = currentFileName.lastIndexOf('.');
  const base = dotIndex > 0 ? currentFileName.slice(0, dotIndex) : currentFileName;
  return `${base}.md`;
}

function exportMarkdown() {
  const fileName = getMarkdownFileName();
  const blob = new Blob([editor.value], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Cross-file search UI
const crossFileSearchBtn = document.getElementById('crossFileSearch');
const resultsPanel = document.getElementById('resultsPanel');
const closeResultsBtn = document.getElementById('closeResults');

crossFileSearchBtn?.addEventListener('click', () => {
  const query = prompt('Search in project files:');
  if (query !== null) {
    searchProjectFiles(query);
    resultsPanel.classList.add('show');
  }
});

closeResultsBtn?.addEventListener('click', () => {
  resultsPanel.classList.remove('show');
});

// Keyboard shortcuts
window.addEventListener('keydown', (e) => {
  // Ctrl/Cmd+S saves file
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    saveFile();
  }
  
  // Ctrl/Cmd+Shift+F for project search
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    const query = prompt('Search in project files:');
    if (query !== null) {
      searchProjectFiles(query);
      resultsPanel.classList.add('show');
    }
  }
  
  // Ctrl/Cmd+F focuses search
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && !e.shiftKey) {
    e.preventDefault();
    search.focus();
    search.select();
  }
});

search.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); if (matches.length) gotoMatch(current+1); }
});

// Initialize
computeMatches();
