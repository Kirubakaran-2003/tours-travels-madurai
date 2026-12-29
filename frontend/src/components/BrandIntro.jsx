import React, { useEffect } from 'react';

const CAR_CYCLE = [
  '/images/cars/dzire.webp',
  '/images/cars/ertiga.webp',
  '/images/cars/innova.webp',
  '/images/cars/tempo.webp',
  '/images/cars/etios.webp',
  '/images/cars/crysta.webp'
];

export default function BrandIntro() {
  useEffect(() => {
    // Remove any leftover splash element from StrictMode double-mount or previous state
    const existingSp = document.getElementById('sp');
    if (existingSp) existingSp.remove();

    const logoSrc = '/images/logo/logo_full.webp';
    const templeSrc = '/images/hero/intro_temple.jpg';
    const templeMobileSrc = '/images/hero/intro_temple_mobile.webp';

    const sp = document.createElement('div');
    sp.id = 'sp';

    let html = '<button id="spskip" type="button">Skip &rsaquo;</button><div class="strips">';
    html += `<picture class="sp-pic"><source media="(min-width: 768px)" srcset="${templeSrc}" /><img class="sp-bg-img" src="${templeMobileSrc}" alt="Meenakshi Amman Temple Madurai" decoding="sync" fetchpriority="high" /></picture>`;
    html += '</div><div class="fr"></div>';

    const bands = [
      [54, 30],
      [69, 26.5],
      [73, 12],
      [88.2, 4]
    ];
    html +=
      '<div class="lg"><div class="dust">' +
      Array.from(
        { length: 6 },
        (_, i) =>
          `<i style="--x:${(i * 17 + 10) % 92}%;--s:${4 + (i % 4) * 2}px;--d:${
            4.5 + (i % 3)
          }s;--dl:${(-i * 0.7).toFixed(2)}s"></i>`
      ).join('') +
      '</div>';

    html += `<div class="lgw"><div class="emb"><div class="ei"><img src="${logoSrc}" alt="Tours and Travels in Madurai" decoding="sync"></div></div>`;
    bands.forEach((b, i) => {
      html += `<div class="bd" style="clip-path:inset(${b[0]}% 0 ${b[1]}% 0);--t:${(
        0.55 +
        i * 0.16
      ).toFixed(2)}s"><img src="${logoSrc}" alt="" decoding="sync"></div>`;
    });
    html += `<div class="shn" style="-webkit-mask-image:url(${logoSrc});mask-image:url(${logoSrc})"></div></div></div>`;

    const fxHtml =
      '<div class="sparks">' +
      Array.from(
        { length: 6 },
        (_, i) =>
          `<i style="--x:${(i * 17 + 10) % 92}%;--s:${4 + (i % 3) * 2}px;--d:${
            4 + (i % 3)
          }s;--dl:${(2.1 + (i % 4) * 0.35).toFixed(2)}s"></i>`
      ).join('') +
      '</div>';

    sp.innerHTML = html;
    sp.querySelector('.fr').insertAdjacentHTML('beforebegin', fxHtml);

    // Build .bn letter-by-letter banner ("Tours & Travels in Madurai")
    const wrapLetters = (txt, offset) =>
      txt
        .split('')
        .map((c, i) =>
          c === ' '
            ? `<span class="ch wsp" style="--i:${offset + i}">&nbsp;</span>`
            : `<span class="ch" style="--i:${offset + i}">${c === '&' ? '&amp;' : c}</span>`
        )
        .join('');

    const bn = document.createElement('div');
    bn.className = 'bn';
    bn.setAttribute('aria-label', 'Tours & Travels in Madurai');
    bn.innerHTML = `<span class="l1">${wrapLetters('Tours &', 0)}</span><span class="l1">${wrapLetters(
      'Travels',
      7
    )}</span><i class="ln"></i><span class="l2">${wrapLetters('in Madurai', 14)}</span>`;
    sp.appendChild(bn);

    document.body.appendChild(sp);

    // Top scroll progress bar (#pgb)
    let pgb = document.getElementById('pgb');
    if (!pgb) {
      pgb = document.createElement('div');
      pgb.id = 'pgb';
      document.body.appendChild(pgb);
    }

    // Scroll reveal IntersectionObserver + zero-DOM-scan fallback
    const revealSelector =
      '.premium-card, main h1, main h2, main h3, footer h4';
    let ioStarted = false;
    const pending = new Set();
    const unrevealed = new Set();

    const revealElement = (el) => {
      if (!el || !unrevealed.has(el)) return;
      unrevealed.delete(el);
      el.dataset.rvd = 'done';
      io.unobserve(el);
      el.setAttribute('data-rv', 'in');
      if (el.tagName === 'H2') {
        el.classList.add('hx-ul');
        el.style.setProperty(
          '--ulm',
          getComputedStyle(el).textAlign === 'center' ? '10px auto 0' : '10px 0 0'
        );
        setTimeout(() => el.classList.add('hx-ulon'), 40);
      }
      setTimeout(() => el.removeAttribute('data-rv'), 900);
    };

    let scrollTick = false;
    const onScroll = () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        scrollTick = false;
        const doc = document.documentElement;
        const ratio = doc.scrollTop / Math.max(1, doc.scrollHeight - window.innerHeight);
        pgb.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio)).toFixed(4)})`;
        if (ioStarted && unrevealed.size > 0) {
          const cutoff = window.innerHeight + 120;
          unrevealed.forEach((el) => {
            if (!el.isConnected) {
              unrevealed.delete(el);
              return;
            }
            if (el.getBoundingClientRect().top < cutoff) {
              revealElement(el);
            }
          });
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            revealElement(entry.target);
          }
        }),
      { threshold: 0.01, rootMargin: '140px 0px' }
    );

    const registerReveal = (node) => {
      if (!node || node.nodeType !== 1) return;
      if (node.closest && node.closest('header,[class*="fixed"],#sp,#home,.st-t,[data-no-rv]')) {
        return;
      }
      const targets = [
        ...(node.matches && node.matches(revealSelector) ? [node] : []),
        ...(node.querySelectorAll ? node.querySelectorAll(revealSelector) : [])
      ];
      targets.forEach((el) => {
        if (
          unrevealed.has(el) ||
          el.dataset.rvd === 'done' ||
          el.closest('header,[class*="fixed"],#sp,#home,.st-t,[data-no-rv]')
        ) {
          return;
        }
        el.dataset.rvd = '1';
        const idx = el.parentNode ? [...el.parentNode.children].indexOf(el) : 0;
        el.style.setProperty('--rd', Math.min(idx, 4) * 0.05 + 's');
        el.style.setProperty('--rtx', (idx % 3 === 0 ? -24 : idx % 3 === 2 ? 24 : 0) + 'px');
        el.setAttribute('data-rv', 'out');
        unrevealed.add(el);
        if (ioStarted) io.observe(el);
        else pending.add(el);
      });
    };

    const rootEl = document.getElementById('root');
    const pendingNodes = new Set();
    let moScheduled = false;
    const flushMutations = () => {
      moScheduled = false;
      pendingNodes.forEach(registerReveal);
      pendingNodes.clear();
    };
    const mo = new MutationObserver((muts) => {
      muts.forEach((m) =>
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) pendingNodes.add(n);
        })
      );
      if (pendingNodes.size > 0 && !moScheduled) {
        moScheduled = true;
        requestAnimationFrame(flushMutations);
      }
    });
    if (rootEl) {
      mo.observe(rootEl, { childList: true, subtree: true });
      registerReveal(rootEl);
    }

    let opened = false;
    let hideTimer;
    const finishIntro = () => {
      if (opened) return;
      opened = true;
      sp.classList.add('open');
      document.body.classList.add('go');
      ioStarted = true;
      pending.forEach((el) => io.observe(el));
      pending.clear();
      onScroll();
      hideTimer = setTimeout(() => {
        sp.classList.add('off');
        sp.remove();
      }, 680);
    };

    const autoTimer = setTimeout(finishIntro, 4850);
    const skipBtn = sp.querySelector('#spskip');
    if (skipBtn) {
      skipBtn.onclick = () => {
        clearTimeout(autoTimer);
        finishIntro();
      };
    }

    // Lightweight rAF-throttled 3D tilt effect on .premium-card
    const isFinePointer = window.matchMedia('(pointer:fine)').matches;
    let tiltRaf = false;
    let lastTiltCard = null;
    const onMouseMove = (e) => {
      if (tiltRaf) return;
      const target = e.target;
      const cx = e.clientX;
      const cy = e.clientY;
      tiltRaf = true;
      requestAnimationFrame(() => {
        tiltRaf = false;
        const card = target.closest && target.closest('.premium-card');
        if (!card || card.hasAttribute('data-rv')) return;
        if (lastTiltCard && lastTiltCard !== card) lastTiltCard.style.transform = '';
        lastTiltCard = card;
        const rect = card.getBoundingClientRect();
        const rx = (cx - rect.left) / rect.width;
        const ry = (cy - rect.top) / rect.height;
        card.style.setProperty('--mx', rx * 100 + '%');
        card.style.setProperty('--my', ry * 100 + '%');
        card.style.transform = `perspective(900px) rotateX(${(0.5 - ry) * 6}deg) rotateY(${
          (rx - 0.5) * 8
        }deg) translateY(-5px)`;
      });
    };
    const onMouseOut = (e) => {
      const card = e.target.closest && e.target.closest('.premium-card');
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transform = '';
        if (lastTiltCard === card) lastTiltCard = null;
      }
    };
    if (isFinePointer) {
      document.addEventListener('mousemove', onMouseMove, { passive: true });
      document.addEventListener('mouseout', onMouseOut);
    }

    // Cycle hero bottom road car image on each animation iteration
    let carIdx = 0;
    const onAnimIter = (e) => {
      const el = e.target;
      if (el && el.classList && el.classList.contains('hx-car')) {
        carIdx = (carIdx + 1) % CAR_CYCLE.length;
        el.src = CAR_CYCLE[carIdx];
      }
    };
    document.addEventListener('animationiteration', onAnimIter, true);

    return () => {
      clearTimeout(autoTimer);
      clearTimeout(hideTimer);
      unrevealed.forEach((el) => {
        el.removeAttribute('data-rv');
        delete el.dataset.rvd;
      });
      unrevealed.clear();
      pending.clear();
      sp.remove();
      window.removeEventListener('scroll', onScroll);
      mo.disconnect();
      io.disconnect();
      if (isFinePointer) {
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseout', onMouseOut);
      }
      document.removeEventListener('animationiteration', onAnimIter, true);
    };
  }, []);

  return null;
}
