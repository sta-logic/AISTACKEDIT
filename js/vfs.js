// ============================================
// VFS (Virtual File System) - Yeni Mimarisi
// ============================================

class VirtualFileSystem {
    constructor() {
        this.items = new Map(); // id -> { id, name, type, parentId, content?, children? }
        this.rootId = 'root';
        this.activeItemId = null;
        this.init();
    }

    init() {
        // Root klasörü oluştur
        this.items.set(this.rootId, {
            id: this.rootId,
            name: 'Root',
            type: 'folder',
            parentId: null,
            children: [],
            isOpen: true
        });

        // Hoş Geldiniz dosyasını oluştur
        const welcomeId = 'file_welcome';
        this.items.set(welcomeId, {
            id: welcomeId,
            name: 'welcome.md',
            type: 'file',
            parentId: this.rootId,
            content: '# AISTACKEDIT v3.0 çalışma alanına hoş geldiniz!\n\nBu editör, profesyonel yazım ve içerik yönetimi için optimize edilmiştir.\n\n---\n\n## ⚡ Hızlı Kısayollar\n\n- **Bul / Değiştir:** `Ctrl + F` (Bul) | `Ctrl + H` (Değiştir)\n- **AI İzlerini Temizle:** `Ctrl + Enter` (Gizli filigranları kazır)\n- **Formatlama:** `Ctrl + B` (Kalın), `Ctrl + I` (İtalik), `Alt + T` (Tablo)\n- **Tüm Kısayollar:** Sağ üstteki ⌨️ klavye ikonuna tıklayarak tüm listeyi görebilirsiniz.\n\n---\n\n## 🛠️ Önemli Özellikler\n\n- **Senkron Kaydırma:** Header\'daki 🔗 ikonuna tıklayarak panelleri kilitleyebilirsiniz.\n- **İçindekiler (ToC):** Sağ üstteki ☰ ToC butonu ile içerik hiyerarşisini takip edebilirsiniz.\n- **Font Yönetimi:** `a↓` | `A↑` butonları ile çalışma alanını gözünüze göre ayarlayın.\n- **Harf Dönüşümü:** "A Harf" menüsü ile metni saniyeler içinde BÜYÜK/küçük harf düzenine sokun.\n- **Temizlik:** "Temizle" menüsü ile gereksiz boşlukları ve satırları tek tıkla silin.\n\n---\n\n> 💡 **İpucu:** Bu rehber metni tamamen silip kendi içeriğinizi oluşturmaya başlayabilirsiniz. İyi çalışmalar!'
        });

        this.items.get(this.rootId).children.push(welcomeId);
        this.activeItemId = welcomeId;
    }

    createFile(name, parentId = this.rootId) {
        const id = `file_${Date.now()}`;
        const file = {
            id,
            name: name || 'untitled.md',
            type: 'file',
            parentId,
            content: `# ${name}\n\nBuraya yazmaya başlayın...`
        };
        this.items.set(id, file);

        const parent = this.items.get(parentId);
        if (parent && parent.type === 'folder') {
            parent.children.push(id);
        }

        return id;
    }

    createFolder(name, parentId = this.rootId) {
        const id = `folder_${Date.now()}`;
        const folder = {
            id,
            name: name || 'untitled_folder',
            type: 'folder',
            parentId,
            children: [],
            isOpen: true
        };
        this.items.set(id, folder);

        const parent = this.items.get(parentId);
        if (parent && parent.type === 'folder') {
            parent.children.push(id);
        }

        return id;
    }

    deleteItem(id) {
        if (id === this.rootId) return false;

        const item = this.items.get(id);
        if (!item) return false;

        // Eğer klasörse, tüm çocuklarını sil
        if (item.type === 'folder') {
            const deleteRecursive = (folderId) => {
                const folder = this.items.get(folderId);
                if (folder && folder.children) {
                    folder.children.forEach(childId => {
                        const child = this.items.get(childId);
                        if (child && child.type === 'folder') {
                            deleteRecursive(childId);
                        }
                        this.items.delete(childId);
                    });
                }
            };
            deleteRecursive(id);
        }

        // Ebeveynden çıkar
        const parent = this.items.get(item.parentId);
        if (parent && parent.children) {
            parent.children = parent.children.filter(cId => cId !== id);
        }

        // Sil
        this.items.delete(id);

        // Eğer silinen aktif öğeyse, başka bir dosyaya geç
        if (this.activeItemId === id) {
            const firstFile = Array.from(this.items.values()).find(i => i.type === 'file');
            this.activeItemId = firstFile ? firstFile.id : null;
        }

        return true;
    }

    renameItem(id, newName) {
        const item = this.items.get(id);
        if (!item) return false;

        // Aynı klasördeki diğer öğeleri kontrol et
        const parent = this.items.get(item.parentId);
        if (!parent) return false;

        let finalName = newName;
        let counter = 1;

        // Aynı isimde dosya varsa sayı ekle
        while (parent.children.some(childId => {
            const child = this.items.get(childId);
            return child && child.id !== id && child.name === finalName;
        })) {
            // Uzantıyı ayır
            const lastDot = newName.lastIndexOf('.');
            if (lastDot > 0) {
                const name = newName.substring(0, lastDot);
                const ext = newName.substring(lastDot);
                finalName = `${name}_${counter}${ext}`;
            } else {
                finalName = `${newName}_${counter}`;
            }
            counter++;
        }

        item.name = finalName;
        return true;
    }

    moveItem(id, newParentId) {
        const item = this.items.get(id);
        const newParent = this.items.get(newParentId);

        if (!item || !newParent || newParent.type !== 'folder') return false;
        if (id === newParentId) return false;

        // Döngüsel taşımayı engelle (klasörü kendi içine taşımak gibi)
        let current = newParent;
        while (current.parentId) {
            if (current.parentId === id) return false;
            current = this.items.get(current.parentId);
        }

        // Eski ebeveynden çıkar
        const oldParent = this.items.get(item.parentId);
        if (oldParent) {
            oldParent.children = oldParent.children.filter(cId => cId !== id);
        }

        // Yeni ebeveyne ekle
        item.parentId = newParentId;
        newParent.children.push(id);
        newParent.isOpen = true;

        // İsim çakışması varsa düzelt
        this.renameItem(id, item.name);

        return true;
    }

    getItem(id) {
        return this.items.get(id);
    }

    setActiveItem(id) {
        if (this.items.has(id)) {
            this.activeItemId = id;
            return true;
        }
        return false;
    }

    getPath(id) {
        const item = this.items.get(id);
        if (!item) return '/';

        let path = item.name;
        let current = item;

        while (current.parentId && current.parentId !== this.rootId) {
            current = this.items.get(current.parentId);
            if (current) path = current.name + '/' + path;
        }

        return '/' + path;
    }

    export() {
        const data = {
            version: '2.0',
            timestamp: new Date().toISOString(),
            items: Array.from(this.items.entries()).map(([id, item]) => ({ id, ...item }))
        };
        return JSON.stringify(data, null, 2);
    }

    import(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            this.items.clear();

            data.items.forEach(item => {
                this.items.set(item.id, {
                    id: item.id,
                    name: item.name,
                    type: item.type,
                    parentId: item.parentId,
                    content: item.content,
                    children: item.children,
                    isOpen: item.isOpen !== undefined ? item.isOpen : true
                });
            });

            this.activeItemId = data.items.find(i => i.type === 'file')?.id || null;
            return true;
        } catch (e) {
            console.error('Import hatası:', e);
            return false;
        }
    }

    clearWorkspace() {
        this.items.clear();
        this.init();
    }
}
