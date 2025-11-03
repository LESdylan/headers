const vscode = require('vscode');
const path = require('path');

function activate(context) {
    let disposable = vscode.commands.registerCommand('extension.insertHeader', async function () {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor found');
            return;
        }

        const config = vscode.workspace.getConfiguration('customHeader');
        const author = config.get('author');
        const email = config.get('email');
        const projectName = config.get('projectName');
        const width = config.get('width');

        const fileName = path.basename(editor.document.fileName);
        const now = new Date();
        const createdDate = formatDate(now);
        const updatedDate = formatDate(now);

        const header = generateHeader(fileName, author, email, createdDate, updatedDate, width);

        // Replace existing header (ours or 42's) or insert at file start
        const range = findHeaderRange(editor.document);
        await editor.edit(editBuilder => {
            editBuilder.replace(range, header);
        });

        vscode.window.showInformationMessage('Header inserted successfully!');
    });
    context.subscriptions.push(disposable);

    // If a 42 header appears at the top, replace it with our custom header shortly after
    context.subscriptions.push(vscode.workspace.onDidChangeTextDocument(async (e) => {
        const editor = vscode.window.visibleTextEditors.find(ed => ed.document === e.document);
        if (!editor) return;
        if (!has42Header(editor.document)) return;

        // Defer slightly to let other extensions finish their edits
        setTimeout(async () => {
            try {
                const cfg = vscode.workspace.getConfiguration('customHeader');
                const author = cfg.get('author');
                const email = cfg.get('email');
                const width = cfg.get('width');
                const fileName = path.basename(editor.document.fileName);
                const now = new Date();
                const header = generateHeader(fileName, author, email, formatDate(now), formatDate(now), width);

                const range = findHeaderRange(editor.document);
                await editor.edit(editBuilder => {
                    editBuilder.replace(range, header);
                });
            } catch (_) {
                // no-op
            }
        }, 50);
    }));
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
}

function generateHeader(fileName, author, email, createdDate, updatedDate, width) {
    const commentStyle = getCommentStyle(fileName);
    const leftMarker = commentStyle.left;
    const rightMarker = commentStyle.right;

    const topBottom = leftMarker + ' ' + '='.repeat(width - 4) + ' ' + rightMarker;
    const emptyLine = leftMarker + ' '.repeat(width - 2) + rightMarker;
    
    // Custom design without 42 references
    const titleLine = centerText('FILE HEADER', width, leftMarker, rightMarker);
    const separatorLine = leftMarker + ' ' + '-'.repeat(width - 4) + ' ' + rightMarker;
    const fileNameLine = formatInfoLine('File', fileName, width, leftMarker, rightMarker);
    const authorLine = formatInfoLine('Author', author, width, leftMarker, rightMarker);
    const emailLine = formatInfoLine('Email', email, width, leftMarker, rightMarker);
    const createdLine = formatInfoLine('Created', createdDate, width, leftMarker, rightMarker);
    const updatedLine = formatInfoLine('Updated', updatedDate, width, leftMarker, rightMarker);

    return `${topBottom}\n${emptyLine}\n${titleLine}\n${separatorLine}\n${fileNameLine}\n${authorLine}\n${emailLine}\n${createdLine}\n${updatedLine}\n${emptyLine}\n${topBottom}\n\n`;
}

function centerText(text, width, leftMarker, rightMarker) {
    const totalPadding = width - text.length - 2;
    const leftPadding = Math.floor(totalPadding / 2);
    const rightPadding = totalPadding - leftPadding;
    return leftMarker + ' '.repeat(leftPadding) + text + ' '.repeat(rightPadding) + rightMarker;
}

function formatInfoLine(label, value, width, leftMarker, rightMarker) {
    const labelPart = `${label}:`.padEnd(12);
    const content = labelPart + value;
    const padding = width - content.length - 4;
    return leftMarker + '  ' + content + ' '.repeat(padding) + rightMarker;
}

function getCommentStyle(fileName) {
    const ext = path.extname(fileName).toLowerCase();
    
    const styles = {
        '.js': { left: '//', right: '', content: '//' },
        '.ts': { left: '//', right: '', content: '//' },
        '.jsx': { left: '//', right: '', content: '//' },
        '.tsx': { left: '//', right: '', content: '//' },
        '.c': { left: '/*', right: '*/', content: '**' },
        '.h': { left: '/*', right: '*/', content: '**' },
        '.cpp': { left: '//', right: '', content: '//' },
        '.hpp': { left: '//', right: '', content: '//' },
        '.py': { left: '#', right: '#', content: '#' },
        '.rb': { left: '#', right: '#', content: '#' },
        '.sh': { left: '#', right: '#', content: '#' },
        '.yaml': { left: '#', right: '#', content: '#' },
        '.yml': { left: '#', right: '#', content: '#' },
        '.html': { left: '<!--', right: '-->', content: '' },
        '.xml': { left: '<!--', right: '-->', content: '' },
        '.css': { left: '/*', right: '*/', content: '**' },
        '.scss': { left: '//', right: '', content: '//' },
        '.java': { left: '//', right: '', content: '//' },
        '.go': { left: '//', right: '', content: '//' },
        '.rs': { left: '//', right: '', content: '//' },
        '.php': { left: '//', right: '', content: '//' },
        '.sql': { left: '--', right: '--', content: '--' }
    };

    return styles[ext] || { left: '#', right: '#', content: '#' };
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};

// Detects presence of a 42-like header in the first ~30 lines
function has42Header(doc) {
    const head = doc.getText(new vscode.Range(0, 0, Math.min(30, doc.lineCount), 0));
    // Heuristics: stars box + "By:" + (42 email OR typical 42 ASCII markers)
    return (
        /By:\s+.+<.+@.+42\./i.test(head) ||
        /:::\s+::::::::::/i.test(head) ||
        (/^\s*[#/*].*\*{6,}.*$/m.test(head) && /Updated:\s+/i.test(head) && /Created:\s+/i.test(head))
    );
}

// Returns a range covering the existing header (ours or 42's) or an empty range at file start
function findHeaderRange(doc) {
    const maxScan = Math.min(40, doc.lineCount);
    let endLine = 0;

    // If our header exists (center title "FILE HEADER"), or a 42-like header, replace up to first blank line or 15 lines
    const head = doc.getText(new vscode.Range(0, 0, maxScan, 0));
    const looksLikeHeader = /FILE HEADER/.test(head) || has42Header(doc);

    if (looksLikeHeader) {
        for (let i = 0; i < maxScan; i++) {
            const line = doc.lineAt(i).text;
            if (line.trim() === '') {
                endLine = i + 1;
                break;
            }
        }
        if (endLine === 0) endLine = Math.min(15, maxScan);
        return new vscode.Range(new vscode.Position(0, 0), new vscode.Position(endLine, 0));
    }

    // No header detected: return empty range at the start (pure insertion)
    return new vscode.Range(new vscode.Position(0, 0), new vscode.Position(0, 0));
}
