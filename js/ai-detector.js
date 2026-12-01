// ============================================
// AI Filigran Tarama ve Temizleme Motoru
// ============================================

const AI_PATTERNS = [
    {
        name: 'Co-Authored-By',
        regex: /^Co-Authored-By:.*$/gim,
        example: 'Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>'
    },
    {
        name: 'Signed-Off-By',
        regex: /^Signed-off-by:.*$/gim,
        example: 'Signed-off-by: AI Assistant <ai@example.com>'
    },
    {
        name: 'Generated with',
        regex: /Generated with.*$/gim,
        example: 'Generated with Claude Code'
    },
    {
        name: 'Emoji Generated',
        regex: /🤖\s*Generated with.*$/gim,
        example: '🤖 Generated with Claude'
    },
    {
        name: 'Function Calls',
        regex: /<function_calls>[\s\S]*?<\/function_calls>/gi,
        example: '<function_calls><invoke>...</invoke></function_calls>'
    },
    {
        name: 'Tool Result',
        regex: /<tool_result>[\s\S]*?<\/tool_result>/gi,
        example: '<tool_result>output content</tool_result>'
    },
    {
        name: 'System Reminder',
        regex: /<system-reminder>[\s\S]*?<\/system-reminder>/gi,
        example: '<system-reminder>context information</system-reminder>'
    },
    {
        name: 'Invoke Tags',
        regex: /<invoke[\s\S]*?<\/invoke>/gi,
        example: '<invoke name="function">parameters</invoke>'
    },
    {
        name: 'Thinking Tags',
        regex: /(?:<\|begin_of_thinking\|>[\s\S]*?<\|end_of_thinking\|>|<thinking>[\s\S]*?<\/thinking>)/gi,
        example: '<|begin_of_thinking|>...reasoning...</|end_of_thinking|>'
    },
    {
        name: 'Assistant Prefix',
        regex: /^\s*Assistant:.*$/gim,
        example: 'Assistant: Here is the solution...'
    },
    {
        name: 'AI Prefix',
        regex: /^\s*AI:.*$/gim,
        example: 'AI: The answer is...'
    },
    {
        name: 'OpenAI Imports',
        regex: /import\s+openai/gi,
        example: 'import openai'
    },
    {
        name: 'Anthropic Imports',
        regex: /from\s+anthropic/gi,
        example: 'from anthropic import Anthropic'
    },
    {
        name: 'Ollama Commands',
        regex: /ollama\s+run/gi,
        example: 'ollama run mistral'
    },
    {
        name: 'Model Names',
        regex: /(?:gemini-pro|claude-haiku|gpt-4|gpt-3\.5|claude-opus|claude-sonnet|claude-instant|deepseek-reasoner|deepseek-chat|llama-3)/gi,
        example: 'gpt-4 or claude-haiku'
    },
    {
        name: 'Unicode Invisible Chars',
        regex: /[\uFEFF\u200B\u200C\u200D\u2724]/g,
        example: '[Zero-width space or BOM character]'
    },
    {
        name: 'Special Dashes',
        regex: /[—–――]/g,
        example: '— or – or ―'
    },
    {
        name: 'HTML AI Comment',
        regex: /<!--\s*ai-generated\s*-->/gi,
        example: '<!-- ai-generated -->'
    },
    {
        name: 'Markdown Code Fence',
        regex: /:::(assistant|thinking|system)/gi,
        example: ':::assistant'
    },
    {
        name: 'JSON AI Metadata',
        regex: /"(?:generator|model|ai_version|prompt|completion)":/gi,
        example: '"generator": "Claude"'
    },
    {
        name: 'AI Newline Markers',
        regex: /(?<!:)\/\/n/g,
        example: '//n'
    },
    {
        name: 'YAML AI Metadata',
        regex: /^\s*(ai_generated|model|generator|prompt|completion):.*$/gim,
        example: 'ai_generated: true'
    },
    {
        name: 'Markdown AI Blockquote',
        regex: /^>\s*(AI|Assistant):.*$/gim,
        example: '> AI: generated text'
    },
    {
        name: 'Extra Long Dashes',
        regex: /[—–――]{3,}/g,
        example: '———'
    },
    {
        name: 'AI Section Headers',
        regex: /^#{1,6}[ \t]+(?:AI|Assistant)(?![\p{L}\p{N}_]).*$/gimu,
        example: '### AI Output'
    }
];

function scanForAIWatermarks() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    const currentContent = activeItem?.content || "";
    const guardBtn = document.getElementById('aiGuardBtn');
    const countNode = document.getElementById('aiGuardCount');
    if (!guardBtn || !countNode) return;

    let totalMatches = 0;
    let foundPatterns = [];

    AI_PATTERNS.forEach(pattern => {
        const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
        let count = 0;
        const lines = [];
        for (const m of currentContent.matchAll(regex)) {
            count++;
            if (lines.length < 5) {
                const ln = lineOfIndex(currentContent, m.index);
                if (!lines.includes(ln)) lines.push(ln);
            }
        }
        if (count > 0) {
            totalMatches += count;
            foundPatterns.push(`${pattern.name} (${count}) - satır ${lines.join(', ')}`);
        }
    });

    if (totalMatches > 0) {
        // Kırmızı, yanıp sönen ikaz üçgeni + iz sayısı
        guardBtn.classList.add('alert');
        guardBtn.classList.remove('clean');
        countNode.textContent = totalMatches;
        countNode.classList.remove('hidden');
        guardBtn.title = `${totalMatches} AI izi bulundu - izlere gitmek için tıklayın (silmek için: Temizle > AI İzlerini Temizle veya Ctrl+Enter).\n\nBulunan İzler:\n` + foundPatterns.join("\n");
    } else {
        // Yeşil, sabit ikon = metin temiz
        guardBtn.classList.add('clean');
        guardBtn.classList.remove('alert');
        countNode.textContent = '';
        countNode.classList.add('hidden');
        guardBtn.title = "Metin Temiz — AI Gözcü aktif";
    }
}

