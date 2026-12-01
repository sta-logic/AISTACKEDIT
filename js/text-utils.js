// ============================================
// Metin İşlemleri ve İstatistikler
// ============================================

function cleanWhitespace(mode = 'all') {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem) return;
    let text = activeItem.content;
    let cleanText = text;
    if (mode === 'all' || mode === 'trim') cleanText = cleanText.split('\n').map(line => line.trim()).join('\n');
    if (mode === 'all' || mode === 'internal') cleanText = cleanText.split('\n').map(line => line.replace(/[ \t]+/g, ' ')).join('\n');
    if (mode === 'all' || mode === 'lines') cleanText = cleanText.replace(/\n{3,}/g, '\n\n');
    activeItem.content = cleanText;
    leftTextarea.value = cleanText;
    syncEngine('left');
}

function applyCasing(str, mode, protect = true) {
    let placeholders = [];
    let processed = str;

    if (protect) {
        // 1. Kod Bloklarını Koru (Code Blocks: ``` ... ```)
        processed = processed.replace(/```[\s\S]*?```/g, (match) => {
            const placeholder = `\x01${placeholders.length}\x01`;
            placeholders.push({ placeholder, original: match });
            return placeholder;
        });

        // 2. Satır İçi Kodları Koru (Inline Code: `code`)
        processed = processed.replace(/`[^`\n]+`/g, (match) => {
            const placeholder = `\x01${placeholders.length}\x01`;
            placeholders.push({ placeholder, original: match });
            return placeholder;
        });

        // 3. HTML Etiketlerini Koru (HTML Tags: <...>)
        processed = processed.replace(/<[^>]+>/g, (match) => {
            const placeholder = `\x01${placeholders.length}\x01`;
            placeholders.push({ placeholder, original: match });
            return placeholder;
        });

        // 4. Markdown Link ve Görsel URL'lerini Koru (Link URLs: [label](url))
        processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label, url) => {
            const labelPlaceholder = applyCasing(label, mode, false); // Label'ın kendisini de kılıfına uyduralım
            const urlPlaceholder = `\x01${placeholders.length}\x01`;
            placeholders.push({ placeholder: urlPlaceholder, original: url });
            return `[${labelPlaceholder}](${urlPlaceholder})`;
        });
    }

    // Harf Dönüşümlerini Uygula
    if (mode === 'upper') {
        processed = processed.toLocaleUpperCase('tr-TR');
    } else if (mode === 'lower') {
        processed = processed.toLocaleLowerCase('tr-TR');
    } else if (mode === 'title') {
        processed = processed.toLocaleLowerCase('tr-TR');
        // Kelimelerin ilk harfini büyüt (Türkçe karakter ve sembol korumalı)
        processed = processed.replace(/(?:^|\s+)([^\s]+)/g, (match) => {
            return match.replace(/[a-zğüşıöç]/i, l => l.toLocaleUpperCase('tr-TR'));
        });
    } else if (mode === 'sentence') {
        processed = processed.toLocaleLowerCase('tr-TR');
        // Cümle başlarını bul ve büyüt (Türkçe karakter, satır başı ve Markdown sembolü korumalı)
        processed = processed.replace(/(^|\n|[.!?]\s+)([^a-zğüşıöç.!?]*)([a-zğüşıöç])/gi, (match, p1, p2, p3) => {
            return p1 + p2 + p3.toLocaleUpperCase('tr-TR');
        });
    }

    if (protect) {
        // Yer tutucuları ters sırayla geri yükle
        for (let i = placeholders.length - 1; i >= 0; i--) {
            const item = placeholders[i];
            processed = processed.replace(item.placeholder, item.original);
        }
    }

    return processed;
}

function convertCase(mode) {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem) return;

    let start = 0;
    let end = 0;
    let text = "";
    let isSelection = false;

    const isMarkdown = leftModeSelect.value === 'markdown';
    const isWysiwyg = leftModeSelect.value === 'wysiwyg';
    const isHtml = leftModeSelect.value === 'html';

    let editorElement = null;
    if (isMarkdown || isHtml) {
        editorElement = leftTextarea;
        start = editorElement.selectionStart;
        end = editorElement.selectionEnd;
        isSelection = (start !== end);
    } else if (isWysiwyg) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
            isSelection = true;
        }
    }

    if (isSelection) {
        if (editorElement) {
            // Seçili alanı dönüştür
            text = editorElement.value;
            let selectedText = text.substring(start, end);
            let converted = applyCasing(selectedText, mode, false); // Seçili alanda koruma yapmıyoruz çünkü kullanıcı bilinçli seçti
            editorElement.value = text.substring(0, start) + converted + text.substring(end);
            editorElement.focus();
            editorElement.selectionStart = start;
            editorElement.selectionEnd = start + converted.length;
            activeItem.content = editorElement.value;
            syncEngine('left');
        } else if (isWysiwyg) {
            // WYSIWYG Seçim Dönüşümü
            const sel = window.getSelection();
            if (sel && sel.rangeCount > 0) {
                const range = sel.getRangeAt(0);
                const selectedText = range.toString();
                const converted = applyCasing(selectedText, mode, false);
                range.deleteContents();
                range.insertNode(document.createTextNode(converted));
                activeItem.content = leftWysiwyg.innerHTML;
                syncEngine('left');
            }
        }
    } else {
        // Tüm dökümanı dönüştür (Kod blokları ve etiketleri koruyarak!)
        text = activeItem.content;
        let converted = applyCasing(text, mode, true);
        activeItem.content = converted;
        if (editorElement) {
            editorElement.value = converted;
        }
        syncEngine('left');
    }
}

function normalizeLineBreaks() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem) return;
    let text = activeItem.content;

    // CRLF ve CR satır sonlarını standart LF (\n) formatına normalleştir
    let normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Satır sonlarındaki gereksiz boşlukları temizle
    normalized = normalized.split('\n').map(line => line.trimEnd()).join('\n');

    activeItem.content = normalized;
    if (leftModeSelect.value !== 'wysiwyg') {
        leftTextarea.value = normalized;
    }
    syncEngine('left');
}

function calculateMetrics() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    const text = activeItem?.content || "";
    const lines = text.trim() === "" ? 0 : text.split('\n').length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    const bytes = new Blob([text]).size;
    
    const metricsSpan = document.getElementById('leftMetrics');
    const bytesSpan = document.getElementById('leftBytes');
    const statusBar = document.getElementById('leftStatusBar');
    
    if (metricsSpan && bytesSpan) {
        metricsSpan.innerHTML = `Satır: <b>${lines}</b> | Kelime: <b>${words}</b>`;
        bytesSpan.innerHTML = `${bytes} Bytes`;
    } else if (statusBar) {
        statusBar.innerHTML = `<span>Satır: <b>${lines}</b> | Kelime: <b>${words}</b></span> <span class="font-mono text-[10px] opacity-60">${bytes} Bytes</span>`;
    }
}
