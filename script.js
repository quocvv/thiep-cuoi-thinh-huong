(function () {
  "use strict";

  const cfg = window.WEDDING_CONFIG;
  if (!cfg) return;

  const STORAGE_WISHES = "wedding_wishes_v2";
  const STORAGE_RSVP = "wedding_rsvp_v2";
  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  /* ========================================================================
     1. Hydrate Content from config.js
     ======================================================================== */
  function hydrateContent() {
    document.title = cfg.pageTitle;

    const setImg = (id, src) => {
      const el = $(id);
      if (el && src) {
        el.src = src;
        el.onerror = () => el.classList.add("hidden");
      }
    };

    // Cover & Hero full-bleed visuals
    const ballroomBg = cfg.media.coverBallroom || cfg.gallery[0];
    if ($("cover-bg-photo") && ballroomBg) {
      $("cover-bg-photo").style.backgroundImage = `url("${ballroomBg}")`;
    }
    setImg("cover-couple-3d", cfg.media.coupleMusicBox);

    const heroPhoto = cfg.media.heroBgPhoto || cfg.gallery[0];
    if ($("hero-bg-ambient") && heroPhoto) {
      $("hero-bg-ambient").style.backgroundImage = `url("${heroPhoto}")`;
    }
    setImg("hero-bg-main", heroPhoto);
    // Pre-decode Hero image sẵn trong GPU trước khi kéo rèm mở thiệp
    if (heroPhoto) {
      const preloadHero = new Image();
      preloadHero.src = heroPhoto;
      if (preloadHero.decode) preloadHero.decode().catch(() => {});
    }
    setImg("hero-dragon", cfg.media.dragonImg);
    setImg("hero-phoenix", cfg.media.phoenixImg);

    $("cover-groom").textContent = cfg.couple.groomShort;
    $("cover-bride").textContent = cfg.couple.brideShort;
    $("cover-date").textContent = `${cfg.ceremony.day} · ${String(cfg.ceremony.calendarMonth).padStart(2, "0")} · ${cfg.ceremony.year}`;

    $("hero-groom").textContent = cfg.couple.groomShort;
    $("hero-bride").textContent = cfg.couple.brideShort;
    $("hero-poem").innerHTML = cfg.invitationPoem
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");
    $("hero-intro").innerHTML = cfg.invitationBody
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");

    // Families
    $("groom-parents-title").textContent = cfg.families.groom.parentsTitle;
    $("groom-father").textContent = cfg.families.groom.father;
    $("groom-mother").textContent = cfg.families.groom.mother;
    $("groom-address").textContent = cfg.families.groom.address;

    $("bride-parents-title").textContent = cfg.families.bride.parentsTitle;
    $("bride-father").textContent = cfg.families.bride.father;
    $("bride-mother").textContent = cfg.families.bride.mother;
    $("bride-address").textContent = cfg.families.bride.address;

    $("formal-groom").textContent = cfg.couple.groomFull;
    $("formal-groom-role").textContent = cfg.couple.groomRole;
    $("formal-bride").textContent = cfg.couple.brideFull;
    $("formal-bride-role").textContent = cfg.couple.brideRole;

    // Story & Profiles
    setImg("story-photo", cfg.story.photo);
    $("story-year").textContent = cfg.story.sinceYear;
    $("story-quote").textContent = cfg.story.quote;

    $("profile-groom-name").textContent = cfg.couple.groomFull;
    $("profile-groom-bio").textContent = cfg.couple.groomBio;
    $("profile-bride-name").textContent = cfg.couple.brideFull;
    $("profile-bride-bio").textContent = cfg.couple.brideBio;

    // Ceremony Date
    $("ceremony-title").textContent = cfg.ceremony.title;
    $("ceremony-time").textContent = cfg.ceremony.time;
    $("ceremony-dow").textContent = cfg.ceremony.dayOfWeek;
    $("ceremony-day").textContent = cfg.ceremony.day;
    $("ceremony-month").textContent = cfg.ceremony.month;
    $("ceremony-year").textContent = cfg.ceremony.year;
    $("ceremony-lunar").textContent = cfg.ceremony.lunarDate;

    // Calendar, Timeline, Dress Code, Gallery, Locations, Bank, Contact, Ending
    renderCalendar();
    renderTimeline();
    renderDressCode();
    renderGallery();
    renderLocations();
    renderBank("groom");
    renderContactModal();

    if ($("ending-bg-ambient") && cfg.ending.photo) {
      $("ending-bg-ambient").style.backgroundImage = `url("${cfg.ending.photo}")`;
    }
    setImg("ending-photo", cfg.ending.photo);
    $("ending-lines").innerHTML = cfg.ending.lines
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");
    $("ending-signoff").textContent = cfg.ending.signOff;
    $("ending-signature").textContent = cfg.ending.signature;

    // Music
    const audio = $("bg-music");
    if (audio && cfg.media.musicUrl) {
      audio.src = cfg.media.musicUrl;
    }
  }

  /* ========================================================================
     2. Calendar & Countdown
     ======================================================================== */
  function renderCalendar() {
    const year = cfg.ceremony.calendarYear;
    const month = cfg.ceremony.calendarMonth;
    const highlight = cfg.ceremony.calendarHighlightDay;
    $("calendar-subtitle").textContent = cfg.ceremony.calendarSubtitle;

    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push(`<span class="cal-day"></span>`);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const wd = (firstWeekday + d - 1) % 7;
      const cls = ["cal-day"];
      if (wd === 0) cls.push("is-sunday");
      if (d === highlight) cls.push("is-dday");
      cells.push(`<span class="${cls.join(" ")}">${d}</span>`);
    }
    $("calendar-days").innerHTML = cells.join("");
  }

  function startCountdown() {
    const targetMs = new Date(cfg.ceremony.targetDateISO).getTime();

    function tick() {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        $("cd-days").textContent = "00";
        $("cd-hours").textContent = "00";
        $("cd-mins").textContent = "00";
        $("cd-secs").textContent = "00";
        $("countdown-caption").textContent =
          "Hôm nay là ngày trọng đại của Thịnh và Hương!";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      $("cd-days").textContent = String(days).padStart(2, "0");
      $("cd-hours").textContent = String(hours).padStart(2, "0");
      $("cd-mins").textContent = String(mins).padStart(2, "0");
      $("cd-secs").textContent = String(secs).padStart(2, "0");
      $("countdown-caption").textContent = `Còn ${days} ngày nữa là đến ngày chung đôi của Thịnh và Hương.`;
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ========================================================================
     3. Timeline & Dress Code
     ======================================================================== */
  const TIMELINE_ICONS = {
    welcome: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s-7-4.35-9.33-8.5C.8 9.2 2.4 5 6.2 5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.8 0 5.4 4.2 3.53 7.5C19 16.65 12 21 12 21z"/></svg>`,
    rings: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M12 6l1.5 2h-3L12 6z"/></svg>`,
    camera: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`,
    toast: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M8 22h8M12 15v7M6 3h12l-1.5 7.5a4.5 4.5 0 0 1-9 0L6 3z"/></svg>`,
  };

  function renderTimeline() {
    $("timeline-list").innerHTML = cfg.timeline
      .map(
        (item) => `
        <li class="timeline-step">
          <div class="timeline-icon-circle" aria-hidden="true">
            ${TIMELINE_ICONS[item.icon] || TIMELINE_ICONS.welcome}
          </div>
          <span class="timeline-time">${escapeHtml(item.time)}</span>
          <span class="timeline-title">${escapeHtml(item.title)}</span>
        </li>
      `
      )
      .join("");
  }

  function renderDressCode() {
    $("dresscode-desc").textContent = cfg.dressCode.description;
    $("dresscode-swatches").innerHTML = cfg.dressCode.colors
      .map(
        (c) => `
        <div class="swatch-item">
          <span class="swatch-circle" style="background:${c.hex}"></span>
          <span class="swatch-name">${escapeHtml(c.name)}</span>
        </div>
      `
      )
      .join("");
  }

  /* ========================================================================
     4. Editorial Gallery & Lightbox
     ======================================================================== */
  let currentPhotoIndex = 0;

  function renderGallery() {
    const grid = $("gallery-grid");
    grid.innerHTML = cfg.gallery
      .map(
        (url, idx) => `
        <button class="gallery-tile" type="button" data-index="${idx}" aria-label="Xem ảnh cưới ${idx + 1}">
          <img src="${url}" alt="Ảnh cưới Thịnh & Hương ${idx + 1}" loading="lazy" />
        </button>
      `
      )
      .join("");

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".gallery-tile");
      if (!btn) return;
      openLightbox(Number(btn.dataset.index));
    });

    const moreBtn = $("btn-gallery-more");
    if (moreBtn) {
      moreBtn.textContent = `Xem tất cả ${cfg.gallery.length} ảnh`;
      moreBtn.addEventListener("click", () => {
        const collapsed = grid.classList.toggle("is-collapsed-mobile");
        moreBtn.textContent = collapsed
          ? `Xem tất cả ${cfg.gallery.length} ảnh`
          : "Thu gọn album";
      });
    }
  }

  function openLightbox(idx) {
    currentPhotoIndex = idx;
    updateLightbox();
    $("lightbox").classList.remove("hidden");
    document.body.classList.add("no-scroll");
  }

  function closeLightbox() {
    $("lightbox").classList.add("hidden");
    document.body.classList.remove("no-scroll");
  }

  function updateLightbox() {
    $("lightbox-img").src = cfg.gallery[currentPhotoIndex];
    $("lightbox-counter").textContent = `${currentPhotoIndex + 1} / ${cfg.gallery.length}`;
  }

  function initLightbox() {
    $("lightbox-close").addEventListener("click", closeLightbox);
    $("lightbox-prev").addEventListener("click", () => {
      currentPhotoIndex = (currentPhotoIndex - 1 + cfg.gallery.length) % cfg.gallery.length;
      updateLightbox();
    });
    $("lightbox-next").addEventListener("click", () => {
      currentPhotoIndex = (currentPhotoIndex + 1) % cfg.gallery.length;
      updateLightbox();
    });
    $("lightbox").addEventListener("click", (e) => {
      if (e.target.id === "lightbox") closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if ($("lightbox").classList.contains("hidden")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") $("lightbox-prev").click();
      if (e.key === "ArrowRight") $("lightbox-next").click();
    });
  }

  /* ========================================================================
     5. Locations (Unified Tabbed Card: Nhà trai / Nhà gái)
     ======================================================================== */
  function renderLocationTab(index, animate = false) {
    const loc = cfg.locations[index] || cfg.locations[0];
    if (!loc) return;

    const card = $("location-active-card");
    const apply = () => {
      $("loc-title").textContent = loc.label;
      $("loc-address").textContent = loc.address;
      $("loc-time").textContent = loc.time;
      const q = encodeURIComponent(loc.embedQuery);
      $("loc-iframe").src = `https://maps.google.com/maps?q=${q}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
      $("loc-map-link").href = loc.mapLink;
    };

    if (animate && card) {
      card.classList.add("is-switching");
      setTimeout(() => {
        apply();
        card.classList.remove("is-switching");
      }, 160);
    } else {
      apply();
    }
  }

  function renderLocations() {
    renderLocationTab(0, false);

    document.querySelectorAll(".venue-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("is-active")) return;
        document.querySelectorAll(".venue-tab").forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        renderLocationTab(Number(tab.dataset.venue), true);
      });
    });
  }

  /* ========================================================================
     6. Bank / VietQR
     ======================================================================== */
  let activeBankSide = "groom";

  function renderBank(side) {
    activeBankSide = side;
    const acc = cfg.bankAccounts[side];
    if (!acc) return;

    $("bank-name").textContent = `${acc.bankName} · ${acc.sideLabel}`;
    $("bank-holder").textContent = acc.accountName;
    $("bank-number").textContent = acc.accountNumber;

    const addInfo = encodeURIComponent("Chuc mung hanh phuc Thinh Huong");
    const accName = encodeURIComponent(acc.accountName);
    $("bank-qr-img").src = `https://img.vietqr.io/image/${acc.bankBin}-${acc.accountNumber}-compact.png?addInfo=${addInfo}&accountName=${accName}`;
  }

  function initBankTabs() {
    document.querySelectorAll(".bank-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".bank-tab").forEach((t) => {
          t.classList.remove("is-active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("is-active");
        tab.setAttribute("aria-selected", "true");
        renderBank(tab.dataset.side);
      });
    });

    $("btn-copy-account").addEventListener("click", async () => {
      const acc = cfg.bankAccounts[activeBankSide];
      try {
        await navigator.clipboard.writeText(acc.accountNumber);
      } catch {
        const tmp = document.createElement("textarea");
        tmp.value = acc.accountNumber;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand("copy");
        document.body.removeChild(tmp);
      }
      showToast(`Đã sao chép STK ${acc.accountNumber}`);
    });
  }

  /* ========================================================================
     7. Guestbook (Google Sheets Backend + localStorage fallback)
     ======================================================================== */
  function loadLocalWishes() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_WISHES) || "[]");
    } catch {
      return [];
    }
  }

  function renderWishes(wishes) {
    const list = wishes || loadLocalWishes();
    $("wish-count").textContent = String(list.length);

    if (list.length === 0) {
      $("guestbook-list").innerHTML = `<div class="wish-empty">Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc đến Thịnh &amp; Hương nhé!</div>`;
      return;
    }

    $("guestbook-list").innerHTML = list
      .map(
        (w) => `
        <article class="wish-item">
          <div class="wish-item-head">
            <span class="wish-author">${escapeHtml(w.name)}</span>
            <span class="wish-date">${escapeHtml(w.date)}</span>
          </div>
          <p class="wish-msg">${escapeHtml(w.message)}</p>
        </article>
      `
      )
      .join("");
  }

  async function syncWishesFromBackend() {
    if (!cfg.backendUrl) return;
    try {
      const res = await fetch(`${cfg.backendUrl}?action=getWishes`);
      const json = await res.json();
      if (json && Array.isArray(json.wishes)) {
        localStorage.setItem(STORAGE_WISHES, JSON.stringify(json.wishes));
        renderWishes(json.wishes);
      }
    } catch {
      /* fallback to local cache */
    }
  }

  async function postToBackend(payload) {
    if (!cfg.backendUrl) return false;
    try {
      // Dùng text/plain để tránh CORS preflight với Google Apps Script Web App
      await fetch(cfg.backendUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      return true;
    } catch {
      return false;
    }
  }

  function initGuestbook() {
    renderWishes();
    syncWishesFromBackend();

    $("wish-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("wish-name").value.trim();
      const message = $("wish-message").value.trim();
      if (!name || !message) return;

      const dateStr = new Date().toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

      const wishes = loadLocalWishes();
      wishes.unshift({ name, message, date: dateStr });
      localStorage.setItem(STORAGE_WISHES, JSON.stringify(wishes));
      renderWishes(wishes);
      e.target.reset();
      showToast("Cảm ơn lời chúc ngọt ngào của bạn!");

      await postToBackend({ type: "wish", name, message, date: dateStr });
    });
  }

  /* ========================================================================
     8. RSVP (Inline Panel + localStorage)
     ======================================================================== */
  let rsvpAttend = "yes";

  function renderSavedRsvp() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_RSVP) || "null");
      const badge = $("rsvp-saved-badge");
      if (!saved) {
        badge.classList.add("hidden");
        return;
      }
      const txt =
        saved.attend === "yes"
          ? `sẽ tham dự (${saved.guests} người)`
          : "không thể tham dự";
      badge.textContent = `Đã ghi nhận: ${saved.name} (${saved.side}) ${txt}. Cảm ơn bạn rất nhiều!`;
      badge.classList.remove("hidden");
    } catch {
      /* ignore */
    }
  }

  function initRsvp() {
    renderSavedRsvp();
    document.querySelectorAll(".attend-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".attend-btn").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        rsvpAttend = btn.dataset.attend;
      });
    });

    $("rsvp-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("rsvp-name").value.trim();
      if (!name) return;

      const sideInput = document.querySelector('input[name="rsvp-side"]:checked');
      const payload = {
        type: "rsvp",
        attend: rsvpAttend,
        name,
        side: sideInput ? sideInput.value : "Nhà trai",
        phone: $("rsvp-phone").value.trim(),
        guests: $("rsvp-guests").value,
        note: $("rsvp-note").value.trim(),
        submittedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_RSVP, JSON.stringify(payload));
      renderSavedRsvp();
      e.target.reset();
      showToast("Đã gửi xác nhận tham dự thành công!");

      await postToBackend(payload);
    });
  }

  /* ========================================================================
     9. Contact Modal
     ======================================================================== */
  function renderContactModal() {
    const contacts = [
      { side: "Nhà trai · Chú rể", name: cfg.couple.groomFull, phone: cfg.couple.groomPhone },
      { side: "Nhà gái · Cô dâu", name: cfg.couple.brideFull, phone: cfg.couple.bridePhone },
    ];
    $("contact-modal-body").innerHTML = contacts
      .map(
        (c) => `
        <div class="contact-row">
          <div>
            <div class="contact-side">${escapeHtml(c.side)}</div>
            <div class="contact-name">${escapeHtml(c.name)}</div>
            <div class="contact-phone">${escapeHtml(c.phone)}</div>
          </div>
          <div class="contact-btns">
            <a class="contact-action call" href="tel:${c.phone}">Gọi</a>
            <a class="contact-action sms" href="sms:${c.phone}">Nhắn</a>
          </div>
        </div>
      `
      )
      .join("");
  }

  function initContactModal() {
    const modal = $("modal-contact");
    const open = () => {
      modal.classList.remove("hidden");
      document.body.classList.add("no-scroll");
    };
    const close = () => {
      modal.classList.add("hidden");
      document.body.classList.remove("no-scroll");
    };

    $("btn-open-contact").addEventListener("click", open);
    modal.querySelector("[data-close-modal]").addEventListener("click", close);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) close();
    });
  }

  /* ========================================================================
     10. 3D Wind-Up Music Box Cover (Authentic Mechanical Ratchet + Release Chime)
     ======================================================================== */
  let audioCtx = null;

  // Tiếng lên dây cót cơ học thật ("cạch-tạch-cạch") của hộp nhạc đồng cổ điển
  function playMechanicalWindClick(progressRatio) {
    try {
      const AudioContextCls = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCls) return;
      if (!audioCtx) audioCtx = new AudioContextCls();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const now = audioCtx.currentTime;

      // 1. Tạo tiếng bật lẫy bánh răng đồng bằng bandpass noise burst ngắn (18ms)
      const bufSize = Math.floor(audioCtx.sampleRate * 0.022);
      const buffer = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.28));
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      // Độ căng lò xo tăng dần từ 2200Hz lên 3900Hz khi gần 100%
      filter.frequency.setValueAtTime(2200 + progressRatio * 1700, now);
      filter.Q.setValueAtTime(4.5, now);

      const noiseGain = audioCtx.createGain();
      noiseGain.gain.setValueAtTime(0.32, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(audioCtx.destination);
      noise.start(now);

      // 2. Tiếng cộng hưởng vỏ kim loại cực ngắn tạo cảm giác cơ khí thật
      const bodyOsc = audioCtx.createOscillator();
      const bodyGain = audioCtx.createGain();
      bodyOsc.type = "triangle";
      bodyOsc.frequency.setValueAtTime(780 + progressRatio * 420, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(320, now + 0.028);

      bodyGain.gain.setValueAtTime(0.09, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

      bodyOsc.connect(bodyGain);
      bodyGain.connect(audioCtx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.032);
    } catch {
      /* ignore audio block */
    }
  }

  // Tiếng chốt cót bật mở + hợp âm hộp nhạc lấp lánh khi chạm 100%
  function playMusicBoxChord() {
    try {
      const AudioContextCls = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextCls) return;
      if (!audioCtx) audioCtx = new AudioContextCls();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
      notes.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const overtone = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const t = audioCtx.currentTime + idx * 0.08;

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        overtone.type = "triangle";
        overtone.frequency.setValueAtTime(freq * 2, t);

        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.linearRampToValueAtTime(0.09, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);

        osc.connect(gain);
        overtone.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        overtone.start(t);
        osc.stop(t + 1.35);
        overtone.stop(t + 0.4);
      });
    } catch {
      /* ignore */
    }
  }

  function toggleMusic(forcePlay = false) {
    const audio = $("bg-music");
    const btn = $("btn-music");
    const coverLabel = $("cover-music-label");
    if (!audio || !audio.src) return;

    if (forcePlay || audio.paused) {
      audio
        .play()
        .then(() => {
          btn.classList.add("is-playing");
          if (coverLabel) coverLabel.textContent = "ON";
        })
        .catch(() => {
          btn.classList.remove("is-playing");
          if (coverLabel) coverLabel.textContent = "OFF";
        });
    } else {
      audio.pause();
      btn.classList.remove("is-playing");
      if (coverLabel) coverLabel.textContent = "OFF";
    }
  }

  // Smooth Auto-Scroll chuẩn iOS / Android / Desktop (có cộng dồn sub-pixel)
  let isAutoScrolling = false;
  let autoScrollRaf = null;

  function stopAutoScroll() {
    isAutoScrolling = false;
    if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
    autoScrollRaf = null;
    const btn = $("btn-autoscroll");
    if (btn) btn.classList.remove("is-active");
    if ($("icon-scroll-play")) $("icon-scroll-play").classList.remove("hidden");
    if ($("icon-scroll-pause")) $("icon-scroll-pause").classList.add("hidden");
  }

  function startAutoScroll() {
    if (isAutoScrolling) return;
    isAutoScrolling = true;
    const btn = $("btn-autoscroll");
    if (btn) btn.classList.add("is-active");
    if ($("icon-scroll-play")) $("icon-scroll-play").classList.add("hidden");
    if ($("icon-scroll-pause")) $("icon-scroll-pause").classList.remove("hidden");

    let lastTs = performance.now();
    let remainder = 0;
    const speedPxPerSec = 52;

    function step(ts) {
      if (!isAutoScrolling) return;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      remainder += speedPxPerSec * dt;
      const wholePx = Math.floor(remainder);
      if (wholePx >= 1) {
        window.scrollBy(0, wholePx);
        remainder -= wholePx;
      }

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        stopAutoScroll();
        return;
      }
      autoScrollRaf = requestAnimationFrame(step);
    }

    autoScrollRaf = requestAnimationFrame(step);
  }

  function initCoverAndHeader() {
    document.body.classList.add("no-scroll");

    const overlay = $("cover-overlay");
    const holdBtn = $("btn-hold-windup");
    const quickBtn = $("btn-quick-open");
    const ring = $("hold-ring-progress");
    const keyIcon = $("hold-key-icon");
    const stageEl = $("musicbox-3d-canvas");
    const statusText = $("hold-status-text");
    const percentText = $("hold-percent-text");

    // Khởi tạo mô hình 3D WebGL (Three.js)
    const musicBox3D =
      typeof window.initWeddingMusicBox3D === "function"
        ? window.initWeddingMusicBox3D(stageEl)
        : null;

    const CIRCUMFERENCE = 175.93;
    let progress = 0; // 0..1
    let isHolding = false;
    let opened = false;
    let lastTickProgress = 0;
    let rafId = null;

    function applyWindVisuals(p) {
      if (ring) ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p));
      if (keyIcon) keyIcon.style.transform = `translateY(-50%) rotate(${p * 720}deg)`;
      if (musicBox3D) {
        musicBox3D.setProgress(p);
      }
      if (percentText) {
        percentText.textContent = `${Math.round(p * 100)}% · ${p > 0.05 ? "Đang lên dây cót..." : "Kéo rèm mở thiệp"}`;
      }
    }

    function openInvitation(originX, originY) {
      if (opened) return;
      opened = true;
      isHolding = false;
      if (holdBtn) holdBtn.classList.remove("is-holding");
      if (statusText) statusText.textContent = "Đang mở thiệp cưới...";
      if (percentText) percentText.textContent = "100% · Chào mừng bạn!";

      playMusicBoxChord();
      spawnBurst(originX, originY, 14);

      // Búp bê 3D xoay 360° ăn mừng và bắt đầu kéo rèm liền mạch (không khựng)
      if (musicBox3D) {
        musicBox3D.celebrate();
      }

      // Kéo rèm nhung ngay sau 240ms trong khi búp bê vẫn đang xoay mượt
      setTimeout(() => {
        if (overlay) overlay.classList.add("is-opening");
        toggleMusic(true);
      }, 240);

      // Làm mờ dần lớp bìa mượt sang Hero
      setTimeout(() => {
        if (overlay) overlay.classList.add("is-hidden");
        document.body.classList.remove("no-scroll");
      }, 560);

      // Chỉ tạm dừng & giải phóng WebGL sau khi bìa đã ẩn hoàn toàn để tránh GPU hitch
      setTimeout(() => {
        if (musicBox3D) musicBox3D.pause();
        startPetalsCanvas();
      }, 1300);

      setTimeout(() => {
        if (musicBox3D) musicBox3D.dispose();
      }, 2200);
    }

    let lastWindTs = 0;

    function animateWind(ts) {
      if (opened) return;
      const now = ts || performance.now();
      const dt = lastWindTs ? Math.min(0.1, (now - lastWindTs) / 1000) : 0.016;
      lastWindTs = now;

      if (isHolding) {
        // Delta-time chuẩn xác: luôn đầy 100% đúng ~1.75 giây trên mọi máy 30fps / 60fps / 120Hz
        progress = Math.min(1, progress + dt / 1.75);
        if (progress - lastTickProgress >= 0.065) {
          lastTickProgress = progress;
          playMechanicalWindClick(progress);
          if (stageEl) {
            const r = stageEl.getBoundingClientRect();
            spawnParticle(
              r.left + r.width * (0.32 + Math.random() * 0.36),
              r.top + r.height * 0.4,
              { glyph: Math.random() > 0.4 ? "✦" : "✧", size: 11 + Math.random() * 6, dy: -55 }
            );
          }
        }
        applyWindVisuals(progress);

        if (progress >= 1) {
          const r = holdBtn ? holdBtn.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
          openInvitation(r.left + r.width / 2, r.top + r.height / 2);
          return;
        }
        rafId = requestAnimationFrame(animateWind);
      } else if (progress > 0) {
        // Nhả tay sớm -> dây cót tự nhả ngược mượt theo thời gian thực
        progress = Math.max(0, progress - dt * 1.15);
        lastTickProgress = progress;
        applyWindVisuals(progress);
        rafId = requestAnimationFrame(animateWind);
      } else {
        lastWindTs = 0;
        rafId = null;
      }
    }

    function startHold(e) {
      if (opened) return;
      if (e) e.preventDefault();
      isHolding = true;
      if (holdBtn) holdBtn.classList.add("is-holding");
      if (statusText) statusText.textContent = "Đang lên dây cót...";
      if (!rafId) rafId = requestAnimationFrame(animateWind);
    }

    function endHold() {
      if (opened) return;
      isHolding = false;
      if (holdBtn) holdBtn.classList.remove("is-holding");
      if (statusText) statusText.textContent = "Giữ để lên dây cót";
    }

    if (holdBtn) {
      holdBtn.addEventListener("pointerdown", startHold);
      window.addEventListener("pointerup", endHold);
      window.addEventListener("pointercancel", endHold);
      holdBtn.addEventListener("contextmenu", (e) => e.preventDefault());
      holdBtn.addEventListener("keydown", (e) => {
        if (e.key === " " || e.key === "Enter") startHold(e);
      });
      holdBtn.addEventListener("keyup", (e) => {
        if (e.key === " " || e.key === "Enter") endHold();
      });
    }

    if (quickBtn) {
      quickBtn.addEventListener("click", (e) => {
        progress = 1;
        applyWindVisuals(1);
        const r = e.currentTarget.getBoundingClientRect();
        openInvitation(r.left + r.width / 2, r.top + r.height / 2);
      });
    }

    if ($("btn-cover-music")) {
      $("btn-cover-music").addEventListener("click", () => toggleMusic(false));
    }

    $("btn-music").addEventListener("click", () => toggleMusic(false));

    if ($("btn-autoscroll")) {
      $("btn-autoscroll").addEventListener("click", () => {
        if (isAutoScrolling) stopAutoScroll();
        else startAutoScroll();
      });
    }

    // Dừng tự động cuộn khi người dùng chạm tay hoặc lăn chuột
    ["wheel", "touchstart"].forEach((evt) => {
      window.addEventListener(
        evt,
        () => {
          if (isAutoScrolling) stopAutoScroll();
        },
        { passive: true }
      );
    });

    const progressEl = $("scroll-progress");
    const wmDragon = $("hero-dragon");
    const wmPhoenix = $("hero-phoenix");

    // Scroll-spy tự động sáng viên kim cương vàng trên thanh dọc theo mục đang xem
    const railDots = Array.from(document.querySelectorAll(".rail-dot"));
    const observedSections = railDots
      .map((dot) => $(dot.dataset.section))
      .filter(Boolean);

    if ("IntersectionObserver" in window && observedSections.length > 0) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              railDots.forEach((d) =>
                d.classList.toggle("is-active", d.dataset.section === id)
              );
            }
          });
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0 }
      );
      observedSections.forEach((sec) => spy.observe(sec));
    }

    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;

        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        if (progressEl && maxScroll > 0) {
          progressEl.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
        }

        if (y < window.innerHeight * 1.3) {
          if (wmDragon) wmDragon.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
          if (wmPhoenix) wmPhoenix.style.transform = `translate3d(0, ${-y * 0.1}px, 0)`;
        }
      },
      { passive: true }
    );
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ========================================================================
     11. Romantic Effects: Rose Petals + Gold Bokeh + Sparkle Trail + Love FAB + 3D Tilt
     ======================================================================== */
  const SPARKLE_GLYPHS = ["✦", "✧", "♥", "❀"];
  const SPARKLE_COLORS = ["#E7CE97", "#F7D9B9", "#F4B6C2", "#FFF4D6"];

  function spawnParticle(x, y, options = {}) {
    const el = document.createElement("span");
    el.className = "sparkle-particle";
    el.textContent = options.glyph || SPARKLE_GLYPHS[Math.floor(Math.random() * SPARKLE_GLYPHS.length)];
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = options.color || SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)];
    el.style.fontSize = `${options.size || (11 + Math.random() * 11)}px`;
    el.style.setProperty("--dx", `${options.dx ?? (Math.random() - 0.5) * 70}px`);
    el.style.setProperty("--dy", `${options.dy ?? (-50 - Math.random() * 70)}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 70}deg`);
    el.style.setProperty("--sc", `${0.9 + Math.random() * 0.55}`);
    el.style.setProperty("--dur", `${options.dur || (1.05 + Math.random() * 0.65)}s`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  }

  function spawnBurst(x, y, count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 45 + Math.random() * 85;
      spawnParticle(x, y, {
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - 35,
        size: 12 + Math.random() * 12,
        dur: 1.1 + Math.random() * 0.6,
      });
    }
  }

  let petalsStarted = false;
  function startPetalsCanvas() {
    if (petalsStarted) return;
    petalsStarted = true;
    initSparkles();
  }

  function initSparkles() {
    const canvas = $("petals-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const isMobile = window.innerWidth < 768;
    // Tối ưu số lượng cánh hoa & bokeh cho điện thoại giữ mượt 60fps
    const petalCount = isMobile ? 10 : 18;
    const bokehCount = isMobile ? 12 : 22;

    const petals = Array.from({ length: petalCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      w: 8 + Math.random() * 8,
      h: 5 + Math.random() * 5,
      vy: 0.45 + Math.random() * 0.65,
      vx: -0.25 + Math.random() * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.35 + Math.random() * 0.55,
      flipPhase: Math.random() * Math.PI * 2,
      color:
        Math.random() > 0.45
          ? "rgba(244, 182, 194, 0.42)" // Hồng phấn lụa
          : "rgba(196, 48, 66, 0.34)", // Cánh hồng nhung
    }));

    const bokeh = Array.from({ length: bokehCount }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 1.3 + Math.random() * 2.6,
      vy: -0.18 - Math.random() * 0.3, // Bay lơ lửng ngược lên nhẹ như đom đóm
      vx: (Math.random() - 0.5) * 0.2,
      phase: Math.random() * Math.PI * 2,
    }));

    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      const scaleY = 0.45 + Math.abs(Math.cos(p.flipPhase)) * 0.55;
      ctx.scale(1, scaleY);
      ctx.beginPath();
      ctx.moveTo(0, -p.h);
      ctx.bezierCurveTo(p.w, -p.h, p.w, p.h, 0, p.h);
      ctx.bezierCurveTo(-p.w, p.h, -p.w, -p.h, 0, -p.h);
      ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      if (!document.hidden) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        petals.forEach((p) => {
          p.swayPhase += 0.015;
          p.flipPhase += 0.022;
          p.angle += p.spin;
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;

          if (p.y > canvas.height + 20) {
            p.y = -20;
            p.x = Math.random() * canvas.width;
          }
          if (p.x > canvas.width + 20) p.x = -20;
          if (p.x < -20) p.x = canvas.width + 20;

          drawPetal(p);
        });

        bokeh.forEach((b) => {
          b.phase += 0.025;
          b.y += b.vy;
          b.x += b.vx + Math.sin(b.phase) * 0.15;

          if (b.y < -10) {
            b.y = canvas.height + 10;
            b.x = Math.random() * canvas.width;
          }

          const alpha = 0.15 + (Math.sin(b.phase) + 1) * 0.22;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(231, 206, 151, ${alpha.toFixed(2)})`;
          ctx.fill();
        });
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  function initRomanticInteractions() {
    // 1. Bụi sao vàng lấp lánh nhẹ theo con trỏ chuột (có tiết chế để mượt 60fps)
    let lastTrail = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        const now = performance.now();
        if (now - lastTrail < 140) return;
        lastTrail = now;
        spawnParticle(e.clientX, e.clientY, {
          glyph: Math.random() > 0.3 ? "✦" : "✧",
          size: 9 + Math.random() * 6,
          dx: (Math.random() - 0.5) * 28,
          dy: -24 - Math.random() * 26,
          dur: 0.95,
        });
      },
      { passive: true }
    );

    // 2. Nút thả tim chúc phúc góc phải
    const loveBtn = $("btn-love-burst");
    const loveCountEl = $("love-count");
    let loveCount = Number(localStorage.getItem("wedding_love_count") || "99");
    if (loveCountEl) loveCountEl.textContent = String(loveCount);

    if (loveBtn) {
      loveBtn.addEventListener("click", () => {
        loveCount += 1;
        localStorage.setItem("wedding_love_count", String(loveCount));
        if (loveCountEl) loveCountEl.textContent = String(loveCount);

        const rect = loveBtn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top;
        for (let i = 0; i < 6; i++) {
          setTimeout(() => {
            spawnParticle(cx + (Math.random() - 0.5) * 32, cy, {
              glyph: "♥",
              color: i % 2 === 0 ? "#F4A4B8" : "#E7CE97",
              size: 14 + Math.random() * 10,
              dx: (Math.random() - 0.5) * 65,
              dy: -90 - Math.random() * 90,
              dur: 1.45,
            });
          }, i * 55);
        }
      });
    }

    // 3. Hiệu ứng nghiêng 3D dịu nhẹ khi di chuột qua khung ảnh vòm
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
        card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      });
    });
  }

  // Cuộn mượt bằng đường cong S-curve mềm mại (tránh cảm giác giật/cứng của scroll mặc định)
  let smoothScrollRaf = null;
  function smoothScrollTo(targetEl, duration = 1050) {
    if (!targetEl) return;
    stopAutoScroll();
    if (smoothScrollRaf) cancelAnimationFrame(smoothScrollRaf);

    const startY = window.scrollY;
    const rect = targetEl.getBoundingClientRect();
    const targetY = Math.max(0, startY + rect.top - 12);
    const distance = targetY - startY;
    if (Math.abs(distance) < 2) return;

    const startTime = performance.now();
    // Quintic ease-in-out: khởi đầu êm, lướt mượt, phanh dừng mềm mại như nhung
    const easeInOutQuint = (t) =>
      t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

    function cancelOnUserInput() {
      if (smoothScrollRaf) {
        cancelAnimationFrame(smoothScrollRaf);
        smoothScrollRaf = null;
      }
      cleanup();
    }

    function cleanup() {
      window.removeEventListener("wheel", cancelOnUserInput);
      window.removeEventListener("touchstart", cancelOnUserInput);
    }

    window.addEventListener("wheel", cancelOnUserInput, { passive: true });
    window.addEventListener("touchstart", cancelOnUserInput, { passive: true });

    function step(now) {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      window.scrollTo(0, startY + distance * easeInOutQuint(t));
      if (t < 1) {
        smoothScrollRaf = requestAnimationFrame(step);
      } else {
        smoothScrollRaf = null;
        cleanup();
      }
    }

    smoothScrollRaf = requestAnimationFrame(step);
  }

  function initSmoothAnchors() {
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        // Khám phá thiệp mời lướt chậm dịu dàng hơn một chút (1250ms)
        const dur = link.classList.contains("hero-scroll-hint") ? 1250 : 1000;
        smoothScrollTo(target, dur);
      });
    });
  }

  /* ========================================================================
     Boot
     ======================================================================== */
  hydrateContent();
  startCountdown();
  initLightbox();
  initBankTabs();
  initGuestbook();
  initRsvp();
  initContactModal();
  initCoverAndHeader();
  initSmoothAnchors();
  initReveal();
  initRomanticInteractions();
})();
