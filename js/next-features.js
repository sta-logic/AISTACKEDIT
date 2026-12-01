// ============================================================================
// AISTACKEDIT - Premium Ek Özellikler Motoru (Next Features)
// ============================================================================

// Global Değişkenler ve Yapılandırma
let autosaveTimeout = null;

// ============================================================================
// 1. Sekmeli Çalışma Sistemi (Tabs System)
// ============================================================================

/**
 * Yeni bir sekme açar veya mevcut sekmeyi aktif hale getirir
 * @param {string} fileId - Açılacak dosya ID'si
 * @param {boolean} triggerLoad - Dosya içeriğini yeniden yüklesin mi?
 */
function openTab(fileId, triggerLoad = true) {
    if (!state.openTabs) state.openTabs = [];
    
    // Dosya VFS'de var mı kontrol et
    const item = vfs.getItem(fileId);
    if (!item || item.type !== 'file') return;

    // Sekmelerde yoksa ekle
    if (!state.openTabs.includes(fileId)) {
        state.openTabs.push(fileId);
    }
    
    state.activeTabId = fileId;
    vfs.activeItemId = fileId;

    if (triggerLoad) {
        loadActiveFile();
        renderFileTree();
    }
    
    renderTabs();
    saveState();
}

/**
 * Bir sekmeyi kapatır
 * @param {string} fileId - Kapatılacak dosya ID'si
 * @param {Event} event - Tıklama olayı
 */
function closeTab(fileId, event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }

    if (!state.openTabs) return;

    state.openTabs = state.openTabs.filter(id => id !== fileId);

    // Eğer aktif sekmeyi kapattıysak yeni bir aktif sekme seçelim
    if (state.activeTabId === fileId) {
        if (state.openTabs.length > 0) {
            state.activeTabId = state.openTabs[state.openTabs.length - 1];
            vfs.activeItemId = state.activeTabId;
            loadActiveFile();
        } else {
            state.activeTabId = null;
            vfs.activeItemId = null;
            leftTextarea.value = "";
            if (leftWysiwyg) leftWysiwyg.innerHTML = "";
            if (rightTextarea) rightTextarea.value = "";
            if (rightWysiwyg) rightWysiwyg.innerHTML = "";
            updatePathDisplay();
        }
        renderFileTree();
    }

    renderTabs();
    saveState();
}

/**
 * Sekmeyi aktif hale getirir
 * @param {string} fileId 
 */
function setActiveTab(fileId) {
    openTab(fileId, true);
}

/**
 * Sekme çubuğunu (Tabs Bar) dinamik olarak render eder
 */
function renderTabs() {
    const tabsBar = document.getElementById('tabsBar');
    if (!tabsBar) return;

    if (!state.openTabs || state.openTabs.length === 0) {
        tabsBar.innerHTML = `<div class="text-[11px] text-muted-soft dark:text-muted italic px-2 py-1 select-none flex items-center gap-1.5"><i class="fas fa-info-circle"></i> Çalışmak istediğiniz dosyaları çift tıklayarak veya sol menüden açarak sekmeye ekleyebilirsiniz.</div>`;
        return;
    }

    tabsBar.innerHTML = '';

    state.openTabs.forEach(id => {
        const file = vfs.getItem(id);
        if (!file) return;

        const isHTML = file.name.endsWith('.html') || file.name.endsWith('.htm');
        const iconClass = isHTML ? 'fas fa-code text-brand-teal' : 'fab fa-markdown text-brand-coral';
        const isActive = state.activeTabId === id;

        // Sekme Butonu
        const tabEl = document.createElement('div');
        tabEl.className = `flex items-center gap-2 px-3 py-1.5 text-xs font-semibold cursor-pointer border-r border-hairline dark:border-surface-dark-elevated transition-all duration-200 select-none relative group h-full ${
            isActive 
                ? 'bg-canvas dark:bg-surface-dark text-brand-coral border-b-2 border-b-brand-coral dark:border-b-brand-coral' 
                : 'text-muted hover:text-ink dark:hover:text-canvas hover:bg-surface-card/40 dark:hover:bg-surface-dark-elevated/40'
        }`;
        
        tabEl.innerHTML = `
            <i class="${iconClass} text-xs"></i>
            <span class="truncate max-w-[120px]" title="${file.name}">${file.name}</span>
            <i class="fas fa-times text-[10px] ml-2 p-0.5 hover:bg-red-500/10 hover:text-red-500 rounded transition duration-150" onclick="closeTab('${id}', event)"></i>
        `;

        tabEl.onclick = () => setActiveTab(id);
        tabsBar.appendChild(tabEl);
    });
}

