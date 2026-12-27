(function () {
  'use strict';

  var REPO = 'malvexplasma/Hop';
  var RELEASES_URL = 'https://github.com/' + REPO + '/releases';
  var API_LATEST = 'https://api.github.com/repos/' + REPO + '/releases/latest';
  var THEME_KEY = 'hop-theme';

  var THEME_COLORS = {
    dark: '#060606',
    light: '#F6F6F6',
  };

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
    document.documentElement.dataset.theme = next;

    var metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_COLORS[next]);
    }

    var toggle = document.getElementById('theme-toggle');
    var label = document.getElementById('theme-label');
    if (toggle) {
      var isDark = next === 'dark';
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
      label.textContent = next === 'dark' ? 'Dark' : 'Light';
    }

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (err) {}
    }
  }

  function initTheme() {
    var current =
      document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    applyTheme(current, false);

    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        var now =
          document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        applyTheme(now === 'dark' ? 'light' : 'dark', true);
      });
    }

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

  /* ── Platform Highlight ────────────────────────────────────────────────── */

  function highlightCurrentPlatform() {
    var ua = (navigator.userAgent || '').toLowerCase();
    var platform = null;

    if (ua.indexOf('android') !== -1) {
      platform = 'android';
    } else if (ua.indexOf('linux') !== -1 && ua.indexOf('cros') === -1) {
      platform = 'linux';
    }

    if (!platform) return;

    var card = document.querySelector(
      '.platform-card[data-platform="' + platform + '"]'
    );
    if (!card) return;

    card.classList.add('is-current');
    var pill = card.querySelector('.device-pill');
    if (pill) pill.hidden = false;
  }

  /* ── Copy Command Button ───────────────────────────────────────────────── */

  function initCopyCommand() {
    var btn = document.getElementById('copy-cmd');
    var cmd = document.getElementById('linux-cmd');
    var label = document.getElementById('copy-label');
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

  function formatBytes(bytes) {
    if (typeof bytes !== 'number' || !isFinite(bytes) || bytes <= 0) return '';
    var units = ['B', 'KB', 'MB', 'GB'];
    var idx = 0;
    var value = bytes;
    while (value >= 1024 && idx < units.length - 1) {
      value /= 1024;
      idx += 1;
    }
    return (value >= 10 || idx === 0 ? value.toFixed(0) : value.toFixed(1)) + ' ' + units[idx];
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

  function formatVersionTag(tag) {
    var clean = (tag || '').trim();
    if (!clean) return '';
    return /^\d/.test(clean) ? 'v' + clean : clean;
  }

  function hydrateRelease(release) {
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
      } else if (!linuxZip && name.indexOf('linux') !== -1 && name.endsWith('.zip')) {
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

    if (appimage) {
      var linuxCmd = document.getElementById('linux-cmd');
      if (linuxCmd && appimage.name) {
        linuxCmd.textContent =
          'chmod +x ' + appimage.name + ' && ./' + appimage.name;
      }
    }

    var bestApk = arm64 || universal || armv7 || fallbackApk;
    var heroBtn = document.getElementById('hero-apk-btn');
    var heroMeta = document.getElementById('hero-release-meta');

    if (bestApk && heroBtn) {
      heroBtn.href = bestApk.browser_download_url;
    }
    if (heroMeta) {
      var parts = [];
      if (tag) parts.push(tag);
      if (bestApk && bestApk.name) parts.push(bestApk.name);
      if (bestApk) {
        var bestSize = formatBytes(bestApk.size);
        if (bestSize) parts.push(bestSize);
      }
      if (parts.length) {
        heroMeta.textContent = parts.join(' \u00B7 ');
      }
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
      'hero-apk-btn',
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

  initTheme();
  highlightCurrentPlatform();
  initCopyCommand();
  loadLatestRelease();
})();
