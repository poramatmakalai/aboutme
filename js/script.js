/* ==========================================================================
   script.js
   ทุกฟังก์ชันของเว็บไซต์ถูกแบ่งตามหน้าที่ด้านล่าง
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSmoothScroll();
  initCopyGameId();
  initLightbox();
  initHeroParallax();
  initFooterYear();
});

/* --------------------------------------------------------------------------
   1. MOBILE NAVIGATION
   เปิด/ปิดเมนูมือถือ และปิดอัตโนมัติเมื่อคลิกลิงก์
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('navMobile');
  if (!toggle || !mobileMenu) return;

  toggle.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. SMOOTH SCROLL
   ปุ่มที่มี data-scroll หรือลิงก์ nav จะเลื่อนแบบนุ่มนวลไปยัง section เป้าหมาย
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const scrollLinks = document.querySelectorAll('a[href^="#"]');

  scrollLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* --------------------------------------------------------------------------
   3. COPY GAME ID
   คัดลอก Game ID ไปยัง Clipboard และแสดง Toast ยืนยัน
   -------------------------------------------------------------------------- */
function initCopyGameId() {
  const copyButtons = document.querySelectorAll('[data-copy-target]');
  const toast = document.getElementById('toast');
  if (!copyButtons.length) return;

  copyButtons.forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy-value') || '';

      try {
        await copyToClipboard(value);
        showToast(toast, `Copied: ${value}`);
        flagCopied(button);
      } catch (error) {
        showToast(toast, 'Copy failed — please copy manually');
      }
    });
  });
}

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for older browsers / non-secure context
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

function flagCopied(button) {
  button.classList.add('is-copied');
  setTimeout(() => button.classList.remove('is-copied'), 1200);
}

let toastTimer = null;
function showToast(toastEl, message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('is-visible');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, 2200);
}

/* --------------------------------------------------------------------------
   4. LIGHTBOX GALLERY
   เปิดรูปขนาดเต็มเมื่อคลิก, ปิดด้วยปุ่ม / คลิกพื้นหลัง / กด Escape
   รองรับการใช้งานบนมือถือ (touch)
   -------------------------------------------------------------------------- */
function initLightbox() {
  const triggers = document.querySelectorAll('[data-lightbox-trigger]');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');
  if (!triggers.length || !lightbox || !lightboxImg || !closeBtn) return;

  let lastFocused = null;

  function openLightbox(src, alt) {
    lastFocused = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const fullSrc = trigger.getAttribute('data-full');
      const img = trigger.querySelector('img');
      openLightbox(fullSrc, img ? img.alt : '');
    });
  });

  closeBtn.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });
}

/* --------------------------------------------------------------------------
   5. HERO BACKGROUND — SUBTLE MOUSE-RESPONSIVE DEPTH
   ขยับ grid พื้นหลังเล็กน้อยตามตำแหน่งเมาส์ (desktop เท่านั้น เพื่อความลื่นบนมือถือ)
   ใช้ requestAnimationFrame เพื่อไม่ให้ทำงานถี่เกินไป
   -------------------------------------------------------------------------- */
function initHeroParallax() {
  const grid = document.querySelector('.hero__grid');
  const hero = document.getElementById('hero');
  if (!grid || !hero) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  if (prefersReducedMotion || !isFinePointer) return;

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let ticking = false;

  hero.addEventListener('pointermove', (event) => {
    const rect = hero.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    targetX = relX * 14;
    targetY = relY * 14;

    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  });

  hero.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  });

  function updateParallax() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;
    grid.style.transform = `translate(${currentX}px, ${currentY}px)`;

    if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
      requestAnimationFrame(updateParallax);
    } else {
      ticking = false;
    }
  }
}

/* --------------------------------------------------------------------------
   6. FOOTER YEAR
   -------------------------------------------------------------------------- */
function initFooterYear() {
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}