// ============================================================================
// 2. Sürükle-Bırak / Yapıştır Görselleri Base64'e Dönüştürme
// ============================================================================

/**
 * Sürükle bırak ve yapıştır olay dinleyicilerini editör alanlarına bağlar
 */
function setupMediaDragAndDrop() {
    const targets = [
        { el: leftTextarea, isWysiwyg: false },
        { el: leftWysiwyg, isWysiwyg: true }
    ];

    targets.forEach(({ el, isWysiwyg }) => {
        if (!el) return;

        // Drag Over
        el.addEventListener('dragover', (e) => {
            e.preventDefault();
            el.classList.add('border-brand-teal', 'bg-brand-teal/5', 'dark:bg-brand-teal/10');
        });

        // Drag Leave
        ['dragleave', 'dragend', 'drop'].forEach(evt => {
            el.addEventListener(evt, () => {
                el.classList.remove('border-brand-teal', 'bg-brand-teal/5', 'dark:bg-brand-teal/10');
            });
        });

        // Drop
        el.addEventListener('drop', (e) => {
            e.preventDefault();
            const files = e.dataTransfer.files;
            if (files && files.length > 0) {
                handleImageFiles(files, isWysiwyg);
            }
        });

        // Paste
        el.addEventListener('paste', (e) => {
            const items = (e.clipboardData || e.originalEvent.clipboardData).items;
            const imageFiles = [];
            for (let i = 0; i < items.length; i++) {
                if (items[i].type.indexOf('image/') !== -1) {
                    const blob = items[i].getAsFile();
                    if (blob) imageFiles.push(blob);
                }
            }
            if (imageFiles.length > 0) {
                e.preventDefault();
                handleImageFiles(imageFiles, isWysiwyg);
            }
        });
    });
}

/**
 * Görsel dosyalarını işler ve Base64'e dönüştürerek metne gömer
 * @param {FileList|Array} files 
 * @param {boolean} isWysiwyg 
 */
function handleImageFiles(files, isWysiwyg) {
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Data = event.target.result;
            injectImageContent(base64Data, isWysiwyg, file.name);
        };
        reader.readAsDataURL(file);
    });
}

/**
 * Base64 görsel verisini editöre gömer
 * @param {string} base64Data 
 * @param {boolean} isWysiwyg 
 * @param {string} fileName 
 */
function injectImageContent(base64Data, isWysiwyg, fileName = 'image.png') {
    if (isWysiwyg) {
        // WYSIWYG Editor için görsel gömme
        leftWysiwyg.focus();
        
        // Modern yöntem: range kullanarak insertNode
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            const img = document.createElement('img');
            img.src = base64Data;
            img.alt = fileName;
            img.style.maxWidth = '100%';
            img.style.borderRadius = '8px';
            img.className = 'my-2 inline-block';
            range.deleteContents();
            range.insertNode(img);
            
            // Seçimi imleci görselin sonrasına koyacak şekilde düzenle
            range.setStartAfter(img);
            range.setEndAfter(img);
            sel.removeAllRanges();
            sel.addRange(range);
        } else {
            document.execCommand('insertImage', false, base64Data);
        }
        
        const activeItem = vfs.getItem(vfs.activeItemId);
        if (activeItem) {
            activeItem.content = leftWysiwyg.innerHTML;
            syncEngine('left');
        }
    } else {
        // Textarea (Markdown/HTML) için görsel gömme
        const activeItem = vfs.getItem(vfs.activeItemId);
        if (!activeItem) return;

        const start = leftTextarea.selectionStart;
        const end = leftTextarea.selectionEnd;
        const text = leftTextarea.value;

        const isHTMLMode = leftModeSelect.value === 'html';
        const imageTag = isHTMLMode 
            ? `<img src="${base64Data}" alt="${fileName}" style="max-width:100%; border-radius:8px;"/>`
            : `![${fileName}](${base64Data})`;

        leftTextarea.value = text.substring(0, start) + imageTag + text.substring(end);
        leftTextarea.focus();
        leftTextarea.selectionStart = start + imageTag.length;
        leftTextarea.selectionEnd = start + imageTag.length;

        activeItem.content = leftTextarea.value;
        syncEngine('left');
    }
}

