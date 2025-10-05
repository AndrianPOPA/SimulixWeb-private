let editor;
let files = {};
let activeFileId = 0;
let nextFileId = 1;
let currentRenameFileId = null;

// Initialize the first file with sample code
files[0] = {
    name: 'main.smlx',
    content: `var i,n: Integer
var S0, Snew: real
var H: heston(S, t, V, a, b, c, d, rho)
read(S0)
for i = 1, 100
  S0 = Snew
end for
write(S0)`
};

require.config({ 
    paths: { 
        'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' 
    }
});

require(['vs/editor/editor.main'], function() {
    // Register custom language
    monaco.languages.register({ id: 'customlang' });
    
    // Define tokenizer for your language
    monaco.languages.setMonarchTokensProvider('customlang', {
        tokenizer: {
            root: [
                // Comments
                [/\/\/.*$/, 'comment'],
                [/\/\*/, 'comment', '@comment'],
    
                // Keywords
                [/\b(var|Integer|real|read|write|for|end|if|then|else|while|do|function|procedure|begin|return)\b/, 'keyword'],
    
                // Special types
                [/\b(heston)\b/, 'type'],
    
                // Numbers
                [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
                [/\d+/, 'number'],
    
                // Strings
                [/"([^"\\]|\\.)*$/, 'string.invalid'],
                [/"/, 'string', '@string'],  
    
                // Identifiers
                [/[a-zA-Z_]\w*/, 'identifier'],
    
                // Operators
                [/[=<>!]=?/, 'operator'],
                [/[+\-*/]/, 'operator'],
    
                // Delimiters
                [/[{}()\[\]]/, '@brackets'],
                [/[;,.]/, 'delimiter'],
                [/:/, 'delimiter.colon'],
            ],
    
            comment: [
                [/[^\/*]+/, 'comment'],
                [/\*\//, 'comment', '@pop'],
                [/[\/*]/, 'comment']
            ],
    
            string: [
                [/[^\\"]+/, 'string'],
                [/"/, 'string', '@pop']
            ],
        }
    });
    
    // Configure autocomplete
    monaco.languages.registerCompletionItemProvider('customlang', {
        provideCompletionItems: function(model, position) {
            const suggestions = [
                {
                    label: 'var',
                    kind: monaco.languages.CompletionItemKind.Keyword,
                    insertText: 'var ',
                    documentation: 'Declare a variable'
                },
                {
                    label: 'Integer',
                    kind: monaco.languages.CompletionItemKind.TypeParameter,
                    insertText: 'Integer',
                    documentation: 'Integer data type'
                },
                {
                    label: 'real',
                    kind: monaco.languages.CompletionItemKind.TypeParameter,
                    insertText: 'real',
                    documentation: 'Real number data type'
                },
                {
                    label: 'for',
                    kind: monaco.languages.CompletionItemKind.Keyword,
                    insertText: 'for ${1:i} = ${2:1}, ${3:10}\n  ${4:// code here}\nend for',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'For loop'
                },
                {
                    label: 'read',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'read(${1:variable})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'Read a value'
                },
                {
                    label: 'write',
                    kind: monaco.languages.CompletionItemKind.Function,
                    insertText: 'write(${1:variable})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'Write a value'
                },
                {
                    label: 'heston',
                    kind: monaco.languages.CompletionItemKind.Class,
                    insertText: 'heston(${1:S}, ${2:t}, ${3:V}, ${4:a}, ${5:b}, ${6:c}, ${7:d}, ${8:rho})',
                    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
                    documentation: 'Heston model for options'
                }
            ];
            
            return { suggestions: suggestions };
        }
    });
    
    // Configure theme for your language
    monaco.editor.defineTheme('customTheme', {
        base: 'vs-dark',
        inherit: true,
        rules: [
            { token: 'keyword', foreground: '569CD6', fontStyle: 'bold' },
            { token: 'type', foreground: '4EC9B0', fontStyle: 'bold' },
            { token: 'identifier', foreground: 'D4D4D4' },
            { token: 'number', foreground: 'B5CEA8' },
            { token: 'number.float', foreground: 'B5CEA8' },
            { token: 'string', foreground: 'CE9178' },
            { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
            { token: 'operator', foreground: 'D4D4D4' },
            { token: 'delimiter', foreground: 'D4D4D4' },
            { token: 'delimiter.colon', foreground: 'D4D4D4', fontStyle: 'bold' }
        ],
        colors: {}
    });
    
    // Create Monaco editor with custom language
    editor = monaco.editor.create(document.getElementById('editor'), {
        value: files[activeFileId].content,
        language: 'customlang',
        theme: 'customTheme',
        automaticLayout: true,
        fontSize: 14,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        wordWrap: 'on',
        suggest: {
            showKeywords: true,
            showSnippets: true,
        }
    });
    
    // Auto-save content when it changes
    editor.onDidChangeModelContent(() => {
        files[activeFileId].content = editor.getValue();
    });
});

function createNewTab() {
    const fileName = `file${nextFileId}.smlx`;
    const fileId = nextFileId++;
    
    // Save current file content
    files[activeFileId].content = editor.getValue();
    
    // Create new file
    files[fileId] = {
        name: fileName,
        content: `// New file ${fileName}
var x: Integer
var y: real

read(x)
write(x)`
    };
    
    // Create tab
    const tabsContainer = document.querySelector('.tabs-container');
    const newTabBtn = tabsContainer.querySelector('.new-tab-btn');
    
    const tab = document.createElement('div');
    tab.className = 'tab';
    tab.setAttribute('data-file-id', fileId);
    tab.innerHTML = `
        <span class="tab-name">${fileName}</span>
        <span class="tab-menu" data-file-id="${fileId}">⋯</span>
        <div class="dropdown-menu" id="menu-${fileId}">
            <div class="dropdown-item" onclick="renameFile(${fileId})">Rename</div>
            <div class="dropdown-item danger" onclick="closeTab(${fileId})">Delete</div>
        </div>
    `;
    
    tabsContainer.insertBefore(tab, newTabBtn);
    
    // Activate new tab
    switchToTab(fileId);
    updateFileCount();
}

function switchToTab(fileId) {
    // Save current file content
    if (editor && files[activeFileId]) {
        files[activeFileId].content = editor.getValue();
    }
    
    // Change active tab visually
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    const targetTab = document.querySelector(`[data-file-id="${fileId}"]`);
    if (targetTab) {
        targetTab.classList.add('active');
    }
    
    // Change editor content
    activeFileId = fileId;
    if (editor) {
        editor.setValue(files[fileId].content);
    }
    
    // Close all open menus
    hideAllMenus();
}

function showTabMenu(event, fileId) {
    console.log('showTabMenu called for fileId:', fileId);
    hideAllMenus();
    
    const menu = document.getElementById(`menu-${fileId}`);
    const tabMenu = event.target;
    
    if (menu && tabMenu) {
        // Get the position of the tab menu button
        const rect = tabMenu.getBoundingClientRect();
        
        // Position the menu below and to the right of the button
        menu.style.left = rect.left + 'px';
        menu.style.top = (rect.bottom + 2) + 'px';
        
        menu.classList.add('show');
    }
}

function hideAllMenus() {
    document.querySelectorAll('.dropdown-menu').forEach(menu => {
        menu.classList.remove('show');
    });
}

function renameFile(fileId) {
    if (fileId == 0) {
        alert('Cannot rename the main.smlx file!');
        return;
    }

    hideAllMenus();
    currentRenameFileId = fileId;
    const currentName = files[fileId].name.replace('.smlx', '');
    document.getElementById('newFileName').value = currentName;
    document.getElementById('renameModal').classList.remove('hidden');
    document.getElementById('newFileName').focus();
    document.getElementById('newFileName').select();
}

function closeRenameModal() {
    document.getElementById('renameModal').classList.add('hidden');
    currentRenameFileId = null;
}

function confirmRename() {
    const newName = document.getElementById('newFileName').value.trim();
    if (newName && currentRenameFileId !== null) {
        const fullName = newName.endsWith('.smlx') ? newName : newName + '.smlx';
        files[currentRenameFileId].name = fullName;
        document.querySelector(`[data-file-id="${currentRenameFileId}"] .tab-name`).textContent = fullName;
    }
    closeRenameModal();
}

function closeTab(fileId) {
    hideAllMenus();
    
    // Don't allow closing the main.smlx file (file ID 0)
    if (fileId == 0) {
        alert('Cannot delete the main.smlx file!');
        return;
    }
    
    // Don't allow closing the last file
    if (Object.keys(files).length <= 1) {
        alert('Cannot close the last file!');
        return;
    }
    
    // Delete file
    delete files[fileId];
    
    // Remove tab
    const tabElement = document.querySelector(`[data-file-id="${fileId}"]`);
    if (tabElement) {
        tabElement.remove();
    }
    
    // If it was the active tab, activate the first available one
    if (fileId == activeFileId) {
        const firstFileId = Object.keys(files)[0];
        switchToTab(parseInt(firstFileId));
    }
    
    updateFileCount();
}

function updateFileCount() {
    const count = Object.keys(files).length;
    document.getElementById('fileCount').textContent = `${count} file${count > 1 ? 's' : ''}`;
}

// Event listener for tab clicks
document.addEventListener('click', function(e) {
    const isMenuButton = e.target.classList.contains('tab-menu');
    const isInsideMenu = e.target.closest('.dropdown-menu');

    if (e.target.closest('.tab') && !isMenuButton && !isInsideMenu) {
        const fileId = parseInt(e.target.closest('.tab').getAttribute('data-file-id'));
        switchToTab(fileId);
    } else if (!isMenuButton && !isInsideMenu) {
        hideAllMenus();
    }
});

// Event listener for tab menu
document.addEventListener('click', function (e) {
    const tabMenu = e.target.closest('.tab-menu');
    if (tabMenu) {
        e.stopPropagation();
        e.preventDefault();
        const fileId = parseInt(tabMenu.getAttribute('data-file-id'));
        showTabMenu(e, fileId);
    }
});

// Event listener for Enter/Escape in modal
document.getElementById('newFileName').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        confirmRename();
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeRenameModal();
        hideAllMenus();
    }
});

// Function to send all files to server
async function runCode() {
    const runButton = document.getElementById('runButton');
    const output = document.getElementById('output');
    
    // Save current file content
    files[activeFileId].content = editor.getValue();
    
    // Check if files exist
    if (Object.keys(files).length === 0) {
        output.innerHTML = '<span class="error">No files available!</span>';
        return;
    }
    
    // Disable button and show loading
    runButton.disabled = true;
    runButton.textContent = '⏳ Compiling...';
    output.innerHTML = '<span class="loading">Sending all files to the server...</span>';
    
    try {
        // Prepare all files for server
        const allFiles = {};
        for (const [fileId, file] of Object.entries(files)) {
            allFiles[file.name] = file.content;
        }
        
        // Send all files to Flask server
        const response = await fetch('/run-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ files: allFiles })
        });
        
        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }
        
        // Read response as text (output.txt file content)
        const outputText = await response.text();
        
        // Display file content in output panel
        output.innerHTML = `<span class="success">✓ Successfully compiled (${Object.keys(allFiles).length} files processed):</span>\n\n${outputText}`;
        
    } catch (error) {
        output.innerHTML = `<span class="error">✗ Error communicating with server:</span>\n\n${error.message}`;
    }
    
    // Re-enable button
    runButton.disabled = false;
    runButton.textContent = '▶ RUN';
}

// Event listener for run button
document.getElementById('runButton').addEventListener('click', runCode);

// Shortcut Ctrl+Enter to run code
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
    }
});

// Shortcut Ctrl+N for new file
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault(); 
        createNewTab();
    }
});

// Shortcut F2 for rename
document.addEventListener('keydown', function(e) {
    if (e.key === 'F2') {
        e.preventDefault();
        renameFile(activeFileId);
    }
});
