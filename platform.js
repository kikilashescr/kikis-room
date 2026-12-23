// Platform & iPadOS Safari helpers for Kiki's Room.
(() => {
  'use strict';

  const root = document.documentElement;
  let dragging = false;
  let layoutRaf = 0;

  function isTouchDevice() {
    return (
      'ontouchstart' in window ||
      (navigator.maxTouchPoints || 0) > 0 ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches)
    );
  }

  function isIPadSafari() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    const isIPad =
      /iPad/i.test(ua) ||
      (/Macintosh/i.test(ua) && (navigator.maxTouchPoints || 0) > 1) ||
      (platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1);
    if (!isIPad) return false;
    const isWebKit = /AppleWebKit/i.test(ua);
    const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua);
    return isWebKit && !isOtherBrowser;
  }

  function isStandalonePWA() {
    return (
      window.navigator.standalone === true ||
      (typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches)
    );
  }

  function preventTouchScroll(event) {
    if (event.cancelable) event.preventDefault();
  }

  function preventSelection(event) {
    if (event.cancelable) event.preventDefault();
  }

  function setDragging(active) {
    const next = Boolean(active);
    if (document.body) {
      document.body.classList.toggle('is-dragging', next);
    }
    if (next === dragging) return;
    dragging = next;
    if (dragging) {
      window.addEventListener('touchmove', preventTouchScroll, { passive: false });
      document.addEventListener('selectstart', preventSelection);
    } else {
      window.removeEventListener('touchmove', preventTouchScroll, { passive: false });
      document.removeEventListener('selectstart', preventSelection);
    }
  }

  function updateLayout() {
    const vv = window.visualViewport;
    const vw = Math.round((vv && vv.width) || window.innerWidth || root.clientWidth || 1024);
    const vh = Math.round((vv && vv.height) || window.innerHeight || root.clientHeight || 768);

    const isNarrow = vw <= 600;
    const isCompactHeight = vh <= 720;
    const isPortrait = vh > vw;
    const isSplitView = isNarrow && vh >= 620;

    // Reserve comfortable space for header, boxes, item tray, status bar, and paddings
    // so the 3:2 room + controls fit cleanly across iPad portrait, landscape, and Split View.
    const padX = isNarrow ? 24 : 36;
    const maxShellWidth = Math.min(1060, Math.max(280, vw - padX));

    let reservedHeight;
    if (isNarrow && isPortrait) {
      reservedHeight = 316;
    } else if (isCompactHeight) {
      reservedHeight = 258;
    } else if (isPortrait) {
      reservedHeight = 290;
    } else {
      reservedHeight = 278;
    }

    const availableRoomHeight = Math.max(200, vh - reservedHeight);
    const maxWidthFromHeight = Math.floor(availableRoomHeight * 1.5);
    const roomMaxWidth = Math.max(280, Math.min(maxShellWidth, maxWidthFromHeight));

    root.style.setProperty('--app-vh', vh + 'px');
    root.style.setProperty('--app-vw', vw + 'px');
    root.style.setProperty('--room-max-w', roomMaxWidth + 'px');

    root.classList.toggle('is-touch', isTouchDevice());
    root.classList.toggle('is-ipad-safari', isIPadSafari());
    root.classList.toggle('is-standalone', isStandalonePWA());
    root.classList.toggle('is-compact-height', isCompactHeight);
    root.classList.toggle('is-split-view', isSplitView);

    return { width: vw, height: vh, roomMaxWidth };
  }

  function scheduleLayoutUpdate() {
    if (layoutRaf) return;
    layoutRaf = window.requestAnimationFrame(() => {
      layoutRaf = 0;
      updateLayout();
    });
  }

  function getDropPoint(event, ghostEl) {
    if (ghostEl && ghostEl.isConnected) {
      const rect = ghostEl.getBoundingClientRect();
      if (rect.width > 0 || rect.height > 0) {
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
      }
    }
    return {
      x: event && typeof event.clientX === 'number' ? event.clientX : 0,
      y: event && typeof event.clientY === 'number' ? event.clientY : 0
    };
  }

  function getSnapPadding(targetRect, isTouch) {
    const touch = typeof isTouch === 'boolean' ? isTouch : isTouchDevice();
    const width = targetRect && typeof targetRect.width === 'number' ? Math.max(0, targetRect.width) : 0;
    const height = targetRect && typeof targetRect.height === 'number' ? Math.max(0, targetRect.height) : 0;
    const minHalf = touch ? 28 : 22;
    const extra = touch ? 20 : 14;
    return {
      padX: Math.max(minHalf, width / 2 + extra),
      padY: Math.max(minHalf, height / 2 + extra)
    };
  }

  function isInsidePlayArea(target) {
    return target instanceof Element && Boolean(target.closest('.room, .tray'));
  }

  // Guard against iPadOS Safari pinch-zoom gestures, accidental double-tap zoom,
  // native image drag ghosts, and long-press image callouts inside the play area
  // without interfering with single taps, pointer drags, or keyboard accessibility.
  function installSafariGuards() {
    const preventGesture = event => {
      if (isInsidePlayArea(event.target) && event.cancelable) {
        event.preventDefault();
      }
    };
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });

    document.addEventListener('dblclick', event => {
      if (isInsidePlayArea(event.target) && event.cancelable) {
        event.preventDefault();
      }
    });

    document.addEventListener('dragstart', event => {
      if (event.target instanceof Element && event.target.closest('.room, .tray, .home')) {
        event.preventDefault();
      }
    });

    document.addEventListener('contextmenu', event => {
      if (isTouchDevice() && isInsidePlayArea(event.target) && event.cancelable) {
        event.preventDefault();
      }
    });
  }

  window.addEventListener('resize', scheduleLayoutUpdate, { passive: true });
  window.addEventListener('orientationchange', () => {
    scheduleLayoutUpdate();
    window.setTimeout(updateLayout, 180);
  }, { passive: true });
  window.addEventListener('pageshow', scheduleLayoutUpdate, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleLayoutUpdate, { passive: true });
  }

  installSafariGuards();
  updateLayout();

  window.KikiPlatform = {
    isTouchDevice,
    isIPadSafari,
    setDragging,
    updateLayout,
    getDropPoint,
    getSnapPadding
  };
})();