// ============================================================================
// 3. Yerel Sürüm Geçmişi (Autosave Snapshots)
// ============================================================================

/**
 * Sürüm kaydetmeyi debounced (geciktirilmiş) tetikler
 */
function triggerAutosave() {
    if (autosaveTimeout) clearTimeout(autosaveTimeout);
    autosaveTimeout = setTimeout(saveSnapshot, 1500);
}

/**
 * Aktif dosyanın mevcut durumunu bir "Snapshot" olarak kaydeder
 */
function saveSnapshot() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem || activeItem.type !== 'file' || !activeItem.content.trim()) return;

    const storageKey = `aista_snapshots_${activeItem.id}`;
    let snapshots = [];

    try {
        const saved = localStorage.getItem(storageKey);
        if (saved) {
            snapshots = JSON.parse(saved);
        }
    } catch (e) {
        console.warn("Snapshot yükleme hatası:", e);
    }

    // Son sürümle birebir aynı ise gereksiz çoğaltma yapmayalım
    if (snapshots.length > 0 && snapshots[0].content === activeItem.content) {
        return;
    }

    const newSnapshot = {
        content: activeItem.content,
        timestamp: Date.now()
    };

    // Listenin başına ekle ve maksimum 10 sürümde sınırlayalım
    snapshots.unshift(newSnapshot);
    if (snapshots.length > 10) {
        snapshots = snapshots.slice(0, 10);
    }

    localStorage.setItem(storageKey, JSON.stringify(snapshots));

    // Eğer geçmiş paneli açıksa listeyi güncelle
    const historyPanel = document.getElementById('historyPanel');
    if (historyPanel && !historyPanel.classList.contains('hidden')) {
        renderHistory();
    }
}

/**
 * Sürüm geçmişi panelini açar / kapatır
 */
function toggleHistoryPanel() {
    const historyPanel = document.getElementById('historyPanel');
    if (!historyPanel) return;

    historyPanel.classList.toggle('hidden');
    
    // Panel sınıf ve transition stil ayarı
    if (!historyPanel.classList.contains('hidden')) {
        historyPanel.className = "absolute right-0 top-0 w-64 h-full bg-surface-soft dark:bg-surface-dark border-l border-hairline dark:border-surface-dark-elevated p-4 flex flex-col z-30 shadow-2xl transition-all duration-300 transform translate-x-0";
        renderHistory();
    }
}

/**
 * Zaman farkını okunabilir Türkçe metne dönüştürür (Relative Time)
 * @param {number} timestamp 
 * @returns {string}
 */
function getRelativeTime(timestamp) {
    const diff = Date.now() - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 5) return 'Şimdi';
    if (seconds < 60) return `${seconds} sn önce`;
    if (minutes < 60) return `${minutes} dk önce`;
    if (hours < 24) return `${hours} saat önce`;
    
    const date = new Date(timestamp);
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

/**
 * Dosyanın kayıtlı sürüm geçmişini render eder
 */
