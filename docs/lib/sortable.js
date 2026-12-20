// Seret untuk menyusun senarai ke atas dan ke bawah, dengan tetikus atau jari.
// Hanya pemegang yang memulakan seretan, supaya skrol, menaip dan menanda checkbox tidak terganggu.
import { state } from './data.js';

/**
 * list: elemen yang anak-anaknya ialah baris. handle: pemilih pemegang dalam setiap baris.
 * onDrop(from, to) dipanggil selepas baris dilepaskan di kedudukan baru. Baris sudah dialih dalam DOM.
 */
export function makeSortable(list, { handle, onDrop }) {
  list.addEventListener('pointerdown', (event) => {
    const grip = event.target.closest(handle);
    if (!grip || event.button > 0) return;
    const row = [...list.children].find((child) => child.contains(grip));
    if (!row) return;
    event.preventDefault();
    event.stopPropagation();

    const from = [...list.children].indexOf(row);
    // Halang app daripada melukis semula senarai di tengah seretan, dan halang skrol di skrin sentuh.
    state.dragging = true;
    document.body.classList.add('is-dragging');
    row.classList.add('sorting');
    // Tangkapan penunjuk boleh gagal di sesetengah pelayar; seretan tetap jalan kerana kita dengar pada window.
    try { grip.setPointerCapture(event.pointerId); } catch { /* abaikan */ }

    function move(moveEvent) {
      const y = moveEvent.clientY;
      const others = [...list.children].filter((child) => child !== row);
      const before = others.find((child) => {
        const box = child.getBoundingClientRect();
        return y < box.top + box.height / 2;
      }) || null;
      if (before !== row.nextElementSibling) {
        list.insertBefore(row, before);
        if (navigator.vibrate) navigator.vibrate(8);
      }
    }

    function finish() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', finish);
      window.removeEventListener('pointercancel', finish);
      row.classList.remove('sorting');
      document.body.classList.remove('is-dragging');
      state.dragging = false;
      const to = [...list.children].indexOf(row);
      if (to !== from) onDrop(from, to);
    }

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', finish);
    window.addEventListener('pointercancel', finish);
  });
}

/** Pindahkan satu unsur dalam tatasusunan dari satu kedudukan ke kedudukan lain. */
export function moveItem(list, from, to) {
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}
