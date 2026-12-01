// ============================================
// Modern Modal Sistemi
// ============================================

const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalInput = document.getElementById('modalInput');
const modalConfirmBtn = document.getElementById('modalConfirmBtn');
const modalCancelBtn = document.getElementById('modalCancelBtn');
const modalBody = document.getElementById('modalBody');

let modalResolve = null;

function showModal(title, defaultValue = '', placeholder = '...', type = 'input') {
    return new Promise((resolve) => {
        modalTitle.textContent = title;
        modalInput.value = defaultValue;
        modalInput.placeholder = placeholder;

        // Tip ayarı: input, confirm, message veya html
        if (type === 'confirm') {
            modalInput.classList.add('hidden');
            modalBody.innerHTML = `<p class="text-sm text-gray-600 dark:text-gray-400">${defaultValue}</p>`;
        } else if (type === 'message') {
            modalInput.classList.add('hidden');
            modalBody.innerHTML = `<p class="text-sm text-emerald-600 dark:text-emerald-400 font-medium">${defaultValue}</p>`;
            modalCancelBtn.classList.add('hidden');
        } else if (type === 'html') {
            modalInput.classList.add('hidden');
            modalCancelBtn.classList.remove('hidden');
            modalBody.innerHTML = defaultValue;
        } else {
            modalInput.classList.remove('hidden');
            modalCancelBtn.classList.remove('hidden');
            modalBody.innerHTML = '';
            modalBody.appendChild(modalInput);
        }

        modalOverlay.classList.add('active');
        if (type === 'input') {
            modalInput.focus();
            modalInput.select();
        }

        modalResolve = resolve;
    });
}

function closeModal(value = null) {
    modalOverlay.classList.remove('active');
    // Reset state for next use
    setTimeout(() => {
        modalInput.classList.remove('hidden');
        modalCancelBtn.classList.remove('hidden');
        modalBody.innerHTML = '';
        modalBody.appendChild(modalInput);
    }, 200);

    if (modalResolve) {
        modalResolve(value);
        modalResolve = null;
    }
}

modalConfirmBtn.onclick = () => closeModal(modalInput.value);
modalCancelBtn.onclick = () => closeModal(null);
modalInput.onkeydown = (e) => {
    if (e.key === 'Enter') closeModal(modalInput.value);
    if (e.key === 'Escape') closeModal(null);
};
modalOverlay.onclick = (e) => {
    if (e.target === modalOverlay) closeModal(null);
};
