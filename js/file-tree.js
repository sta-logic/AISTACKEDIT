// ============================================
// Dosya Ağacı Render ve Yönetimi
// ============================================

function renderFileTree() {
    fileTreeContainer.innerHTML = "";
    const root = vfs.getItem(vfs.rootId);
    if (root) {
        renderTreeNode(root, fileTreeContainer, 0);
    }
    updatePathDisplay();
}

function renderTreeNode(item, container, depth) {
    if (item.type === 'folder') {
        const folderDiv = document.createElement('div');
        folderDiv.className = `tree-folder p-2 rounded cursor-pointer flex items-center justify-between group ${vfs.activeItemId === item.id ? 'active' : ''}`;
        folderDiv.style.paddingLeft = `${depth * 12 + 8}px`;
        folderDiv.setAttribute('data-id', item.id);
        folderDiv.draggable = true;

        // Drag & Drop Olayları
        folderDiv.ondragstart = (e) => {
            e.dataTransfer.setData('text/plain', item.id);
            folderDiv.classList.add('opacity-50');
        };
        folderDiv.ondragend = () => folderDiv.classList.remove('opacity-50');
        folderDiv.ondragover = (e) => {
            e.preventDefault();
            folderDiv.classList.add('bg-blue-500/10');
        };
        folderDiv.ondragleave = () => folderDiv.classList.remove('bg-blue-500/10');
        folderDiv.ondrop = (e) => {
            e.preventDefault();
            folderDiv.classList.remove('bg-blue-500/10');
            const draggedId = e.dataTransfer.getData('text/plain');
            if (vfs.moveItem(draggedId, item.id)) {
                renderFileTree();
                saveState();
            }
        };

        folderDiv.oncontextmenu = (e) => {
            e.preventDefault();
            e.stopPropagation();
            showContextMenu(e, item);
            return false;
        };

        const contentDiv = document.createElement('div');
        contentDiv.className = 'flex items-center gap-2 flex-1';
        contentDiv.onclick = () => {
            item.isOpen = !item.isOpen;
            renderFileTree();
        };
        contentDiv.ondblclick = async (e) => {
            e.stopPropagation();
            const newName = await showModal('Yeniden Adlandır', item.name);
            if (newName && newName.trim()) {
                vfs.renameItem(item.id, newName.trim());
                renderFileTree();
                saveState();
            }
        };

        const toggleIcon = document.createElement('span');
        toggleIcon.className = 'text-xs text-gray-400';
        toggleIcon.textContent = item.isOpen ? '▼' : '▶';

        const icon = document.createElement('i');
        icon.className = `fas ${item.isOpen ? 'fa-folder-open' : 'fa-folder'} text-yellow-500`;

        const name = document.createElement('span');
        name.className = 'truncate text-sm';
        name.textContent = item.name;

        contentDiv.appendChild(toggleIcon);
        contentDiv.appendChild(icon);
        contentDiv.appendChild(name);

        const actionDiv = document.createElement('div');
        actionDiv.className = 'flex gap-1 opacity-0 group-hover:opacity-100 transition';

        const menuBtn = document.createElement('button');
        menuBtn.className = 'text-xs text-gray-500 hover:text-blue-500 p-1 px-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700';
        menuBtn.innerHTML = '<i class="fas fa-ellipsis-v"></i>';
        menuBtn.onclick = (e) => {
            e.stopPropagation();
            showContextMenu(e, item);
        };

        actionDiv.appendChild(menuBtn);
        folderDiv.appendChild(contentDiv);
        folderDiv.appendChild(actionDiv);
        container.appendChild(folderDiv);

        // Açık klasörün çocuklarını render et
        if (item.isOpen && item.children) {
            item.children.forEach(childId => {
                const child = vfs.getItem(childId);
                if (child) {
                    renderTreeNode(child, container, depth + 1);
                }
            });
        }
    } else if (item.type === 'file') {
        const fileDiv = document.createElement('div');
        fileDiv.className = `tree-item p-2 rounded cursor-pointer flex items-center justify-between group ${vfs.activeItemId === item.id ? 'active' : ''}`;
        fileDiv.style.paddingLeft = `${depth * 12 + 8}px`;
        fileDiv.setAttribute('data-id', item.id);
        fileDiv.draggable = true;

        // Drag & Drop Olayları
        fileDiv.ondragstart = (e) => {
            e.dataTransfer.setData('text/plain', item.id);
            fileDiv.classList.add('opacity-50');
        };
        fileDiv.ondragend = () => fileDiv.classList.remove('opacity-50');

        fileDiv.oncontextmenu = (e) => {
            e.preventDefault();
            e.stopPropagation();
            showContextMenu(e, item);
            return false;
        };

        const contentDiv = document.createElement('div');
        contentDiv.className = 'flex items-center gap-2 flex-1';
        contentDiv.onclick = () => {
            vfs.setActiveItem(item.id);
            loadActiveFile();
            renderFileTree();
            // Mobilde dosya seçilince çekmeceyi kapat
            if (typeof isMobileView === 'function' && isMobileView() && typeof setMobileSidebar === 'function') {
                setMobileSidebar(false);
            }
        };
        contentDiv.ondblclick = async (e) => {
            e.stopPropagation();
            const newName = await showModal('Yeniden Adlandır', item.name);
            if (newName && newName.trim()) {
                vfs.renameItem(item.id, newName.trim());
                renderFileTree();
                saveState();
            }
        };

        const icon = document.createElement('i');
        icon.className = 'fas fa-file-alt text-blue-500';

        const name = document.createElement('span');
        name.className = 'truncate text-sm';
        name.textContent = item.name;

        contentDiv.appendChild(icon);
        contentDiv.appendChild(name);

        const actionDiv = document.createElement('div');
        actionDiv.className = 'flex gap-1 opacity-0 group-hover:opacity-100 transition';

        const menuBtn = document.createElement('button');
        menuBtn.className = 'text-xs text-gray-500 hover:text-blue-500 p-1 px-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700';
        menuBtn.innerHTML = '<i class="fas fa-ellipsis-v"></i>';
        menuBtn.onclick = (e) => {
            e.stopPropagation();
            showContextMenu(e, item);
        };

        actionDiv.appendChild(menuBtn);
        fileDiv.appendChild(contentDiv);
        fileDiv.appendChild(actionDiv);
        container.appendChild(fileDiv);
    }
}