function renderHistory() {
    const historyContent = document.getElementById('historyContent');
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!historyContent) return;

    if (!activeItem) {
        historyContent.innerHTML = `<div class="text-xs text-muted italic p-4 text-center">Lütfen önce bir dosya açın.</div>`;
        return;
    }

    const storageKey = `aista_snapshots_${activeItem.id}`;
    let snapshots = [];

    try {
        const saved = localStorage.getItem(storageKey);
        if (saved) snapshots = JSON.parse(saved);
    } catch (e) {}

    if (snapshots.length === 0) {
        historyContent.innerHTML = `
            <div class="text-xs text-muted-soft dark:text-muted italic py-6 text-center flex flex-col items-center gap-2">
                <i class="fas fa-history text-lg opacity-40"></i>
                Yazmaya başladığınızda sürümleriniz burada otomatik depolanır.
            </div>
        `;
        return;
    }

    historyContent.innerHTML = '';

    snapshots.forEach((snap, idx) => {
        const card = document.createElement('div');
        card.className = "bg-canvas dark:bg-surface-dark-elevated border border-hairline dark:border-surface-dark rounded-lg p-3 flex flex-col gap-2 shadow-sm transition hover:border-brand-coral group relative";
        
        // İçerik önizleme (Snippet)
        const textPreview = snap.content.trim().substring(0, 45).replace(/[#`*_\n]/g, ' ') + '...';
        const dateFormatted = new Date(snap.timestamp).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

        card.innerHTML = `
            <div class="flex justify-between items-center">
                <span class="text-[11px] font-bold text-brand-coral">${getRelativeTime(snap.timestamp)}</span>
                <span class="text-[10px] text-muted-soft">${dateFormatted}</span>
            </div>
            <p class="text-[11px] text-body dark:text-muted italic truncate leading-relaxed">${textPreview}</p>
            <button onclick="restoreSnapshot(${idx})" class="w-full bg-brand-coral/10 hover:bg-brand-coral text-brand-coral hover:text-white font-bold py-1 px-2 rounded text-[10px] transition-all duration-200 flex items-center justify-center gap-1.5 opacity-90 group-hover:opacity-100">
                <i class="fas fa-undo"></i> Bu Sürüme Dön
            </button>
        `;

        historyContent.appendChild(card);
    });
}

/**
 * Belirli bir sürümü geri yükler
 * @param {number} idx - Geri yüklenecek snapshot indeksi
 */
function restoreSnapshot(idx) {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem) return;

    const storageKey = `aista_snapshots_${activeItem.id}`;
    let snapshots = [];

    try {
        const saved = localStorage.getItem(storageKey);
        if (saved) snapshots = JSON.parse(saved);
    } catch (e) {}

    const selectedSnap = snapshots[idx];
    if (selectedSnap) {
        // Mevcut içeriği yedek olarak listenin en başına kaydedelim (veri kaybını önlemek için)
        saveSnapshot();

        // Sürümü geri yükle
        activeItem.content = selectedSnap.content;
        
        // Editör alanlarını güncelle
        if (leftModeSelect.value === 'wysiwyg') {
            leftWysiwyg.innerHTML = typeof marked !== 'undefined' ? marked.parse(selectedSnap.content) : selectedSnap.content;
        } else if (leftModeSelect.value === 'html') {
            leftTextarea.value = typeof marked !== 'undefined' ? marked.parse(selectedSnap.content) : selectedSnap.content;
        } else {
            leftTextarea.value = selectedSnap.content;
        }

        syncEngine('left');
        renderHistory();

        // Premium Bildirim Animasyonu
        const notification = document.createElement('div');
        notification.className = "fixed top-14 left-1/2 transform -translate-x-1/2 bg-brand-teal text-white font-bold text-xs px-4 py-2 rounded-full shadow-2xl z-50 animate-bounce flex items-center gap-2 border border-white/25";
        notification.innerHTML = `<i class="fas fa-check-circle"></i> Sürüm Başarıyla Geri Yüklendi!`;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 2500);
    }
}

// ============================================================================
// 4. Mobil Responsive & Sticky Switcher
// ============================================================================

const mobileMediaQuery = window.matchMedia('(max-width: 767px)');

/**
 * Görünüm mobil kırılımda mı?
 * @returns {boolean}
 */
function isMobileView() {
    return mobileMediaQuery.matches;
}

/**
 * Panel görünürlüğünün TEK doğruluk kaynağı.
 * Mobilde state.mobileActivePanel, masaüstünde state.viewMode uygulanır.
 * leftPanel/rightPanel üzerindeki .hidden sınıfına yalnızca bu fonksiyon dokunur.
 */
