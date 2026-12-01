// ============================================
// Bul ve Değiştir (Find & Replace) Mantığı
// ============================================

let findMatches = [];
let currentMatchIndex = -1;

function toggleFindReplace(show, withReplace = true) {
    const panel = document.getElementById('findReplacePanel');
    const replaceSection = document.getElementById('replaceSection');
    const findInput = document.getElementById('findInput');

    if (show === undefined) show = !panel.classList.contains('active');

    if (show) {
        panel.classList.add('active');
        replaceSection.style.display = withReplace ? 'flex' : 'none';
        setTimeout(() => {
            findInput.focus();
            findInput.select();
        }, 10);
        onFindInput();
    } else {
        panel.classList.remove('active');
        syncEngine('left'); // Vurguları temizlemek için yeniden render et
    }
}

// Aranan metindeki regex özel karakterlerini kaçırır
function escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Büyük/küçük harf duyarsız arama için ortak regex (vurgu, sayım ve değiştirme aynı mantığı kullanır)
function buildFindRegex(query) {
    return new RegExp(escapeRegExp(query), 'gi');
}

function onFindInput() {
    const query = document.getElementById('findInput').value;
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem || !query) {
        findMatches = [];
        updateFindUI();
        return;
    }

    const content = activeItem.content;
    findMatches = [];
    for (const m of content.matchAll(buildFindRegex(query))) {
        findMatches.push(m.index);
    }

    currentMatchIndex = findMatches.length > 0 ? 0 : -1;
    updateFindUI();
    if (currentMatchIndex !== -1) scrollToMatch(false); // Yazarken odağı kaydırma
}

function updateFindUI() {
    const countLabel = document.getElementById('findCount');
    if (findMatches.length === 0) {
        countLabel.textContent = "0/0";
    } else {
        countLabel.textContent = `${currentMatchIndex + 1}/${findMatches.length}`;
    }
    highlightInPreview();
}

function highlightInPreview() {
    const query = document.getElementById('findInput').value;
    const preview = document.getElementById('rightWysiwyg');
    if (!preview) return;

    // Önceki vurguları temizle (basit bir yöntem, HTML'i bozmamaya dikkat ederek)
    // Not: marked.parse sonrası ham HTML üzerinde işlem yapıyoruz
    if (!query || query.length < 2) {
        syncEngine('left'); // Temizlemek için sync et
        return;
    }

    const activeItem = vfs.getItem(vfs.activeItemId);
    let html = marked.parse(activeItem.content);

    // Regex ile metin içindeki kelimeleri bulup wrap et (HTML taglerini atlayarak)
    const regex = new RegExp(`(${escapeRegExp(query)})(?![^<]*>)`, 'gi');
    let matchCount = 0;
    html = html.replace(regex, (match) => {
        const className = (matchCount === currentMatchIndex) ? 'search-highlight search-highlight-active' : 'search-highlight';
        matchCount++;
        return `<span class="${className}">${match}</span>`;
    });

    preview.innerHTML = html;

    // Aktif vurguya scroll yap
    const activeEl = preview.querySelector('.search-highlight-active');
    if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

function findNext() {
    if (findMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex + 1) % findMatches.length;
    updateFindUI();
    scrollToMatch(false);
}

function findPrev() {
    if (findMatches.length === 0) return;
    currentMatchIndex = (currentMatchIndex - 1 + findMatches.length) % findMatches.length;
    updateFindUI();
    scrollToMatch(false);
}

function scrollToMatch(shouldFocus = false) {
    if (currentMatchIndex === -1) return;
    const query = document.getElementById('findInput').value;
    const pos = findMatches[currentMatchIndex];

    if (leftModeSelect.value === 'markdown') {
        if (shouldFocus) leftTextarea.focus();
        leftTextarea.setSelectionRange(pos, pos + query.length);

        // Seçili alana scroll yap
        const lineHeight = parseInt(getComputedStyle(leftTextarea).lineHeight);
        const textBefore = leftTextarea.value.substring(0, pos);
        const linesBefore = textBefore.split('\n').length;
        leftTextarea.scrollTop = (linesBefore - 5) * lineHeight;
    }
}

function replaceNext() {
    if (currentMatchIndex === -1) return;
    const query = document.getElementById('findInput').value;
    const replaceText = document.getElementById('replaceInput').value;
    const activeItem = vfs.getItem(vfs.activeItemId);

    const pos = findMatches[currentMatchIndex];
    const content = activeItem.content;
    activeItem.content = content.substring(0, pos) + replaceText + content.substring(pos + query.length);

    leftTextarea.value = activeItem.content;
    syncEngine('left');
    onFindInput(); // Maçları yeniden hesapla
}

function replaceAll() {
    const query = document.getElementById('findInput').value;
    const replaceText = document.getElementById('replaceInput').value;
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem || !query) return;

    const content = activeItem.content;
    const newContent = content.replace(buildFindRegex(query), () => replaceText);

    if (content !== newContent) {
        activeItem.content = newContent;
        leftTextarea.value = newContent;
        syncEngine('left');
        onFindInput();
    }
}