/**
 * Karakter indeksinin satır numarasını döndürür (1 tabanlı)
 */
function lineOfIndex(text, index) {
    let line = 1;
    for (let i = 0; i < index; i++) {
        if (text.charCodeAt(i) === 10) line++;
    }
    return line;
}

/**
 * Metindeki tüm AI izlerinin konumlarını (çakışmasız, sıralı) döndürür
 */
function collectAITraces(text) {
    const all = [];
    AI_PATTERNS.forEach(pattern => {
        const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
        for (const m of text.matchAll(regex)) {
            if (m[0].length > 0) {
                all.push({ start: m.index, end: m.index + m[0].length, name: pattern.name });
            }
        }
    });
    all.sort((a, b) => a.start - b.start || b.end - a.end);

    const traces = [];
    let lastEnd = -1;
    all.forEach(t => {
        if (t.start >= lastEnd) {
            traces.push(t);
            lastEnd = t.end;
        }
    });
    return traces;
}

/**
 * Textarea içinde verilen aralığı seçer ve görünür alana kaydırır
 */
function selectRangeInTextarea(ta, start, end) {
    ta.focus({ preventScroll: true });
    ta.setSelectionRange(start, end);

    // Seçili konumun dikey yerini, aynı biçimli gizli bir kopya ile ölç
    const cs = getComputedStyle(ta);
    const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    const mirror = document.createElement('div');
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing',
        'whiteSpace', 'wordBreak', 'overflowWrap', 'tabSize', 'paddingTop', 'paddingLeft',
        'paddingRight', 'paddingBottom'].forEach(p => { mirror.style[p] = cs[p]; });
    mirror.style.boxSizing = 'content-box';
    mirror.style.position = 'absolute';
    mirror.style.visibility = 'hidden';
    mirror.style.left = '-9999px';
    mirror.style.top = '0';
    mirror.style.width = (ta.clientWidth - padX) + 'px';
    mirror.textContent = ta.value.substring(0, start);
    const marker = document.createElement('span');
    marker.textContent = '​';
    mirror.appendChild(marker);
    document.body.appendChild(mirror);
    const top = marker.offsetTop;
    document.body.removeChild(mirror);

    ta.scrollTop = Math.max(0, top - ta.clientHeight / 3);
}

/**
 * AI Gözcü ikonuna tıklama: temizse bilgi verir, iz varsa sıradaki ize gider (sol panelde seçer)
 */
async function handleAIGuardClick() {
    const guardBtn = document.getElementById('aiGuardBtn');
    if (guardBtn && guardBtn.classList.contains('clean')) {
        await showModal('AI Gözcü', 'Metin temiz - herhangi bir AI izi bulunamadı.', '', 'message');
        return;
    }

    if (leftModeSelect.value !== 'markdown') {
        await showModal('AI Gözcü', 'İzlere gitmek için sol paneli "Markdown Kaynak" moduna alın.', '', 'message');
        return;
    }

    const traces = collectAITraces(leftTextarea.value);
    if (traces.length === 0) return;

    // Seçimin/imlecin sonundan sonraki ilk iz; yoksa başa dön
    const from = leftTextarea.selectionEnd || 0;
    const target = traces.find(t => t.start >= from) || traces[0];
    selectRangeInTextarea(leftTextarea, target.start, target.end);
}


async function cleanAIWatermarks() {
    const activeItem = vfs.getItem(vfs.activeItemId);
    if (!activeItem) return;

    const confirmed = await showModal('AI İzlerini Temizle', 'Metin içindeki tüm gizli AI filigranları, kod şablonu artıkları, model isimleri, sistem hatırlatıcıları ve takip karakterleri kalıcı olarak silinecektir. Devam etmek istiyor musunuz?', '', 'confirm');

    if (confirmed !== null) {
        let cleaned = activeItem.content;
        AI_PATTERNS.forEach(pattern => {
            const regex = new RegExp(pattern.regex.source, pattern.regex.flags);
            cleaned = cleaned.replace(regex, '');
        });

        // Normalize multiple spaces and extra newlines to max 2 newlines
        cleaned = cleaned.replace(/\n\n\n+/g, '\n\n');

        activeItem.content = cleaned;
        leftTextarea.value = cleaned;
        syncEngine('left');
        await showModal('İşlem Tamamlandı', 'Tüm gizli AI takip işaretleri ve filigran karakterleri metinden başarıyla kazındı!', '', 'message');
    }
}