function updatePathDisplay() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (activeItem) {
        const path = vfs.getPath(activeItem.id);
        document.getElementById('activePathDisplay').textContent = path;
        document.getElementById('currentFileName').textContent = activeItem.name;
    }
}

function loadActiveFile() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem || activeItem.type !== 'file') return;

    leftTextarea.value = activeItem.content;
    
    // Açık sekme sistemine entegrasyon
    if (typeof openTab === 'function') {
        openTab(activeItem.id, false);
    }

    syncEngine('left');
}

// ============================================
// Context Menu (Sağ Tıkla Menüsü)
// ============================================

let currentContextMenu = null;

function hideContextMenu() {
    if (currentContextMenu) {
        currentContextMenu.remove();
        currentContextMenu = null;
    }
}

function showContextMenu(event, item) {
    hideContextMenu();

    const menu = document.createElement('div');
    menu.className = 'context-menu';
    menu.style.left = event.clientX + 'px';
    menu.style.top = event.clientY + 'px';

    // Yeniden Adlandır
    const renameDiv = document.createElement('div');
    renameDiv.className = 'context-menu-item';
    renameDiv.innerHTML = '<i class="fas fa-edit"></i> Yeniden Adlandır';
    renameDiv.onclick = async () => {
        hideContextMenu();
        const newName = await showModal('Yeniden Adlandır', item.name);
        if (newName && newName.trim()) {
            vfs.renameItem(item.id, newName.trim());
            renderFileTree();
            saveState();
        }
    };
    menu.appendChild(renameDiv);

    // Kes
    const cutDiv = document.createElement('div');
    cutDiv.className = 'context-menu-item';
    cutDiv.innerHTML = '<i class="fas fa-cut"></i> Kes';
    cutDiv.onclick = (e) => {
        e.stopPropagation();
        state.clipboardItem = item.id;
        hideContextMenu();
        // Görsel geri bildirim
        const row = document.querySelector(`[data-id="${item.id}"]`);
        if (row) row.style.opacity = '0.5';
    };
    menu.appendChild(cutDiv);

    // Yapıştır (Sadece klasörlere)
    if (item.type === 'folder') {
        const pasteDiv = document.createElement('div');
        pasteDiv.className = `context-menu-item ${!state.clipboardItem ? 'opacity-30 pointer-events-none' : ''}`;
        pasteDiv.innerHTML = '<i class="fas fa-paste"></i> Buraya Yapıştır';
        pasteDiv.onclick = (e) => {
            e.stopPropagation();
            if (state.clipboardItem) {
                if (vfs.moveItem(state.clipboardItem, item.id)) {
                    state.clipboardItem = null;
                    hideContextMenu();
                    renderFileTree();
                    saveState();
                } else {
                    alert('Geçersiz taşıma işlemi!');
                }
            }
        };
        menu.appendChild(pasteDiv);
    }

    // Sil
    const deleteDiv = document.createElement('div');
    deleteDiv.className = 'context-menu-item text-red-500 border-t border-gray-100 dark:border-gray-700 mt-1';
    deleteDiv.innerHTML = '<i class="fas fa-trash-alt"></i> Sil';
    deleteDiv.onclick = async (e) => {
        e.stopPropagation();
        hideContextMenu();
        const msg = item.type === 'folder'
            ? `"${item.name}" klasörünü ve içeriğini silmek istediğinize emin misiniz?`
            : `"${item.name}" dosyasını silmek istediğinize emin misiniz?`;

        const confirmed = await showModal('Silme Onayı', msg, '', 'confirm');
        if (confirmed !== null) {
            vfs.deleteItem(item.id);
            renderFileTree();
            loadActiveFile();
            saveState();
        }
    };
    menu.appendChild(deleteDiv);

    document.body.appendChild(menu);
    currentContextMenu = menu;

    // Menü dışına tıklandığında kapat
    setTimeout(() => {
        window.addEventListener('click', hideContextMenu, { once: true });
    }, 10);
}