function applyLayout() {
    if (!leftPanel || !rightPanel) return;

    if (isMobileView()) {
        const showEditor = (state.mobileActivePanel || 'editor') === 'editor';
        leftPanel.classList.toggle('hidden', !showEditor);
        rightPanel.classList.toggle('hidden', showEditor);
        updateMobileSwitcherUI();
    } else {
        // Masaüstüne dönüşte drawer'ı ve karartmayı temizle
        setMobileSidebar(false);

        leftPanel.classList.remove('hidden');
        rightPanel.classList.remove('hidden');
        if (state.viewMode === 'focus') {
            rightPanel.classList.add('hidden');
        } else if (state.viewMode === 'reading') {
            leftPanel.classList.add('hidden');
        }
    }
}

/**
 * FAB ikonunu ve ipucunu gerçek panel durumundan türetir
 */
function updateMobileSwitcherUI() {
    const switcherIcon = document.getElementById('mobileSwitcherIcon');
    const switcher = document.getElementById('mobileStickySwitcher');
    if (!switcherIcon || !switcher) return;

    if ((state.mobileActivePanel || 'editor') === 'editor') {
        switcherIcon.className = 'fas fa-eye text-lg';
        switcher.title = 'Önizlemeye Geç';
    } else {
        switcherIcon.className = 'fas fa-pen text-lg';
        switcher.title = 'Editöre Geç';
    }
}

/**
 * Mobil cihazlarda editör ve önizleme panelleri arasında hızlı geçiş yapar
 */
function toggleMobilePanel() {
    state.mobileActivePanel = (state.mobileActivePanel || 'editor') === 'editor' ? 'preview' : 'editor';
    applyLayout();
    saveState();
}

/**
 * Mobil dosya ağacı çekmecesini (drawer) açar/kapatır
 * @param {boolean} open
 */
function setMobileSidebar(open) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) sidebar.classList.toggle('mobile-open', open);
    if (backdrop) backdrop.classList.toggle('active', open);
}

// Pencere boyutu dinleyicisi (debounce'lu) + mobil/masaüstü kırılım geçişi
let responsiveResizeTimeout = null;
window.addEventListener('resize', () => {
    if (responsiveResizeTimeout) clearTimeout(responsiveResizeTimeout);
    responsiveResizeTimeout = setTimeout(applyLayout, 150);
});
if (typeof mobileMediaQuery.addEventListener === 'function') {
    mobileMediaQuery.addEventListener('change', applyLayout);
} else if (typeof mobileMediaQuery.addListener === 'function') {
    mobileMediaQuery.addListener(applyLayout); // eski Safari desteği
}

// ============================================================================
// 5. Başlatıcı ve Olay Bağlayıcılar
// ============================================================================

// Dropdown menüler: dokunmatik cihazlar için tıklama ile aç/kapa
// (masaüstünde hover davranışı CSS'te @media (hover: hover) ile korunur)
document.addEventListener('click', (e) => {
    const container = e.target.closest('.dropdown-container');

    // Başka bir yere tıklanınca açık menüleri kapat
    document.querySelectorAll('.dropdown-container.open').forEach(c => {
        if (c !== container) c.classList.remove('open');
    });

    if (!container) return;

    if (e.target.closest('.dropdown-menu')) {
        // Menü içi eylem: data-keep-open işaretli alanlar menüyü açık tutar
        if (!e.target.closest('[data-keep-open]')) {
            container.classList.remove('open');
        }
    } else {
        container.classList.toggle('open');
    }
});

// Proje ilk açıldığında çalışacak boot kancası
document.addEventListener('DOMContentLoaded', () => {
    // Sekmeleri yükle
    if (!state.openTabs) state.openTabs = [];
    renderTabs();

    // Sürükle bırak ve yapıştır özelliklerini kur
    setTimeout(setupMediaDragAndDrop, 300);

    // Panel düzenini mevcut kırılıma göre uygula
    applyLayout();
});
