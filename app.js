(function () {
  'use strict';

  var REPO = 'malvexplasma/Hop';
  var RELEASES_URL = 'https://github.com/' + REPO + '/releases';
  var LATEST_DOWNLOAD_BASE = RELEASES_URL + '/latest/download/';
  var API_LATEST = 'https://api.github.com/repos/' + REPO + '/releases/latest';
  var THEME_KEY = 'hop-theme';

  var THEME_COLORS = {
    dark: '#060606',
    light: '#F6F6F6',
  };

  var POPUP_STATES = {
    progress: {
      src: './assets/popup-progress-dark.png',
      tone: 'dark',
      alt: 'Hop mini popup showing live 35.2 MB/s transfer progress',
      caption:
        'Live transfer fill with speed pill \u2014 668.3 MB of 836.7 MB at 35.2 MB/s.',
      width: 368,
      height: 94,
    },
    incoming: {
      src: './assets/popup-incoming-light.png',
      tone: 'light',
      alt: 'Hop mini popup showing incoming file prompt with Accept and Decline buttons',
      caption:
        'Instant incoming prompt \u2014 accept or decline straight from the floating card.',
      width: 368,
      height: 132,
    },
    clipboard: {
      src: './assets/popup-clipboard-light.png',
      tone: 'light',
      alt: 'Hop mini popup showing clipboard snippet from OnePlus with Copy button',
      caption:
        'Incoming clipboard snippets appear with one-click Copy and sender verification.',
      width: 368,
      height: 132,
    },
    'low-storage': {
      src: './assets/popup-low-storage-dark.png',
      tone: 'dark',
      alt: 'Hop mini popup showing low storage warning before receiving a large ISO file',
      caption:
        'Low-storage guard checks free disk space before accepting multi-GB transfers.',
      width: 368,
      height: 132,
    },
  };

  var ROUTE_STATES = {
    wifi: {
      badge: 'LAN',
      method: 'UDP broadcast \u00B7 port 45454',
      security: 'TLS \u00B7 Pinned fingerprint',
      desc: 'Peers appear automatically on your home or office Wi-Fi and stream directly device-to-device over encrypted TCP.',
    },
    usb: {
      badge: 'USB',
      method: 'Android Open Accessory (AOA)',
      security: 'Direct cable \u00B7 Offline',
      desc: 'Plug in a USB cable for rock-solid wired transfers without Wi-Fi or mobile hotspot setup.',
    },
    'locked-down': {
      badge: 'QR / Sweep',
      method: 'QR bootstrap & /24 subnet sweep',
      security: 'TLS \u00B7 Fingerprint verified',
      desc: 'On networks that block broadcasts, scan a peer\u2019s QR code or sweep your local /24 subnet to connect over unicast TCP.',
    },
  };

  var detectedPlatform = detectPlatform();
  var resolvedRelease = null;

  /* ── OS Detection ──────────────────────────────────────────────────────── */

  function detectPlatform() {
    var ua = (navigator.userAgent || '').toLowerCase();
    if (ua.indexOf('android') !== -1) return 'android';
    if (ua.indexOf('linux') !== -1 && ua.indexOf('cros') === -1) return 'linux';
    return 'other';
  }

  /* ── Theme Controller ──────────────────────────────────────────────────── */

  function getStoredTheme() {
    try {
      var value = localStorage.getItem(THEME_KEY);
      return value === 'dark' || value === 'light' ? value : null;
    } catch (err) {
      return null;
    }
  }

  function applyTheme(theme, persist) {
    var next = theme === 'light' ? 'light' : 'dark';
    var isDark = next === 'dark';
    document.documentElement.dataset.theme = next;

    var metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[next]);
    }

    var toggle = document.getElementById('theme-toggle');
    var label = document.getElementById('theme-label');
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(isDark));
      toggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
      toggle.setAttribute(
        'title',
        isDark ? 'Switch to light mode' : 'Switch to dark mode'
      );
    }
    if (label) {
      label.textContent = isDark ? 'Dark' : 'Light';
    }

    var showcaseLabel = document.getElementById('showcase-theme-label');
    if (showcaseLabel) {
      showcaseLabel.textContent = isDark
        ? 'Preview Light theme'
        : 'Preview Dark theme';
    }

    var bentoLabel = document.getElementById('bento-theme-label');
    if (bentoLabel) {
      bentoLabel.textContent = isDark
        ? 'Switch to Light theme'
        : 'Switch to Dark theme';
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) {}
    }
  }

  function toggleTheme() {
    var now =
      document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(now === 'dark' ? 'light' : 'dark', true);
  }

  function initTheme() {
    var current =
      document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(current, false);

    ['theme-toggle', 'showcase-theme-btn', 'bento-theme-btn'].forEach(
      function (id) {
        var btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', toggleTheme);
      }
    );

    if (window.matchMedia) {
      var media = window.matchMedia('(prefers-color-scheme: dark)');
      var onChange = function (e) {
        if (!getStoredTheme()) {
          applyTheme(e.matches ? 'dark' : 'light', false);
        }
      };
      if (typeof media.addEventListener === 'function') {
        media.addEventListener('change', onChange);
      } else if (typeof media.addListener === 'function') {
        media.addListener(onChange);
      }
    }
  }

  /* ── Platform Highlight & Primary CTAs ─────────────────────────────────── */

  function updatePrimaryCtas(url, labelText, metaText) {
    ['hero-primary-btn', 'footer-primary-btn'].forEach(function (id) {
      var btn = document.getElementById(id);
      if (btn && url) btn.href = url;
    });
    ['hero-primary-label', 'footer-primary-label'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && labelText) el.textContent = labelText;
    });
    if (metaText) {
      var meta = document.getElementById('hero-release-meta');
      if (meta) meta.textContent = metaText;
    }
  }

  function initPlatformDefaults() {
    if (detectedPlatform === 'android' || detectedPlatform === 'linux') {
      var card = document.querySelector(
        '.platform-card[data-platform="' + detectedPlatform + '"]'
      );
      if (card) {
        card.classList.add('is-current');
        var pill = card.querySelector('.device-pill');
        if (pill) pill.hidden = false;
      }
    }

    if (detectedPlatform === 'linux') {
      updatePrimaryCtas(
        LATEST_DOWNLOAD_BASE + 'hop-x86_64.AppImage',
        'Download for Linux',
        'v0.9.0 \u00B7 hop-x86_64.AppImage \u00B7 Direct from GitHub Releases'
      );
      setGuideTab('linux');
    } else {
      updatePrimaryCtas(
        LATEST_DOWNLOAD_BASE + 'hop-arm64-v8a.apk',
        'Download Android APK',
        'v0.9.0 \u00B7 hop-arm64-v8a.apk \u00B7 Direct from GitHub Releases'
      );
      setGuideTab('android');
    }
  }

  /* ── Scroll-Spy Navigation ─────────────────────────────────────────────── */

  function initScrollSpy() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll('[data-nav-link]')
    );
    if (!links.length) return;

    var sections = links
      .map(function (link) {
        var id = link.getAttribute('data-nav-link');
        return document.getElementById(id);
      })
      .filter(Boolean);

    function setActive(id) {
      links.forEach(function (link) {
        var active = link.getAttribute('data-nav-link') === id;
        link.classList.toggle('is-active', active);
      });
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActive(entry.target.id);
            }
          });
        },
        { rootMargin: '-28% 0px -58% 0px', threshold: 0 }
      );
      sections.forEach(function (sec) {
        observer.observe(sec);
      });
    } else {
      window.addEventListener(
        'scroll',
        function () {
          var pos = window.scrollY + 180;
          var current = '';
          sections.forEach(function (sec) {
            if (sec.offsetTop <= pos) current = sec.id;
          });
          setActive(current);
        },
        { passive: true }
      );
    }
  }

  /* ── Interactive Mini Popup Switcher ───────────────────────────────────── */

  function initPopupSwitcher() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('[data-popup-tab]')
    );
    var stage = document.getElementById('popup-stage');
    var img = document.getElementById('popup-stage-img');
    var caption = document.getElementById('popup-stage-caption');
    if (!tabs.length || !stage || !img || !caption) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-popup-tab');
        var state = POPUP_STATES[key];
        if (!state) return;

        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });

        stage.setAttribute('data-stage-tone', state.tone);
        img.src = state.src;
        img.alt = state.alt;
        img.width = state.width;
        img.height = state.height;
        caption.textContent = state.caption;
      });
    });
  }

  /* ── Interactive Multi-Transport Route Explorer ────────────────────────── */

  function initRouteExplorer() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('[data-route-tab]')
    );
    var badge = document.getElementById('route-badge');
    var method = document.getElementById('route-method');
    var security = document.getElementById('route-security');
    var desc = document.getElementById('route-desc');
    if (!tabs.length || !badge || !method || !security || !desc) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-route-tab');
        var state = ROUTE_STATES[key];
        if (!state) return;

        tabs.forEach(function (other) {
          var active = other === tab;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-selected', String(active));
        });

        badge.textContent = state.badge;
        method.textContent = state.method;
        security.textContent = state.security;
        desc.textContent = state.desc;
      });
    });
  }

  /* ── Install Guide Tabs ────────────────────────────────────────────────── */

  function setGuideTab(platform) {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('[data-guide-tab]')
    );
    var androidPanel = document.getElementById('guide-android');
    var linuxPanel = document.getElementById('guide-linux');
    if (!tabs.length || !androidPanel || !linuxPanel) return;

    var target = platform === 'linux' ? 'linux' : 'android';
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-guide-tab') === target;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    androidPanel.hidden = target !== 'android';
    linuxPanel.hidden = target !== 'linux';
  }

  function initGuideTabs() {
    var tabs = Array.prototype.slice.call(
      document.querySelectorAll('[data-guide-tab]')
    );
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        setGuideTab(tab.getAttribute('data-guide-tab'));
      });
    });
  }

  /* ── Copy Command Buttons ──────────────────────────────────────────────── */

  function bindCopyButton(btnId, codeId, labelId) {
    var btn = document.getElementById(btnId);
    var cmd = document.getElementById(codeId);
    var label = document.getElementById(labelId);
    if (!btn || !cmd) return;

    var resetTimer = null;

    function showCopied() {
      btn.classList.add('is-copied');
      if (label) label.textContent = 'Copied';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        btn.classList.remove('is-copied');
        if (label) label.textContent = 'Copy';
      }, 1800);
    }

    btn.addEventListener('click', function () {
      var text = cmd.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(showCopied)
          .catch(function () {
            fallbackCopy(text, showCopied);
          });
      } else {
        fallbackCopy(text, showCopied);
      }
    });
  }

  function fallbackCopy(text, done) {
    try {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      done();
    } catch (err) {}
  }

  /* ── Formatting Helpers ────────────────────────────────────────────────── */

  function formatVersionTag(tag) {
    var clean = (tag || '').trim();
    if (!clean) return '';
    return /^\d/.test(clean) ? 'v' + clean : clean;
  }

  function formatBytes(bytes) {
    if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) return '';
    var units = ['B', 'KB', 'MB', 'GB'];
    var idx = 0;
    var value = bytes;
    while (value >= 1024 && idx < units.length - 1) {
      value /= 1024;
      idx += 1;
    }
    return (
      (value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)) +
      ' ' +
      units[idx]
    );
  }

  function formatDate(iso) {
    if (!iso) return '';
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    try {
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch (err) {
      return iso.slice(0, 10);
    }
  }

  function formatAssetMeta(asset, prefix) {
    var parts = [];
    if (prefix) parts.push(prefix);
    var size = formatBytes(asset.size);
    if (size) parts.push(size);
    if (typeof asset.download_count === 'number' && asset.download_count > 0) {
      parts.push(
        asset.download_count.toLocaleString() +
          (asset.download_count === 1 ? ' download' : ' downloads')
      );
    }
    return parts.join(' \u00B7 ');
  }

  /* ── GitHub Releases Hydration ─────────────────────────────────────────── */

  function setButtonToReleasesFallback(id) {
    var el = document.getElementById(id);
    if (el) el.href = RELEASES_URL;
  }

  function renderExtraAssets(assets) {
    var container = document.getElementById('extra-assets');
    var list = document.getElementById('extra-assets-list');
    if (!container || !list) return;

    while (list.firstChild) {
      list.removeChild(list.firstChild);
    }

    if (!assets.length) {
      container.hidden = true;
      return;
    }

    assets.forEach(function (asset) {
      var link = document.createElement('a');
      link.className = 'dl-row';
      link.href = asset.browser_download_url;

      var nameSpan = document.createElement('span');
      nameSpan.className = 'dl-row-label';
      nameSpan.textContent = asset.name;

      var metaSpan = document.createElement('span');
      metaSpan.className = 'dl-row-meta';
      metaSpan.textContent = formatAssetMeta(asset, '');

      link.appendChild(nameSpan);
      link.appendChild(metaSpan);
      list.appendChild(link);
    });

    container.hidden = false;
  }

  function hydrateRelease(release) {
    resolvedRelease = release;
    var tag = formatVersionTag(release.tag_name);
    var published = formatDate(release.published_at);

    var navVersion = document.getElementById('nav-version');
    if (navVersion && tag) {
      navVersion.textContent = tag;
      navVersion.hidden = false;
    }

    var releaseMeta = document.getElementById('release-meta');
    if (releaseMeta && (tag || published)) {
      releaseMeta.textContent = [tag, published].filter(Boolean).join(' \u00B7 ');
      releaseMeta.hidden = false;
    }

    var notesLink = document.getElementById('release-notes-link');
    if (notesLink && release.html_url) {
      notesLink.href = release.html_url;
    }

    var assets = Array.isArray(release.assets) ? release.assets : [];
    var used = new Set();

    var arm64 = null;
    var armv7 = null;
    var universal = null;
    var appimage = null;
    var linuxZip = null;
    var fallbackApk = null;

    assets.forEach(function (asset) {
      var name = (asset.name || '').toLowerCase();
      if (name.endsWith('.apk')) {
        if (!fallbackApk) fallbackApk = asset;
        if (!arm64 && name.indexOf('arm64') !== -1) {
          arm64 = asset;
        } else if (!armv7 && /(armeabi|armv7)/.test(name)) {
          armv7 = asset;
        } else if (!universal && name.indexOf('universal') !== -1) {
          universal = asset;
        }
      } else if (!appimage && name.endsWith('.appimage')) {
        appimage = asset;
      } else if (
        !linuxZip &&
        name.indexOf('linux') !== -1 &&
        name.endsWith('.zip')
      ) {
        linuxZip = asset;
      }
    });

    if (!arm64 && !armv7 && !universal && fallbackApk) {
      universal = fallbackApk;
    }

    var hasAnyApk = Boolean(arm64 || armv7 || universal);
    var hasAnyLinux = Boolean(appimage || linuxZip);

    function wire(btnId, metaId, asset, prefix, hideIfMissing, groupHasAny) {
      var btn = document.getElementById(btnId);
      var meta = document.getElementById(metaId);
      if (!btn) return;
      if (asset) {
        used.add(asset);
        btn.href = asset.browser_download_url;
        btn.hidden = false;
        if (meta) {
          meta.textContent = formatAssetMeta(asset, prefix);
        }
      } else if (hideIfMissing && groupHasAny) {
        btn.hidden = true;
      }
    }

    wire('dl-arm64', 'meta-arm64', arm64, 'Recommended', true, hasAnyApk);
    wire('dl-armv7', 'meta-armv7', armv7, '', true, hasAnyApk);
    wire('dl-universal', 'meta-universal', universal, '', true, hasAnyApk);
    wire('dl-appimage', 'meta-appimage', appimage, '', true, hasAnyLinux);
    wire('dl-linux-zip', 'meta-linux-zip', linuxZip, '', true, hasAnyLinux);

    if (appimage && appimage.name) {
      var cmdText = 'chmod +x ' + appimage.name + ' && ./' + appimage.name;
      ['linux-cmd', 'guide-linux-cmd'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = cmdText;
      });
    }

    var bestApk = arm64 || universal || armv7 || fallbackApk;
    var bestLinux = appimage || linuxZip;
    var primaryAsset =
      detectedPlatform === 'linux' && bestLinux ? bestLinux : bestApk;
    var primaryLabel =
      detectedPlatform === 'linux' && bestLinux
        ? 'Download for Linux'
        : 'Download Android APK';

    if (primaryAsset) {
      var metaParts = [];
      if (tag) metaParts.push(tag);
      if (primaryAsset.name) metaParts.push(primaryAsset.name);
      var size = formatBytes(primaryAsset.size);
      if (size) metaParts.push(size);
      updatePrimaryCtas(
        primaryAsset.browser_download_url,
        primaryLabel,
        metaParts.join(' \u00B7 ')
      );
    } else if (tag) {
      var fallbackMeta = document.getElementById('hero-release-meta');
      if (fallbackMeta) fallbackMeta.textContent = tag + ' \u00B7 GitHub Releases';
    }

    var remaining = assets.filter(function (asset) {
      return !used.has(asset);
    });
    renderExtraAssets(remaining);
  }

  function handleNoRelease() {
    var notice = document.getElementById('release-notice');
    if (notice) notice.hidden = false;

    [
      'hero-primary-btn',
      'footer-primary-btn',
      'dl-arm64',
      'dl-armv7',
      'dl-universal',
      'dl-appimage',
      'dl-linux-zip',
    ].forEach(setButtonToReleasesFallback);

    var heroMeta = document.getElementById('hero-release-meta');
    if (heroMeta) {
      heroMeta.textContent = 'Releases will appear here once published on GitHub';
    }
  }

  function loadLatestRelease() {
    if (typeof fetch !== 'function') return;

    fetch(API_LATEST, {
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then(function (response) {
        if (response.status === 404) {
          handleNoRelease();
          return null;
        }
        if (!response.ok) {
          return null;
        }
        return response.json();
      })
      .then(function (data) {
        if (data && typeof data === 'object') {
          hydrateRelease(data);
        }
      })
      .catch(function () {
        /* Keep static releases/latest/download fallback links intact. */
      });
  }

  /* ── Mobile Navigation Menu ────────────────────────────────────────────── */

  function initMobileMenu() {
    var btn = document.getElementById('mobile-menu-btn');
    var menu = document.getElementById('mobile-menu');
    var navWrap = document.querySelector('.nav-wrap');
    if (!btn || !menu) return;

    function setOpen(open) {
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
    }

    btn.addEventListener('click', function () {
      setOpen(menu.hidden);
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('click', function (e) {
      if (!menu.hidden && navWrap && !navWrap.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) {
        setOpen(false);
        btn.focus();
      }
    });

    if (window.matchMedia) {
      var desktop = window.matchMedia('(min-width: 881px)');
      var onChange = function (e) {
        if (e.matches) setOpen(false);
      };
      if (typeof desktop.addEventListener === 'function') {
        desktop.addEventListener('change', onChange);
      } else if (typeof desktop.addListener === 'function') {
        desktop.addListener(onChange);
      }
    }
  }

  initTheme();
  initMobileMenu();
  initPlatformDefaults();
  initScrollSpy();
  initPopupSwitcher();
  initRouteExplorer();
  initGuideTabs();
  bindCopyButton('copy-cmd', 'linux-cmd', 'copy-label');
  bindCopyButton('copy-guide-cmd', 'guide-linux-cmd', 'copy-guide-label');
  loadLatestRelease();
})();
