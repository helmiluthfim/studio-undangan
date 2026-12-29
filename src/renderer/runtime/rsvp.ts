export function buildRsvpJs(mode: 'preview' | 'export'): string {
  const isPreview = mode === 'preview' ? 'true' : 'false';
  return `
async function sendRsvp(endpoint, data) {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(data),
  });
  const out = await res.json();
  if (!out.ok) throw new Error(out.error || 'Gagal mengirim');
}

(function initRsvp() {
  var PAGE_SIZE = 10;
  var IS_PREVIEW = ${isPreview};
  var STATUS_MAP = {
    hadir: 'Hadir',
    tidak: 'Berhalangan',
    ragu: 'Belum pasti',
  };

  function getGuestParam() {
    try {
      return (new URLSearchParams(window.location.search).get('to') || '').trim().slice(0, 80);
    } catch (e) {
      return '';
    }
  }

  function formatWishDate(raw) {
    if (!raw) return '';
    var d = new Date(raw);
    if (isNaN(d.getTime())) return '';
    try {
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    } catch (e) {
      return '';
    }
  }

  function statusLabel(raw) {
    var key = String(raw || '').trim().toLowerCase();
    return STATUS_MAP[key] || String(raw || '').trim() || 'Tamu';
  }

  document.querySelectorAll('[data-rsvp-section]').forEach(function (root) {
    var form = root.querySelector('[data-rsvp-form]');
    var endpoint = (root.getAttribute('data-endpoint') || '').trim();
    var maxGuests = parseInt(root.getAttribute('data-max-guests') || '2', 10) || 2;
    maxGuests = Math.max(1, Math.min(10, maxGuests));

    var listEl = root.querySelector('[data-rsvp-list]');
    var emptyEl = root.querySelector('[data-rsvp-empty]');
    var paginationEl = root.querySelector('[data-rsvp-pagination]');
    var prevBtn = root.querySelector('[data-rsvp-prev]');
    var nextBtn = root.querySelector('[data-rsvp-next]');
    var pageInfoEl = root.querySelector('[data-rsvp-page-info]');
    var wishesLoadingEl = root.querySelector('[data-rsvp-wishes-loading]');

    var wishes = [];
    var currentPage = 1;

    var initScript = root.querySelector('[data-rsvp-initial-wishes]');
    if (initScript && initScript.textContent) {
      try {
        var parsed = JSON.parse(initScript.textContent);
        if (Array.isArray(parsed)) {
          wishes = parsed.slice();
        }
      } catch (e) {
        wishes = [];
      }
    }

    function renderWishes() {
      if (!listEl) return;
      listEl.textContent = '';

      if (!wishes.length) {
        if (emptyEl) emptyEl.hidden = false;
        if (paginationEl) paginationEl.hidden = true;
        return;
      }

      if (emptyEl) emptyEl.hidden = true;
      var totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;

      var start = (currentPage - 1) * PAGE_SIZE;
      var slice = wishes.slice(start, start + PAGE_SIZE);

      slice.forEach(function (item) {
        var article = document.createElement('article');
        article.className = 'inv-rsvp__wish';

        var head = document.createElement('div');
        head.className = 'inv-rsvp__wish-head';

        var nameEl = document.createElement('p');
        nameEl.className = 'inv-rsvp__wish-name';
        nameEl.textContent = String(item.nama || item.name || 'Tamu');

        var badge = document.createElement('span');
        badge.className = 'inv-rsvp__wish-status';
        badge.textContent = statusLabel(item.hadir || item.status);

        head.appendChild(nameEl);
        head.appendChild(badge);
        article.appendChild(head);

        var msgText = String(item.ucapan || item.message || '').trim();
        if (msgText) {
          var msgEl = document.createElement('p');
          msgEl.className = 'inv-rsvp__wish-msg';
          msgEl.textContent = msgText;
          article.appendChild(msgEl);
        }

        var dateText = formatWishDate(item.waktu || item.time || '');
        if (dateText) {
          var timeEl = document.createElement('p');
          timeEl.className = 'inv-rsvp__wish-time';
          timeEl.textContent = dateText;
          article.appendChild(timeEl);
        }

        listEl.appendChild(article);
      });

      if (paginationEl) {
        paginationEl.hidden = totalPages <= 1;
        if (pageInfoEl) {
          pageInfoEl.textContent = 'Halaman ' + currentPage + ' dari ' + totalPages;
        }
        if (prevBtn) prevBtn.disabled = currentPage <= 1;
        if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        if (currentPage > 1) {
          currentPage -= 1;
          renderWishes();
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var totalPages = Math.max(1, Math.ceil(wishes.length / PAGE_SIZE));
        if (currentPage < totalPages) {
          currentPage += 1;
          renderWishes();
        }
      });
    }

    renderWishes();

    if (!IS_PREVIEW && endpoint && /^https?:\\/\\//i.test(endpoint)) {
      if (wishesLoadingEl) wishesLoadingEl.hidden = false;
      fetch(endpoint, { method: 'GET' })
        .then(function (res) {
          return res.json();
        })
        .then(function (out) {
          if (out && out.ok && Array.isArray(out.ucapan)) {
            wishes = out.ucapan.map(function (r) {
              return {
                waktu: r.waktu || '',
                nama: r.nama || '',
                hadir: r.hadir || 'ragu',
                ucapan: r.ucapan || '',
              };
            });
            currentPage = 1;
            renderWishes();
          }
        })
        .catch(function () {
          /* Tetap tampilkan ucapan awal jika jaringan bermasalah */
        })
        .finally(function () {
          if (wishesLoadingEl) wishesLoadingEl.hidden = true;
        });
    }

    if (!form) return;

    var nameInput = form.querySelector('input[name="nama"]');
    var statusInput = form.querySelector('select[name="hadir"]');
    var countInput = form.querySelector('select[name="jumlah"], input[name="jumlah"]');
    var msgInput = form.querySelector('textarea[name="ucapan"]');
    var hpInput = form.querySelector('input[name="website"]');
    var submitBtn = form.querySelector('button[type="submit"]');
    var statusBox = form.querySelector('[data-rsvp-status]');
    var retryBtn = form.querySelector('[data-rsvp-retry]');

    var guestName = getGuestParam();
    if (nameInput && !nameInput.value && guestName) {
      nameInput.value = guestName;
    }

    var origBtnLabel = submitBtn ? (submitBtn.textContent || 'Kirim') : 'Kirim';
    var state = 'idle';

    function setFormState(nextState, message) {
      state = nextState;
      form.setAttribute('data-rsvp-state', nextState);
      if (submitBtn) {
        submitBtn.disabled = nextState === 'sending';
        submitBtn.textContent = nextState === 'sending' ? 'Mengirim...' : origBtnLabel;
      }
      if (statusBox) {
        if (message) {
          statusBox.textContent = message;
          statusBox.setAttribute('data-state', nextState);
          statusBox.hidden = false;
        } else {
          statusBox.hidden = true;
        }
      }
      if (retryBtn) {
        retryBtn.hidden = nextState !== 'error';
      }
    }

    function triggerConfetti() {
      var mainEl = document.querySelector('main');
      var interactionsOn = !mainEl || mainEl.getAttribute('data-interactions') !== 'false';
      if (interactionsOn && typeof window.__invBurstConfetti === 'function') {
        var rect = form.getBoundingClientRect();
        window.__invBurstConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      }
    }

    function handleSubmit() {
      if (state === 'sending') return;

      var nama = nameInput ? nameInput.value.trim().slice(0, 80) : '';
      var rawHadir = statusInput ? statusInput.value : 'hadir';
      var hadir = rawHadir === 'hadir' || rawHadir === 'tidak' || rawHadir === 'ragu' ? rawHadir : 'ragu';
      var rawJumlah = countInput ? parseInt(countInput.value, 10) : 1;
      var jumlah = Math.min(Math.max(isNaN(rawJumlah) ? 1 : rawJumlah, 1), maxGuests);
      var ucapan = msgInput ? msgInput.value.trim().slice(0, 500) : '';
      var website = hpInput ? hpInput.value.trim() : '';

      if (!nama) {
        setFormState('error', 'Mohon isi nama lengkap terlebih dahulu.');
        if (nameInput) nameInput.focus();
        return;
      }

      if (website) {
        setFormState('success', 'Terima kasih, konfirmasi kehadiran Anda telah diterima.');
        return;
      }

      var payload = {
        nama: nama,
        hadir: hadir,
        jumlah: jumlah,
        ucapan: ucapan,
        website: website,
      };

      setFormState('sending', 'Mengirim konfirmasi kehadiran...');

      if (IS_PREVIEW) {
        var previewTimer = window.setTimeout(function () {
          setFormState(
            'success',
            'Mode pratinjau — pengiriman hanya simulasi dan tidak tersimpan ke Google Sheets.',
          );
          if (ucapan) {
            wishes.unshift({
              waktu: new Date().toISOString(),
              nama: nama,
              hadir: hadir,
              ucapan: ucapan,
            });
            currentPage = 1;
            renderWishes();
          }
          if (msgInput) msgInput.value = '';
          triggerConfetti();
        }, 400);
        window.addEventListener('pagehide', function () {
          window.clearTimeout(previewTimer);
        }, { once: true });
        return;
      }

      if (!endpoint || !/^https?:\\/\\//i.test(endpoint)) {
        setFormState(
          'error',
          'Alamat Google Apps Script (/exec) belum diatur. Silakan hubungi penyelenggara acara.',
        );
        return;
      }

      sendRsvp(endpoint, payload)
        .then(function () {
          setFormState('success', 'Terima kasih! Konfirmasi kehadiran Anda telah tersimpan.');
          if (ucapan) {
            wishes.unshift({
              waktu: new Date().toISOString(),
              nama: nama,
              hadir: hadir,
              ucapan: ucapan,
            });
            currentPage = 1;
            renderWishes();
          }
          if (msgInput) msgInput.value = '';
          triggerConfetti();
        })
        .catch(function (err) {
          var msg = err && err.message ? String(err.message) : 'Gagal mengirim. Silakan coba lagi.';
          setFormState('error', msg + ' Isian Anda tetap tersimpan.');
        });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      handleSubmit();
    });

    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        handleSubmit();
      });
    }
  });
})();
`.trim();
}