// ============================================
// Dosya/Klasör Yönetimi
// ============================================

async function showFileMenu() {
    const name = await showModal('Yeni Dosya Oluştur', 'notlar.md', 'Dosya adını girin...');
    if (name) {
        const parentId = vfs.activeItemId;
        const parent = vfs.getItem(parentId);
        const targetParentId = parent?.type === 'folder' ? parentId : vfs.rootId;

        const newFileId = vfs.createFile(name, targetParentId);
        vfs.setActiveItem(newFileId);
        renderFileTree();
        loadActiveFile();
        saveState();
    }
}

async function showFolderMenu() {
    const name = await showModal('Yeni Klasör Oluştur', 'yeni_klasör', 'Klasör adını girin...');
    if (name) {
        const parentId = vfs.activeItemId;
        const parent = vfs.getItem(parentId);
        const targetParentId = parent?.type === 'folder' ? parentId : vfs.rootId;

        vfs.createFolder(name, targetParentId);
        renderFileTree();
        saveState();
    }
}

// ============================================
// Export / Import
// ============================================

function exportWorkspace() {
    const data = vfs.export();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aista-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function importWorkspace() {
    document.getElementById('importFileInput').click();
}

document.getElementById('importFileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        if (vfs.import(event.target.result)) {
            renderFileTree();
            loadActiveFile();
            saveState();
            alert('Proje başarıyla yüklendi!');
        } else {
            alert('Proje yükleme başarısız oldu. Dosya formatını kontrol edin.');
        }
    };
    reader.readAsText(file);
});

async function confirmClearWorkspace() {
    const msg = 'Çalışma alanındaki tüm dosya ve klasörler silinecektir. Bu işlem geri alınamaz! Devam etmek istiyor musunuz?';
    const confirmed = await showModal('Çalışma Alanını Sıfırla', msg, '', 'confirm');
    if (confirmed !== null) {
        vfs.clearWorkspace();
        renderFileTree();
        loadActiveFile();
        saveState();
        
        // Tüm arayüzü sıfırladıktan sonra render motorunu tetikle
        if (typeof syncEngine === 'function') {
            syncEngine('left');
        }
    }
}
