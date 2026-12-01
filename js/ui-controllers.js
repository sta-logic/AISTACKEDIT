// ============================================
// Tema, Görünüm ve Yardımcı UI İşlevleri
// ============================================

function toggleToC() {
    const tocPanel = document.getElementById('tocPanel');
    state.isToCVisible = !state.isToCVisible;
    if (state.isToCVisible) {
        tocPanel.classList.remove('hidden');
        setTimeout(() => tocPanel.classList.add('active'), 10);
    } else {
        tocPanel.classList.remove('active');
        setTimeout(() => tocPanel.classList.add('hidden'), 300);
    }
    saveState();
}

function generateToC(markdown) {
    const tocContent = document.getElementById('tocContent');
    const tocPanel = document.getElementById('tocPanel');
    if (!tocContent || !tocPanel) return;

    const allHeaders = rightWysiwyg.querySelectorAll('h1, h2, h3, h4, h5, h6');

    if (allHeaders.length < 2) {
        tocPanel.classList.remove('active');
        setTimeout(() => tocPanel.classList.add('hidden'), 300);
        return;
    }

    if (state.isToCVisible) {
        tocPanel.classList.remove('hidden');
        tocPanel.classList.add('active');
    }

    tocContent.innerHTML = '';

    allHeaders.forEach((header, index) => {
        const level = parseInt(header.tagName.substring(1));
        const text = header.innerText.trim();
        const item = document.createElement('div');
        item.className = `toc-item`;
        item.style.paddingLeft = `${(level - 1) * 12}px`;
        item.innerText = text;
        item.onclick = () => {
            header.scrollIntoView({ behavior: 'smooth' });
        };
        tocContent.appendChild(item);
    });
}

async function showShortcuts() {
    const shortcutsHTML = `
        <div class="space-y-3 text-sm">
            <div class="flex justify-between border-b border-hairline pb-1"><span>Kaydet (Export)</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+S</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Kalın</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+B</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>İtalik</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+I</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Başlık (H1)</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+Shift+H</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Kod Bloğu</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+Shift+K</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Liste (Sırasız)</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+Shift+U</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Liste (Sıralı)</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+Shift+O</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Alıntı</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+Shift+Q</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Tablo</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Alt+T</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Bul</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+F</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1"><span>Bul ve Değiştir</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px] font-bold">Ctrl+H</kbd></div>
            <div class="flex justify-between border-b border-hairline pb-1 text-brand-coral font-bold"><span>AI İzlerini Sil</span><kbd class="bg-surface-dark-shortkey px-1 rounded text-[10px]">Ctrl+Enter</kbd></div>
        </div>
    `;
    await showModal('Klavye Kısayolları', shortcutsHTML, '', 'html');
}

function adjustFontSize(delta) {
    state.fontSize = (state.fontSize || 14) + delta;
    if (state.fontSize < 8) state.fontSize = 8;
    if (state.fontSize > 32) state.fontSize = 32;

    applyFontSize();
    saveState();
}

function applyFontSize() {
    const size = state.fontSize || 14;
    const targets = [
        document.getElementById('leftTextarea'),
        document.getElementById('leftWysiwyg'),
        document.getElementById('rightTextarea'),
        document.getElementById('rightWysiwyg')
    ];

    targets.forEach(el => {
        if (el) {
            el.style.fontSize = size + 'px';
            if (el.classList.contains('prose')) {
                el.style.setProperty('font-size', size + 'px', 'important');
            }
        }
    });
}

function copyToClipboard(btn) {
    const content = rightModeSelect.value === 'wysiwyg' ? rightWysiwyg.innerHTML : rightTextarea.value;
    navigator.clipboard.writeText(content).then(() => {
        if (btn) {
            const originalHTML = btn.innerHTML;
            btn.innerHTML = `<i class="fas fa-check text-emerald-500 animate-bounce"></i> Kopyalandı!`;
            btn.classList.add('text-emerald-500', 'border-emerald-500');
            btn.classList.remove('text-muted');
            setTimeout(() => {
                btn.innerHTML = originalHTML;
                btn.classList.remove('text-emerald-500', 'border-emerald-500');
                btn.classList.add('text-muted');
            }, 2000);
        }
    }).catch(err => {
        console.error("Kopyalama hatası:", err);
    });
}

function downloadRendered() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    const content = rightModeSelect.value === 'wysiwyg' ? rightWysiwyg.innerHTML : rightTextarea.value;
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeItem.name.split('.')[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
}

function applyTheme() {
    if (state.theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.getElementById('themeIcon').className = "fas fa-sun text-brand-amber";
    } else {
        document.documentElement.classList.remove('dark');
        document.getElementById('themeIcon').className = "fas fa-moon text-muted";
    }
}

document.getElementById('themeToggleBtn').onclick = () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
};

document.getElementById('toggleSidebarBtn').onclick = () => {
    const sidebar = document.getElementById('sidebar');

    // Mobilde hamburger, çekmeceyi (drawer) yönetir; collapsed durumuna dokunmaz
    if (typeof isMobileView === 'function' && isMobileView()) {
        setMobileSidebar(!sidebar.classList.contains('mobile-open'));
        return;
    }

    state.isSidebarCollapsed = !state.isSidebarCollapsed;
    if (state.isSidebarCollapsed) sidebar.classList.add('collapsed');
    else sidebar.classList.remove('collapsed');
    saveState();
};

function setViewMode(mode) {
    state.viewMode = mode;
    const sidebar = document.getElementById('sidebar');
    const onMobile = typeof isMobileView === 'function' && isMobileView();

    if (mode === 'focus' && !onMobile) {
        sidebar.classList.add('collapsed');
        state.isSidebarCollapsed = true;
    }

    // Panel görünürlüğü tek merkezden yönetilir (next-features.js)
    if (typeof applyLayout === 'function') {
        applyLayout();
    } else {
        leftPanel.classList.remove('hidden');
        rightPanel.classList.remove('hidden');
        if (mode === 'focus') rightPanel.classList.add('hidden');
        else if (mode === 'reading') leftPanel.classList.add('hidden');
    }

    document.querySelectorAll('.view-mode-btn').forEach(btn => {
        btn.classList.remove('bg-gray-200', 'dark:bg-gray-700', 'ring-1', 'ring-blue-500');
    });
    const activeBtnId = mode === 'split' ? 'viewSplitBtn' : mode === 'focus' ? 'viewFocusBtn' : 'viewReadingBtn';
    const activeBtn = document.getElementById(activeBtnId);
    if (activeBtn) activeBtn.classList.add('bg-gray-200', 'dark:bg-gray-700', 'ring-1', 'ring-blue-500');
    saveState();
}
