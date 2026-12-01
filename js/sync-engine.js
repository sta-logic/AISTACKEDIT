// ============================================
// Senkronizasyon Motoru
// ============================================

let isSyncing = false;
function syncEngine(sourceSide) {
    if (isSyncing) return;
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem || activeItem.type !== 'file') return;

    isSyncing = true;
    let currentHTML = "";
    let currentMD = "";
    const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
    // Turndown başlık içindeki "1." yazısını gereksiz kaçırıyor ("### 1\. Başlık"); sadece başlık satırlarında geri al
    const turndownMD = (html) => td.turndown(html).replace(/^(#{1,6} \d+)\\\./gm, '$1.');

    try {
        if (sourceSide === 'left') {
            if (leftModeSelect.value === 'markdown') {
                currentMD = leftTextarea.value;
                currentHTML = marked.parse(currentMD);
            } else if (leftModeSelect.value === 'wysiwyg') {
                currentHTML = leftWysiwyg.innerHTML;
                currentMD = turndownMD(currentHTML);
            } else {
                currentHTML = leftTextarea.value;
                currentMD = turndownMD(currentHTML);
            }
            activeItem.content = currentMD;
        } else {
            if (rightModeSelect.value === 'markdown') {
                currentMD = rightTextarea.value;
                currentHTML = marked.parse(currentMD);
            } else if (rightModeSelect.value === 'wysiwyg') {
                currentHTML = rightWysiwyg.innerHTML;
                currentMD = turndownMD(currentHTML);
            } else {
                currentHTML = rightTextarea.value;
                currentMD = turndownMD(currentHTML);
            }
            activeItem.content = currentMD;
        }

        // UI Güncelleme (Sadece karşı tarafı güncelle)
        if (sourceSide === 'left') {
            if (rightModeSelect.value === 'wysiwyg') {
                rightWysiwyg.innerHTML = currentHTML;
            }
            else if (rightModeSelect.value === 'html') rightTextarea.value = currentHTML;
            else if (rightModeSelect.value === 'markdown') rightTextarea.value = currentMD;
        } else {
            if (leftModeSelect.value === 'markdown') leftTextarea.value = currentMD;
            else if (leftModeSelect.value === 'wysiwyg') {
                leftWysiwyg.innerHTML = currentHTML;
            }
            else if (leftModeSelect.value === 'html') leftTextarea.value = currentHTML;
        }

        saveState();
        if (typeof triggerAutosave === 'function') {
            triggerAutosave();
        }
        calculateMetrics();
        scanForAIWatermarks();
        generateToC(currentMD);
        updatePathDisplay();

        // Dinamik Prism Syntax Highlighting Tetikleme (Performans Optimize)
        if (typeof Prism !== 'undefined') {
            const leftWysiwyg = document.getElementById('leftWysiwyg');
            const rightWysiwyg = document.getElementById('rightWysiwyg');
            if (leftWysiwyg && !leftWysiwyg.classList.contains('hidden')) {
                Prism.highlightAllUnder(leftWysiwyg);
            }
            if (rightWysiwyg && !rightWysiwyg.classList.contains('hidden')) {
                Prism.highlightAllUnder(rightWysiwyg);
            }
        }
    } catch (err) {
        console.error("Sync Hatası:", err);
    } finally {
        isSyncing = false;
    }
}

function handleMatrixChange(panel) {
    if (panel === 'left') {
        if (leftModeSelect.value === 'wysiwyg') {
            leftTextarea.classList.add('hidden');
            leftWysiwyg.classList.remove('hidden');
        } else {
            leftTextarea.classList.remove('hidden');
            leftWysiwyg.classList.add('hidden');
        }
    } else {
        if (rightModeSelect.value === 'wysiwyg') {
            rightTextarea.classList.add('hidden');
            rightWysiwyg.classList.remove('hidden');
        } else {
            rightTextarea.classList.remove('hidden');
            rightWysiwyg.classList.add('hidden');
        }
    }
    syncEngine('left');
}

// Event Listeners for Sync
['input', 'keyup', 'paste'].forEach(evt => {
    leftTextarea.addEventListener(evt, () => syncEngine('left'));
    leftWysiwyg.addEventListener(evt, () => syncEngine('left'));
    rightTextarea.addEventListener(evt, () => syncEngine('right'));
    rightWysiwyg.addEventListener(evt, () => syncEngine('right'));
});

// ============================================
// Senkron Kaydırma (Sync Scroll)
// ============================================

function toggleSyncScroll() {
    state.isSyncScrollEnabled = !state.isSyncScrollEnabled;
    updateSyncScrollUI();
    saveState();
}

function updateSyncScrollUI() {
    const btn = document.getElementById('syncScrollBtn');
    const icon = document.getElementById('syncScrollIcon');
    if (state.isSyncScrollEnabled) {
        btn.classList.add('text-brand-coral');
        icon.className = 'fas fa-link';
    } else {
        btn.classList.remove('text-brand-coral');
        icon.className = 'fas fa-unlink';
    }
}

let isScrolling = false;
function handleScroll(source, target) {
    if (!state.isSyncScrollEnabled || isScrolling) return;
    // Mobilde tek panel görünür; senkron kaydırma anlamsızdır
    if (typeof isMobileView === 'function' && isMobileView()) return;

    isScrolling = true;
    const percentage = source.scrollTop / (source.scrollHeight - source.clientHeight);
    target.scrollTop = percentage * (target.scrollHeight - target.clientHeight);

    // Diğer panelin de scroll olayını tetiklemesini engellemek için kısa bir timeout
    setTimeout(() => { isScrolling = false; }, 50);
}

// Scroll dinleyicilerini ekle
[
    { s: 'leftTextarea', t: 'rightWysiwyg' },
    { s: 'leftWysiwyg', t: 'rightWysiwyg' },
    { s: 'rightWysiwyg', t: 'leftTextarea' },
    { s: 'rightWysiwyg', t: 'leftWysiwyg' },
    { s: 'rightTextarea', t: 'leftTextarea' },
    { s: 'rightTextarea', t: 'leftWysiwyg' }
].forEach(pair => {
    const sourceEl = document.getElementById(pair.s);
    const targetEl = document.getElementById(pair.t);
    if (sourceEl && targetEl) {
        sourceEl.addEventListener('scroll', () => {
            // Sadece görünür olan paneller arasında senkronize et
            if (!sourceEl.classList.contains('hidden') && !targetEl.classList.contains('hidden')) {
                handleScroll(sourceEl, targetEl);
            }
        });
    }
});

// ============================================
// Markdown Format Enjeksiyonu
// ============================================

function injectFormat(type) {
    if (leftModeSelect.value === 'markdown') {
        let start = leftTextarea.selectionStart;
        let end = leftTextarea.selectionEnd;
        let text = leftTextarea.value;
        let selected = text.substring(start, end);

        let prefix = "";
        let suffix = "";
        let placeholder = "";

        if (type === 'bold') {
            prefix = "**";
            suffix = "**";
            placeholder = "kalın";
        } else if (type === 'italic') {
            prefix = "*";
            suffix = "*";
            placeholder = "italik";
        } else if (type === 'h1') {
            prefix = "\n# ";
            suffix = "\n";
            placeholder = "Başlık 1";
        } else if (type === 'h2') {
            prefix = "\n## ";
            suffix = "\n";
            placeholder = "Başlık 2";
        } else if (type === 'ul') {
            prefix = "\n- ";
            suffix = "\n";
            placeholder = "Liste Elemanı";
        } else if (type === 'ol') {
            prefix = "\n1. ";
            suffix = "\n";
            placeholder = "Liste Elemanı";
        } else if (type === 'code') {
            prefix = "```\n";
            suffix = "\n```";
            placeholder = "kod";
        } else if (type === 'quote') {
            prefix = "\n> ";
            suffix = "\n";
            placeholder = "Alıntı";
        } else if (type === 'table') {
            prefix = "\n| Başlık 1 | Başlık 2 |\n| --- | --- |\n| Hücre 1 | Hücre 2 |\n";
            suffix = "";
            placeholder = "";
        }
        let selectedOrPlaceholder = selected || placeholder;
        let tag = prefix + selectedOrPlaceholder + suffix;

        let scrollTop = leftTextarea.scrollTop;
        let scrollLeft = leftTextarea.scrollLeft;

        leftTextarea.value = text.substring(0, start) + tag + text.substring(end);
        syncEngine('left');

        // Cursor / seçim pozisyonunu mükemmel bir UX ile ayarla
        let newStart, newEnd;
        if (type === 'table') {
            newStart = start + tag.length;
            newEnd = start + tag.length;
        } else {
            newStart = start + prefix.length;
            newEnd = start + prefix.length + selectedOrPlaceholder.length;
        }

        leftTextarea.focus();
        leftTextarea.setSelectionRange(newStart, newEnd);
        leftTextarea.scrollTop = scrollTop;
        leftTextarea.scrollLeft = scrollLeft;
    } else if (leftModeSelect.value === 'wysiwyg') {
        document.execCommand(type === 'bold' ? 'bold' : type === 'italic' ? 'italic' : 'insertHTML', false, type === 'code' ? '<code>kod</code>' : null);
        syncEngine('left');
    }
}
