/* ==========================================================================
   RailConnect — Elevated Motion Choreography, Spotlights, Marquee & Pass Studio
   ========================================================================== */

(function (global) {
  'use strict';

  const Data = global.RailConnectData;
  let lenisInstance = null;

  function getCurrentPageName() {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    return path === '' ? 'index.html' : path;
  }

  function getActiveBookingBadge() {
    if (!Data) return 0;
    const db = Data.getDB();
    return db.reservations.filter((r) => r.status === 'Upcoming').length;
  }

  function getAuthUser() {
    try {
      return JSON.parse(localStorage.getItem('railconnect_user') || 'null');
    } catch (e) {
      return null;
    }
  }

  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function getAccountInitials(user) {
    return String((user && user.name) || 'P')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join('')
      .toUpperCase() || 'P';
  }

  function showToast(message, icon = '✦') {
    let toast = document.getElementById('rc-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'rc-toast';
      toast.className = 'rc-toast';
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<span style="color:var(--accent-gold);font-size:1.1rem">${icon}</span><span>${message}</span>`;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3400);
  }

  function getThemeIconSVG(theme) {
    if (theme === 'dark') {
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
    }
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }

  function injectSharedChrome() {
    const page = getCurrentPageName();
    const upcomingCount = getActiveBookingBadge();
    const currentTheme = Data ? Data.getTheme() : 'light';
    const authUser = getAuthUser();
    Data && Data.setTheme(currentTheme);

    // 0. Ambient Luxury Aurora Layer
    if (!document.querySelector('.ambient-aurora')) {
      const aurora = document.createElement('div');
      aurora.className = 'ambient-aurora';
      aurora.setAttribute('aria-hidden', 'true');
      aurora.innerHTML = `
        <div class="aurora-orb aurora-orb--copper"></div>
        <div class="aurora-orb aurora-orb--emerald"></div>
        <div class="aurora-orb aurora-orb--gold"></div>
      `;
      document.body.prepend(aurora);
    }

    // 1. Animated Film Grain Overlay
    if (!document.querySelector('.rc-grain')) {
      const grain = document.createElement('div');
      grain.className = 'rc-grain';
      grain.setAttribute('aria-hidden', 'true');
      document.body.appendChild(grain);
    }

    // 2. Split Shutter Curtain Overlay
    if (!document.querySelector('.shutter-overlay')) {
      const shutter = document.createElement('div');
      shutter.className = 'shutter-overlay';
      shutter.setAttribute('aria-hidden', 'true');
      shutter.innerHTML = `
        <div class="shutter-curtain shutter-curtain--top"></div>
        <div class="shutter-curtain shutter-curtain--bottom"></div>
        <div class="shutter-track-hud">
          <div class="shutter-monogram">RAILCONNECT</div>
          <div class="shutter-rail-bar">
            <div class="shutter-rail-line">
              <div class="shutter-rail-fill"></div>
            </div>
            <div class="shutter-loco-dot"></div>
          </div>
          <div class="font-mono" style="font-size:0.68rem;letter-spacing:0.2em;opacity:0.75;text-transform:uppercase;">Switching Corridor</div>
        </div>
      `;
      document.body.appendChild(shutter);
    }

    // 3. Magnetic Custom Cursor
    if (!document.querySelector('.rc-cursor')) {
      const cursor = document.createElement('div');
      cursor.className = 'rc-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      cursor.innerHTML = `
        <div class="rc-cursor-ring"><span class="rc-cursor-label">EXPLORE</span></div>
        <div class="rc-cursor-dot"></div>
      `;
      document.body.appendChild(cursor);
    }

    // 4. Header
    const navItems = [
      { href: 'index.html', label: 'Home', footerLabel: 'Grand Terminal Home', group: 'Explore Corridors' },
      { href: 'about.html', label: 'About', footerLabel: 'Heritage & Chronicle', group: 'Editorial & Care' },
      { href: 'search.html', label: 'Search', footerLabel: 'Train & Metro Search', group: 'Explore Corridors' },
      { href: 'schedule.html', label: 'Schedule', footerLabel: 'Live Departure Board', group: 'Explore Corridors' },
      { href: 'fares.html', label: 'Fares', footerLabel: 'Dynamic Fare Matrix', group: 'Explore Corridors' },
      { href: 'booking.html', label: 'Booking', footerLabel: 'Book & Select Seat', group: 'Travel & Passes' },
      { href: 'reservations.html', label: 'Reservations', footerLabel: 'My Reservations Wallet', group: 'Travel & Passes', count: upcomingCount },
      { href: 'stations.html', label: 'Stations', footerLabel: 'Interchanges & Lounges', group: 'Travel & Passes' },
      { href: 'contact.html', label: 'Contact', footerLabel: '24/7 Concierge & FAQ', group: 'Editorial & Care' }
    ];

    const footerExtraLinks = [
      { href: 'login.html', label: 'Sign In / Create Account', group: 'Passenger Account' },
      { href: 'dashboard.html', label: 'User Dashboard', group: 'Passenger Account' },
      { href: 'maintenance.html', label: 'Signal Upgrade Status', group: 'Operations' },
      { href: '404.html', label: 'Track Switch 404 Lab', group: 'Operations' }
    ];

    const headerMount = document.getElementById('rc-header');
    if (headerMount && !headerMount.dataset.mounted) {
      headerMount.dataset.mounted = 'true';
      headerMount.innerHTML = `
        <header class="site-header" id="siteHeader">
          <div class="container nav-inner">
            <a href="index.html" class="brand-mark">
              <div class="brand-emblem">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 19h16"/>
                  <path d="M6 15h12l-1-9a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2l-1 9Z"/>
                  <path d="M8 10h8"/>
                  <circle cx="9" cy="13" r="0.8" fill="currentColor"/>
                  <circle cx="15" cy="13" r="0.8" fill="currentColor"/>
                  <path d="m8 19-2 3M16 19l2 3"/>
                </svg>
              </div>
              <div class="brand-text">
                <span class="brand-title">RailConnect</span>
                <span class="brand-sub">Grand Express &amp; Metro</span>
              </div>
            </a>

            <nav class="nav-links" aria-label="Primary Navigation">
              ${navItems
                .map((item) => {
                  const active = page === item.href ? 'is-active' : '';
                  const badge =
                    typeof item.count === 'number'
                      ? `<span class="nav-count-pill" id="navBookingCount">${item.count}</span>`
                      : '';
                  return `<a href="${item.href}" class="nav-link ${active}">${item.label}${badge}</a>`;
                })
                .join('')}
            </nav>

            <div class="nav-actions">
              <div class="nav-account-wrap">
                <button type="button" class="nav-account-btn" id="navAccountBtn" aria-haspopup="true" aria-expanded="false" aria-controls="accountDropdown" aria-label="Open passenger account menu" title="Passenger Account">
                  ${authUser
                    ? `<span>${escapeHTML(getAccountInitials(authUser))}</span>`
                    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.4"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/></svg>`}
                </button>
                <div class="account-dropdown" id="accountDropdown" role="menu" aria-labelledby="navAccountBtn">
                  ${authUser
                    ? `<div class="account-dropdown-user">
                        <span class="account-dropdown-avatar">${escapeHTML(getAccountInitials(authUser))}</span>
                        <div style="min-width:0;">
                          <div class="account-dropdown-name">${escapeHTML(authUser.name || 'RailConnect Passenger')}</div>
                          <div class="account-dropdown-meta">${escapeHTML(authUser.email || ('Signed in via ' + (authUser.provider || 'RailConnect')))}</div>
                        </div>
                      </div>
                      <div class="account-dropdown-divider"></div>`
                    : ''}
                  <a href="login.html" class="account-menu-item" role="menuitem">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h5v18h-5"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/></svg>
                    <span>Login</span>
                    <svg class="account-menu-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </a>
                  <a href="dashboard.html" class="account-menu-item" role="menuitem">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
                    <span>User Dashboard</span>
                    <svg class="account-menu-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </a>
                  <a href="admin.html" class="account-menu-item" role="menuitem">
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 20 6v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
                    <span>Admin Dashboard</span>
                    <svg class="account-menu-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                  </a>
                </div>
              </div>
              <button type="button" class="theme-toggle" id="themeToggleBtn" aria-label="Toggle Dark or Light Theme">
                ${getThemeIconSVG(currentTheme)}
              </button>
              <a href="booking.html" class="btn btn-primary btn-sm btn-book-nav" data-magnetic>
                <span>Book Ticket</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </a>
              <button type="button" class="nav-mobile-toggle" id="mobileMenuBtn" aria-label="Open Navigation Menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
              </button>
            </div>
          </div>
        </header>

        <div class="mobile-drawer" id="mobileDrawer" aria-hidden="true" data-lenis-prevent>
          <div>
            <div class="mobile-drawer-head">
              <div class="eyebrow eyebrow--gold">Grand Corridor Menu</div>
              <button type="button" class="mobile-drawer-close" id="mobileDrawerClose" aria-label="Close Navigation Menu">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
              </button>
            </div>
            <div class="mobile-drawer-links">
              ${navItems
                .map((item, index) => {
                  const active = page === item.href ? 'is-active' : '';
                  const badge =
                    typeof item.count === 'number'
                      ? `<span class="nav-count-pill" id="drawerBookingCount">${item.count}</span>`
                      : '';
                  const num = String(index + 1).padStart(2, '0');
                  return `<a href="${item.href}" class="mobile-drawer-link ${active}"><span>${item.label}${badge}</span><span>${num}</span></a>`;
                })
                .join('\n              ')}
            </div>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;padding-top:24px;">
            <a href="booking.html" class="btn btn-primary" style="flex:1">Reserve Seat</a>
            <a href="${authUser ? 'dashboard.html' : 'login.html'}" class="btn btn-ghost" style="flex:1">${authUser ? 'My Dashboard' : 'Sign In'}</a>
          </div>
        </div>
      `;
    }

    // 5. Kinetic Marquee Strip Builder for [data-marquee-mount]
    document.querySelectorAll('[data-marquee-mount]').forEach((mount) => {
      if (mount.dataset.mounted) return;
      mount.dataset.mounted = '1';
      mount.innerHTML = createMarqueeHTML();
    });

    // 6. Footer (Midnight Pullman Obsidian)
    const footerMount = document.getElementById('rc-footer');
    if (footerMount && !footerMount.dataset.mounted) {
      footerMount.dataset.mounted = 'true';
      const footerGroups = [];
      navItems
        .map((item) => ({ href: item.href, label: item.footerLabel || item.label, group: item.group }))
        .concat(footerExtraLinks)
        .forEach((link) => {
          let group = footerGroups.find((g) => g.title === link.group);
          if (!group) {
            group = { title: link.group, links: [] };
            footerGroups.push(group);
          }
          group.links.push(link);
        });
      const footerColumnsHTML = footerGroups
        .map(
          (group) => `
              <div>
                <div class="footer-col-title">${group.title}</div>
                <div class="footer-links">
                  ${group.links.map((link) => `<a href="${link.href}">${link.label}</a>`).join('\n                  ')}
                </div>
              </div>`
        )
        .join('');
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <a href="index.html" class="brand-mark" style="margin-bottom:16px;">
                  <div class="brand-emblem">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M4 19h16"/><path d="M6 15h12l-1-9a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2l-1 9Z"/><path d="M8 10h8"/></svg>
                  </div>
                  <div class="brand-text">
                    <span class="brand-title">RailConnect</span>
                    <span class="brand-sub" style="color:var(--obsidian-muted);">Grand Express &amp; Metro</span>
                  </div>
                </a>
                <p class="text-muted" style="font-size:0.9rem;max-width:34ch;line-height:1.68;">
                  Curating seamless long-distance heritage rail and high-frequency urban metro journeys across Southern India’s flagship corridors.
                </p>
                <div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap;">
                  <span class="badge badge--railway">Express Spine</span>
                  <span class="badge badge--metro" style="color:#34D399;background:rgba(52,211,153,0.14);">Metro Skywalk</span>
                </div>
              </div>

${footerColumnsHTML}
            </div>

            <div class="footer-bottom">
              <div>© 2026 RailConnect Transit Systems • Southern Heritage &amp; Metro Authority</div>
              <div class="font-mono"><span class="live-pulse-dot" style="display:inline-block;margin-right:8px;vertical-align:middle;"></span>SYS-ONLINE // LOCALSTORE SYNC ACTIVE</div>
            </div>
          </div>
        </footer>
      `;
    }

    bindHeaderBehaviors();
  }

  function createMarqueeHTML() {
    const items = [
      { label: 'RC-12007 COROMANDEL SHATABDI • MAS → SBC • 130 KM/H', metro: false },
      { label: 'RC-M01 AIRPORT EXPRESS METRO • EVERY 6 MINS • SKYWALK B2', metro: true },
      { label: 'RC-22601 NILGIRI HORIZON • HERITAGE PULLMAN SLEEPER', metro: false },
      { label: 'RC-M04 TECH CORRIDOR OMR • EMERALD VIADUCT RAPID LINE', metro: true },
      { label: 'RC-16105 COASTAL PROMENADE • BAY OF BENGAL LOUNGE', metro: false },
      { label: '100% ELECTRIFIED TRACTION • 82% CO₂ SAVED', metro: true }
    ];
    const row = items
      .map(
        (it) => `<span class="marquee-item"><span class="marquee-dot ${it.metro ? 'marquee-dot--metro' : ''}"></span><span>${it.label}</span></span>`
      )
      .join('');
    return `
      <div class="marquee-strip" aria-hidden="true">
        <div class="marquee-track">${row}${row}</div>
      </div>
    `;
  }

  function updateNavReservationBadge() {
    const value = String(getActiveBookingBadge());
    ['navBookingCount', 'drawerBookingCount'].forEach((id) => {
      const pill = document.getElementById(id);
      if (pill) pill.textContent = value;
    });
  }

  function bindHeaderBehaviors() {
    const header = document.getElementById('siteHeader');
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    const themeBtn = document.getElementById('themeToggleBtn');

    if (header) {
      const onScroll = () => {
        if (window.scrollY > 24) header.classList.add('is-scrolled');
        else header.classList.remove('is-scrolled');
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (mobileBtn && mobileDrawer) {
      const closeBtn = document.getElementById('mobileDrawerClose');
      const closeDrawer = () => {
        mobileDrawer.classList.remove('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };
      const openDrawer = () => {
        mobileDrawer.classList.add('is-open');
        mobileDrawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };
      mobileBtn.addEventListener('click', () => {
        if (mobileDrawer.classList.contains('is-open')) closeDrawer();
        else openDrawer();
      });
      if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) closeDrawer();
      });
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', (e) => toggleThemeWithWipe(e, themeBtn));
    }

    const accountBtn = document.getElementById('navAccountBtn');
    const accountDropdown = document.getElementById('accountDropdown');
    if (accountBtn && accountDropdown) {
      const setAccountOpen = (open) => {
        accountDropdown.classList.toggle('is-open', open);
        accountBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      };
      accountBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setAccountOpen(!accountDropdown.classList.contains('is-open'));
      });
      accountDropdown.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setAccountOpen(false));
      });
      document.addEventListener('click', (e) => {
        if (!accountDropdown.contains(e.target) && !accountBtn.contains(e.target)) {
          setAccountOpen(false);
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && accountDropdown.classList.contains('is-open')) {
          setAccountOpen(false);
          accountBtn.focus();
        }
      });
    }
  }

  // Circular Clip-Path Theme Toggle Transition
  function toggleThemeWithWipe(event, btnEl) {
    const current = Data ? Data.getTheme() : 'light';
    const next = current === 'light' ? 'dark' : 'light';
    const rect = btnEl.getBoundingClientRect();
    const x = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
    const y = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const applyTheme = () => {
      if (Data) Data.setTheme(next);
      else document.documentElement.setAttribute('data-theme', next);
      btnEl.innerHTML = getThemeIconSVG(next);
      window.dispatchEvent(new CustomEvent('rc:themechange', { detail: { theme: next } }));
    };

    if (typeof document.startViewTransition === 'function') {
      const vt = document.startViewTransition(() => {
        applyTheme();
      });
      vt.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${maxR}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 740,
            easing: 'cubic-bezier(0.77, 0, 0.175, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(() => {});
    } else {
      const overlay = document.createElement('div');
      overlay.className = 'theme-wipe-fallback';
      overlay.style.background = next === 'dark' ? '#0F0E0C' : '#F3EFEA';
      overlay.style.setProperty('--wipe-x', x + 'px');
      overlay.style.setProperty('--wipe-y', y + 'px');
      document.body.appendChild(overlay);
      requestAnimationFrame(() => {
        overlay.style.clipPath = `circle(${maxR}px at ${x}px ${y}px)`;
      });
      setTimeout(() => {
        applyTheme();
        overlay.style.opacity = '0';
        setTimeout(() => overlay.remove(), 360);
      }, 420);
    }
  }

  // Split Espresso-and-Brass Shutter Page Transition
  function initShutterTransitions() {
    const overlay = document.querySelector('.shutter-overlay');
    if (!overlay) return;
    const topC = overlay.querySelector('.shutter-curtain--top');
    const botC = overlay.querySelector('.shutter-curtain--bottom');
    const hud = overlay.querySelector('.shutter-track-hud');
    const fill = overlay.querySelector('.shutter-rail-fill');
    const loco = overlay.querySelector('.shutter-loco-dot');

    const entering = sessionStorage.getItem('rc_shutter_entering');
    if (entering === '1' && global.gsap) {
      sessionStorage.removeItem('rc_shutter_entering');
      gsap.set([topC, botC], { scaleY: 1 });
      gsap.set(hud, { opacity: 1 });
      gsap.set(fill, { width: '100%' });
      gsap.set(loco, { left: '100%' });

      const tl = gsap.timeline();
      tl.to(hud, { opacity: 0, duration: 0.22, ease: 'power2.out' })
        .to([topC, botC], {
          scaleY: 0,
          duration: 0.58,
          ease: 'power4.inOut'
        }, '-=0.08');
    }

    const resetShutterOverlay = () => {
      overlay.classList.remove('is-active');
      if (global.gsap) {
        gsap.killTweensOf([topC, botC, hud, fill, loco]);
        gsap.set([topC, botC], { scaleY: 0 });
        gsap.set(hud, { opacity: 0 });
        gsap.set(fill, { width: '0%' });
        gsap.set(loco, { left: '0%' });
      } else {
        [topC, botC].forEach((layer) => {
          if (layer) layer.style.transform = 'scaleY(0)';
        });
        if (hud) hud.style.opacity = '0';
        if (fill) fill.style.width = '0%';
        if (loco) loco.style.left = '0%';
      }
      try {
        sessionStorage.removeItem('rc_shutter_entering');
      } catch (e) {}
    };

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) resetShutterOverlay();
    });
    window.addEventListener('popstate', resetShutterOverlay);

    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('javascript:') ||
        link.target === '_blank' ||
        link.hasAttribute('data-no-shutter') ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }

      const isExternal = href.startsWith('http') && !href.startsWith(window.location.origin);
      if (isExternal) return;

      e.preventDefault();
      navigateWithShutter(href);
    });
  }

  function navigateWithShutter(href) {
    const overlay = document.querySelector('.shutter-overlay');
    if (!overlay || !global.gsap) {
      window.location.href = href;
      return;
    }

    const topC = overlay.querySelector('.shutter-curtain--top');
    const botC = overlay.querySelector('.shutter-curtain--bottom');
    const hud = overlay.querySelector('.shutter-track-hud');
    const fill = overlay.querySelector('.shutter-rail-fill');
    const loco = overlay.querySelector('.shutter-loco-dot');

    overlay.classList.add('is-active');
    sessionStorage.setItem('rc_shutter_entering', '1');

    gsap.set([topC, botC], { scaleY: 0 });
    gsap.set(hud, { opacity: 0 });
    gsap.set(fill, { width: '0%' });
    gsap.set(loco, { left: '0%' });

    const tl = gsap.timeline({
      onComplete: () => {
        window.location.href = href;
      }
    });

    tl.to([topC, botC], {
      scaleY: 1,
      duration: 0.42,
      ease: 'power4.inOut'
    })
      .to(hud, { opacity: 1, duration: 0.16 }, '-=0.14')
      .to(fill, { width: '100%', duration: 0.4, ease: 'power2.inOut' }, '-=0.05')
      .to(loco, { left: '100%', duration: 0.4, ease: 'power2.inOut' }, '<');
  }

  // Smooth Scrolling + GSAP ScrollTrigger + SplitType + Marquees + Spotlights
  function initMotionEngine() {
    if (global.gsap && global.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (global.Lenis && !lenisInstance) {
      lenisInstance = new Lenis({
        duration: 1.15,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true
      });

      if (global.ScrollTrigger) {
        lenisInstance.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    }

    initSplitReveals();
    initMarquees();
    initSpotlightCards();

    if (global.gsap && global.ScrollTrigger) {
      gsap.utils.toArray('.reveal-up').forEach((el, idx) => {
        gsap.from(el, {
          y: 36,
          opacity: 0,
          duration: 0.85,
          delay: (idx % 3) * 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true
          }
        });
      });

      gsap.utils.toArray('[data-parallax]').forEach((el) => {
        const amt = parseFloat(el.dataset.parallax || '14');
        gsap.fromTo(
          el,
          { yPercent: -amt / 2 },
          {
            yPercent: amt / 2,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1
            }
          }
        );
      });

      gsap.utils.toArray('[data-count-to]').forEach((el) => {
        const target = parseFloat(el.dataset.countTo || '0');
        const prefix = el.dataset.countPrefix || '';
        const suffix = el.dataset.countSuffix || '';
        const state = { val: 0 };
        gsap.to(state, {
          val: target,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true
          },
          onUpdate: () => {
            el.textContent = prefix + Math.round(state.val).toLocaleString('en-IN') + suffix;
          }
        });
      });
    }

    initSVGPathDraw();
    initMagneticCursor();
    initTiltCards();
  }

  function initMarquees() {
    if (!global.gsap) return;
    document.querySelectorAll('.marquee-track').forEach((track) => {
      if (track.dataset.marqueeBound) return;
      track.dataset.marqueeBound = '1';
      const tween = gsap.to(track, {
        xPercent: -50,
        repeat: -1,
        duration: 28,
        ease: 'none'
      });
      track.parentElement.addEventListener('mouseenter', () => gsap.to(tween, { timeScale: 0.25, duration: 0.4 }));
      track.parentElement.addEventListener('mouseleave', () => gsap.to(tween, { timeScale: 1, duration: 0.4 }));
    });
  }

  function initSpotlightCards(scope = document) {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    scope.querySelectorAll('.surface-card, .ticket-stub-result').forEach((card) => {
      if (card.dataset.spotBound) return;
      card.dataset.spotBound = '1';
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
      }, { passive: true });
    });
  }

  function initSplitReveals() {
    if (!global.gsap) return;
    const targets = document.querySelectorAll('[data-split]');
    targets.forEach((el) => {
      if (el.dataset.splitDone) return;
      el.dataset.splitDone = '1';

      if (global.SplitType) {
        const split = new SplitType(el, { types: 'lines' });
        if (split.lines && split.lines.length) {
          split.lines.forEach((line) => {
            const mask = document.createElement('span');
            mask.className = 'line-mask';
            const inner = document.createElement('span');
            inner.className = 'line-inner';
            inner.innerHTML = line.innerHTML;
            line.innerHTML = '';
            mask.appendChild(inner);
            line.appendChild(mask);
          });
          const inners = el.querySelectorAll('.line-inner');
          const mode = el.dataset.split;
          if (mode === 'hero') {
            gsap.from(inners, {
              yPercent: 112,
              opacity: 0,
              duration: 1.05,
              stagger: 0.09,
              ease: 'power4.out',
              delay: 0.06,
              clearProps: 'transform,opacity'
            });
          } else if (global.ScrollTrigger) {
            gsap.from(inners, {
              yPercent: 112,
              opacity: 0,
              duration: 0.95,
              stagger: 0.08,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 89%',
                once: true
              }
            });
          }
          return;
        }
      }

      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    });
  }

  function initSVGPathDraw(scope = document) {
    if (!global.gsap) return;
    const paths = scope.querySelectorAll('.draw-path');
    paths.forEach((p, idx) => {
      try {
        const len = p.getTotalLength();
        p.style.strokeDasharray = String(len);
        p.style.strokeDashoffset = String(len);

        const triggerEl = p.closest('svg') || p;
        const immediate = p.dataset.drawImmediate === 'true';

        if (immediate || !global.ScrollTrigger) {
          gsap.to(p, {
            strokeDashoffset: 0,
            duration: 1.75,
            delay: idx * 0.14,
            ease: 'power2.inOut'
          });
        } else {
          gsap.to(p, {
            strokeDashoffset: 0,
            duration: 1.9,
            delay: idx * 0.12,
            ease: 'power2.inOut',
            scrollTrigger: {
              trigger: triggerEl,
              start: 'top 86%',
              once: true
            }
          });
        }
      } catch (err) {
        /* Safe fallback */
      }
    });
  }

  function initMagneticCursor() {
    const cursor = document.querySelector('.rc-cursor');
    if (!cursor || !global.gsap) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const ring = cursor.querySelector('.rc-cursor-ring');
    const dot = cursor.querySelector('.rc-cursor-dot');
    const label = cursor.querySelector('.rc-cursor-label');

    const xRing = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const yRing = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });
    const xDot = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power2.out' });
    const yDot = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power2.out' });

    window.addEventListener('mousemove', (e) => {
      xRing(e.clientX);
      yRing(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);
    }, { passive: true });

    cursor.classList.remove('is-pill');
    if (label) label.textContent = '';

    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = '1';
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.24;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.24;
        gsap.to(btn, { x: dx, y: dy, duration: 0.35, ease: 'power2.out' });
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  function initTiltCards(scope = document) {
    initSpotlightCards(scope);
    if (!global.gsap) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    scope.querySelectorAll('[data-tilt-card]').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const rx = (e.clientX - rect.left) / rect.width;
        const ry = (e.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', (rx * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (ry * 100).toFixed(1) + '%');
        const tiltY = (rx - 0.5) * 9;
        const tiltX = (0.5 - ry) * 8;
        gsap.to(card, {
          rotateX: tiltX,
          rotateY: tiltY,
          duration: 0.45,
          ease: 'power2.out',
          transformPerspective: 1100
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, {
          rotateX: 0,
          rotateY: 0,
          duration: 0.65,
          ease: 'power3.out'
        });
      });
    });
  }

  // Reusable 3D Perforated Boarding Pass with Slide-to-Tear Rail
  function createBoardingPassHTML(res, options = {}) {
    const fromSt = Data.getStation(res.from);
    const toSt = Data.getStation(res.to);
    const qrSVG = Data.generateQRSVG(`${res.pnr}|${res.routeNumber}|${res.from}-${res.to}`, 88);
    const isMetro = res.mode === 'metro';
    const isTorn = Boolean(res.checkedIn);
    const interactive = options.interactive !== false;
    const passengerMain = (res.passengers && res.passengers[0] && res.passengers[0].name) || 'Distinguished Guest';
    const paxCount = (res.passengers && res.passengers.length) || (res.seats ? res.seats.length : 1);

    return `
      <div class="pass-stage">
        <div class="boarding-pass-shell ${isTorn ? 'is-torn' : ''}" data-tilt-card data-pnr="${res.pnr}">
          <div class="boarding-pass-face">
            <div class="pass-main">
              <div class="foil-shimmer"></div>
              <div class="flex-between" style="margin-bottom:18px;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span class="badge ${isMetro ? 'badge--metro' : 'badge--railway'}">${isMetro ? 'Rapid Metro Pass' : 'Grand Express Pass'}</span>
                  <span class="font-mono" style="font-size:0.78rem;color:var(--ink-muted);">${res.routeNumber}</span>
                </div>
                <div class="checked-in-stamp">✓ BOARDED / CHECKED IN</div>
              </div>

              <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center;margin-bottom:20px;">
                <div>
                  <div class="font-mono" style="font-size:2.1rem;font-weight:700;line-height:1;">${res.from}</div>
                  <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:4px;">${fromSt.name}</div>
                  <div class="font-mono" style="font-size:0.86rem;color:var(--accent-primary);margin-top:4px;">DEP ${res.dep}</div>
                </div>
                <div style="text-align:center;min-width:96px;">
                  <div class="font-mono" style="font-size:0.7rem;color:var(--ink-muted);">${res.routeName}</div>
                  <svg width="102" height="22" viewBox="0 0 102 22" style="margin:6px auto;">
                    <line x1="6" y1="11" x2="94" y2="11" stroke="var(--accent-gold)" stroke-width="1.6" stroke-dasharray="4 3"/>
                    <circle cx="6" cy="11" r="3.8" fill="var(--accent-primary)"/>
                    <polygon points="90,7 98,11 90,15" fill="var(--accent-secondary)"/>
                  </svg>
                  <div class="font-mono" style="font-size:0.72rem;color:var(--ink-muted);">${res.date}</div>
                </div>
                <div style="text-align:right;">
                  <div class="font-mono" style="font-size:2.1rem;font-weight:700;line-height:1;">${res.to}</div>
                  <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:4px;">${toSt.name}</div>
                  <div class="font-mono" style="font-size:0.86rem;color:var(--accent-secondary);margin-top:4px;">ARR ${res.arr}</div>
                </div>
              </div>

              <div class="pass-meta-grid">
                <div>
                  <div class="field-label">Traveler</div>
                  <div style="font-weight:600;font-size:0.88rem;">${passengerMain}${paxCount > 1 ? ` +${paxCount - 1}` : ''}</div>
                </div>
                <div>
                  <div class="field-label">Class / Coach</div>
                  <div class="font-mono" style="font-size:0.88rem;font-weight:600;">${res.classCode} • ${res.coach || 'A1'}</div>
                </div>
                <div>
                  <div class="field-label">Seat(s)</div>
                  <div class="font-mono" style="font-size:0.88rem;font-weight:700;color:var(--accent-primary);">${(res.seats || ['S-04']).join(', ')}</div>
                </div>
                <div>
                  <div class="field-label">Fare Paid</div>
                  <div class="font-mono" style="font-size:0.88rem;font-weight:700;">${Data.formatCurrency(res.totalFare)}</div>
                </div>
              </div>

              ${
                interactive
                  ? `<div class="no-print tear-slider-wrap">
                      <div class="tear-range-box">
                        <span class="tear-range-label">${isTorn ? '✓ STUB DETACHED • BOARDED' : 'SLIDE TO TEAR STUB &amp; CHECK-IN →'}</span>
                        <input type="range" min="0" max="100" value="${isTorn ? 100 : 0}" class="tear-range-input js-tear-slider" data-pnr="${res.pnr}" aria-label="Slide to tear stub and check in" />
                      </div>
                      <button type="button" class="btn btn-primary btn-sm js-tear-stub" data-pnr="${res.pnr}">
                        ${isTorn ? '✓ Checked In' : '✂ Tear Stub'}
                      </button>
                      <button type="button" class="btn btn-outline btn-sm js-flip-pass">
                        ↻ Flip Telemetry
                      </button>
                    </div>`
                  : ''
              }
            </div>

            <div class="pass-stub">
              <div>
                <div class="field-label">PNR Reference</div>
                <div class="font-mono" style="font-size:1.2rem;font-weight:700;letter-spacing:0.06em;color:var(--accent-gold);margin-top:3px;">${res.pnr}</div>
              </div>
              <div style="margin:14px auto;padding:9px;background:#FFFFFF;color:#181614;border-radius:12px;border:1px solid rgba(229,185,118,0.4);">
                ${qrSVG}
              </div>
              <div>
                <div class="font-mono" style="font-size:0.72rem;color:var(--obsidian-muted);">QUOTA: ${(res.quota || 'General').toUpperCase()}</div>
                <div class="font-mono" style="font-size:0.72rem;color:#34D399;margin-top:2px;">STATUS: ${(res.status || 'Upcoming').toUpperCase()}</div>
              </div>
            </div>
          </div>

          <div class="boarding-pass-face boarding-pass-back">
            <div class="flex-between" style="margin-bottom:18px;">
              <div>
                <div class="eyebrow eyebrow--gold">Back-of-Pass Telemetry</div>
                <h4 class="display-sm" style="margin-top:4px;">${res.routeName} — Salon Dossier</h4>
              </div>
              <button type="button" class="btn btn-outline btn-sm js-flip-pass">↺ Front Pass</button>
            </div>
            <div class="grid-3" style="gap:16px;">
              <div style="padding:16px;border-radius:14px;border:1px solid rgba(229,185,118,0.22);background:rgba(255,255,255,0.04);">
                <div class="field-label" style="color:var(--obsidian-muted);">Skywalk Access</div>
                <p style="font-size:0.84rem;margin-top:6px;color:var(--obsidian-ink);">${fromSt.skywalk || 'Priority Concourse Gate'}</p>
              </div>
              <div style="padding:16px;border-radius:14px;border:1px solid rgba(229,185,118,0.22);background:rgba(255,255,255,0.04);">
                <div class="field-label" style="color:var(--obsidian-muted);">Carbon Saved vs Air</div>
                <div class="font-mono" style="font-size:1.35rem;font-weight:700;color:#34D399;margin-top:6px;">82.4% CO₂↓</div>
                <p style="font-size:0.78rem;color:var(--obsidian-muted);margin-top:2px;">Electrified regenerative traction</p>
              </div>
              <div style="padding:16px;border-radius:14px;border:1px solid rgba(229,185,118,0.22);background:rgba(255,255,255,0.04);">
                <div class="field-label" style="color:var(--obsidian-muted);">Concierge Line</div>
                <div class="font-mono" style="font-size:0.95rem;margin-top:6px;color:var(--accent-gold);">1800-RAIL-LUX</div>
                <p style="font-size:0.78rem;color:var(--obsidian-muted);margin-top:4px;">PNR ${res.pnr} priority lounge pass</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function applyTearState(shell, pnr, willTear, onTearCallback) {
    shell.classList.toggle('is-torn', willTear);
    const btn = shell.querySelector('.js-tear-stub');
    const slider = shell.querySelector('.js-tear-slider');
    const label = shell.querySelector('.tear-range-label');
    if (btn) btn.innerHTML = willTear ? '✓ Checked In' : '✂ Tear Stub';
    if (slider) slider.value = willTear ? 100 : 0;
    if (label) label.textContent = willTear ? '✓ STUB DETACHED • BOARDED' : 'SLIDE TO TEAR STUB & CHECK-IN →';

    if (Data && pnr && pnr !== 'RC-PREVIEW') {
      Data.toggleCheckInReservation(pnr, willTear);
    }
    showToast(
      willTear
        ? `Pass ${pnr} stub perforated — Priority Boarding Active!`
        : `Check-in reversed for pass ${pnr}.`,
      willTear ? '✓' : '↺'
    );
    if (typeof onTearCallback === 'function') onTearCallback(pnr, willTear);
  }

  function bindBoardingPassInteractions(container = document, onTearCallback = null) {
    initTiltCards(container);

    container.querySelectorAll('.js-flip-pass').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shell = btn.closest('.boarding-pass-shell');
        if (shell) shell.classList.toggle('is-flipped');
      });
    });

    container.querySelectorAll('.js-tear-stub').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const shell = btn.closest('.boarding-pass-shell');
        if (!shell) return;
        const willTear = !shell.classList.contains('is-torn');
        applyTearState(shell, btn.dataset.pnr, willTear, onTearCallback);
      });
    });

    container.querySelectorAll('.js-tear-slider').forEach((slider) => {
      if (slider.dataset.bound) return;
      slider.dataset.bound = '1';
      slider.addEventListener('input', () => {
        const shell = slider.closest('.boarding-pass-shell');
        const stub = shell && shell.querySelector('.pass-stub');
        const val = Number(slider.value);
        if (stub && val < 84) {
          stub.style.transform = `translate(${(val / 100) * 18}px, ${(val / 100) * 10}px) rotate(${(val / 100) * 4.5}deg)`;
        }
      });
      slider.addEventListener('change', () => {
        const shell = slider.closest('.boarding-pass-shell');
        const stub = shell && shell.querySelector('.pass-stub');
        if (stub) stub.style.transform = '';
        const val = Number(slider.value);
        if (val >= 82) {
          applyTearState(shell, slider.dataset.pnr, true, onTearCallback);
        } else if (val <= 15 && shell.classList.contains('is-torn')) {
          applyTearState(shell, slider.dataset.pnr, false, onTearCallback);
        } else {
          slider.value = shell.classList.contains('is-torn') ? 100 : 0;
        }
      });
    });
  }

  function animateValue(el, to, prefix = '', suffix = '') {
    if (!el) return;
    if (!global.gsap) {
      el.textContent = prefix + Math.round(to).toLocaleString('en-IN') + suffix;
      return;
    }
    const from = parseFloat((el.textContent || '0').replace(/[^0-9.]/g, '')) || 0;
    const obj = { val: from };
    gsap.to(obj, {
      val: to,
      duration: 0.65,
      ease: 'power2.out',
      onUpdate: () => {
        el.textContent = prefix + Math.round(obj.val).toLocaleString('en-IN') + suffix;
      }
    });
  }

  function bootstrap() {
    injectSharedChrome();
    initShutterTransitions();
    initMotionEngine();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

  global.RailConnectApp = {
    showToast,
    navigateWithShutter,
    initSVGPathDraw,
    initTiltCards,
    initSpotlightCards,
    initSplitReveals,
    updateNavReservationBadge,
    createBoardingPassHTML,
    bindBoardingPassInteractions,
    animateValue
  };
})(window);

