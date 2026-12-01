// ============================================
// Klavye Kısayolları (Shortcuts)
// ============================================

window.addEventListener('keydown', (e) => {
    const isCtrl = e.ctrlKey || e.metaKey;
    const isShift = e.shiftKey;
    const isAlt = e.altKey;
    const key = e.key.toLowerCase();

    // Kaydet (Dışa Aktar)
    if (isCtrl && key === 's') {
        e.preventDefault();
        exportWorkspace();
    }
    // Kalın
    if (isCtrl && key === 'b') {
        e.preventDefault();
        injectFormat('bold');
    }
    // İtalik
    if (isCtrl && key === 'i') {
        e.preventDefault();
        injectFormat('italic');
    }
    // Başlık (H1 varsayılan)
    if (isCtrl && isShift && key === 'h') {
        e.preventDefault();
        injectFormat('h1');
    }
    // Kod Bloğu
    if (isCtrl && isShift && key === 'k') {
        e.preventDefault();
        injectFormat('code');
    }
    // Sırasız Liste
    if (isCtrl && isShift && key === 'u') {
        e.preventDefault();
        injectFormat('ul');
    }
    // Sıralı Liste
    if (isCtrl && isShift && key === 'o') {
        e.preventDefault();
        injectFormat('ol');
    }
    // Alıntı
    if (isCtrl && isShift && key === 'q') {
        e.preventDefault();
        injectFormat('quote');
    }
    // Tablo
    if (isAlt && key === 't') {
        e.preventDefault();
        injectFormat('table');
    }
    // AI İzlerini Sil (Özel Kısayol: Ctrl+Enter)
    if (isCtrl && key === 'enter') {
        e.preventDefault();
        cleanAIWatermarks();
    }
    // Bul (Ctrl+F)
    if (isCtrl && key === 'f') {
        e.preventDefault();
        toggleFindReplace(true, false);
    }
    // Bul ve Değiştir (Ctrl+H)
    if (isCtrl && key === 'h') {
        e.preventDefault();
        toggleFindReplace(true, true);
    }
});

// ============================================
// Başlangıç (Bootstrap)
// ============================================

function boot() {
    // marked breaks yapılandırması (Enter sorunu çözümü)
    if (typeof marked !== 'undefined') {
        if (typeof marked.setOptions === 'function') {
            marked.setOptions({ breaks: true, gfm: true });
        } else if (typeof marked.use === 'function') {
            marked.use({ breaks: true, gfm: true });
        }
    }

    // WYSIWYG Enter normalizasyonu (Tarayıcılar arası standardizasyon)
    try {
        document.execCommand('defaultParagraphSeparator', false, 'p');
    } catch (e) {
        console.warn("WYSIWYG paragraph separator ayarlanamadı:", e);
    }

    loadState();
    applyTheme();
    applyFontSize();
    updateSyncScrollUI();
    const sidebar = document.getElementById('sidebar');
    if (state.isSidebarCollapsed) sidebar.classList.add('collapsed');
    else sidebar.classList.remove('collapsed');
    setViewMode(state.viewMode);
    renderFileTree();
    loadActiveFile();

    // Global sidebar context menu blocker
    document.getElementById('fileTreeContainer').addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    }, false);
}

boot();
