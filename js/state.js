// ============================================
// Global Durum ve VFS Örneği
// ============================================

let vfs = new VirtualFileSystem();

let state = {
    isSidebarCollapsed: false,
    theme: 'dark',
    viewMode: 'split',
    clipboardItem: null, // Kesilen öğenin ID'si
    fontSize: 14,
    isSyncScrollEnabled: true,
    openTabs: [],       // Açık sekme dosya ID'leri
    activeTabId: null,  // Aktif sekme dosya ID'si
    mobileActivePanel: 'editor' // Mobilde görünen panel: 'editor' | 'preview'
};

// localStorage'dan yükle
function loadState() {
    try {
        const saved = localStorage.getItem('aista_vfs_state');
        if (saved) {
            const data = JSON.parse(saved);
            if (data.vfs) {
                vfs.import(JSON.stringify({ version: '2.0', timestamp: new Date().toISOString(), items: data.vfs }));
            }
            state = { ...state, ...data.state };
        }
    } catch (e) {
        console.warn('State yükleme hatası, temiz başlangıç yapılıyor.');
    }
}

function saveState() {
    try {
        const data = {
            vfs: Array.from(vfs.items.entries()).map(([id, item]) => ({ id, ...item })),
            state
        };
        localStorage.setItem('aista_vfs_state', JSON.stringify(data));
    } catch (e) {
        console.error('State kaydetme hatası:', e);
    }
}

// DOM Referansları
const leftTextarea = document.getElementById('leftTextarea');
const leftWysiwyg = document.getElementById('leftWysiwyg');
const rightTextarea = document.getElementById('rightTextarea');
const rightWysiwyg = document.getElementById('rightWysiwyg');
const leftModeSelect = document.getElementById('leftModeSelect');
const rightModeSelect = document.getElementById('rightModeSelect');
const leftPanel = document.getElementById('leftPanel');
const rightPanel = document.getElementById('rightPanel');
const fileTreeContainer = document.getElementById('fileTreeContainer');
