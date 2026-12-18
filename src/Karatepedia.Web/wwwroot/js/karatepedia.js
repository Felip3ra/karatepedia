// Karatepedia: tema, loading customizável e barra de progresso de navegação.
(function () {
  const LOADER_KEY = "kp.loader";
  const THEME_KEY = "kp.theme";

  const defaults = {
    variant: "enso",
    color: "#cf4430",
    speed: "normal",
    text: "Carregando…",
    splash: true,
  };

  const speeds = { slow: "2.6s", normal: "1.6s", fast: "0.9s" };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function getLoader() {
    return Object.assign({}, defaults, read(LOADER_KEY, {}));
  }

  function applyLoader(settings) {
    const s = Object.assign({}, defaults, settings);
    const root = document.documentElement;
    root.dataset.loader = s.variant;
    root.style.setProperty("--kp-loader-color", s.color);
    root.style.setProperty("--kp-loader-speed", speeds[s.speed] || speeds.normal);
    root.style.setProperty("--kp-loader-text", JSON.stringify(s.text || ""));
  }

  function setLoader(settings) {
    const s = Object.assign({}, defaults, settings);
    localStorage.setItem(LOADER_KEY, JSON.stringify(s));
    applyLoader(s);
    return s;
  }

  function resetLoader() {
    localStorage.removeItem(LOADER_KEY);
    applyLoader(defaults);
    return Object.assign({}, defaults);
  }

  function getTheme() {
    return localStorage.getItem(THEME_KEY) || "system";
  }

  function applyTheme(theme) {
    const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.classList.toggle("dark", dark);
  }

  function setTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
    return theme;
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.contains("dark");
    return setTheme(isDark ? "light" : "dark");
  }

  // Mostra o loader em tela cheia por alguns milissegundos e o remove em seguida.
  function showSplash(ms) {
    const template = document.getElementById("kp-splash-template");
    document.documentElement.classList.remove("kp-splashing");
    if (!template) return;
    const node = template.content.firstElementChild.cloneNode(true);
    document.body.appendChild(node);
    setTimeout(() => {
      node.classList.add("is-hidden");
      setTimeout(() => node.remove(), 600);
    }, ms);
  }

  // Botão "testar" das configurações.
  function previewSplash(ms) {
    showSplash(ms || 2500);
  }

  // ---------- Barra de progresso nas navegações ----------
  const progress = () => document.getElementById("kp-progress");

  function startProgress() {
    const bar = progress();
    if (!bar) return;
    bar.classList.remove("is-done");
    void bar.offsetWidth; // reinicia a transição
    bar.classList.add("is-active");
  }

  function doneProgress() {
    const bar = progress();
    if (!bar) return;
    bar.classList.remove("is-active");
    bar.classList.add("is-done");
  }

  document.addEventListener("click", (e) => {
    // Botões de impressão (ex.: ficha de avaliação) funcionam também em páginas estáticas.
    if (e.target.closest && e.target.closest("[data-print]")) {
      window.print();
      return;
    }

    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    startProgress();
  });

  // A abertura aparece uma vez por sessão (o script inline do <head> decide e marca kp-splashing).
  if (document.documentElement.classList.contains("kp-splashing")) {
    sessionStorage.setItem("kp.splashSeen", "1");
    showSplash(900);
  }

  function onLoad() {
    applyLoader(getLoader());
    applyTheme(getTheme());
    doneProgress();
  }

  window.addEventListener("DOMContentLoaded", () => {
    onLoad();
    if (window.Blazor && Blazor.addEventListener) {
      Blazor.addEventListener("enhancedload", onLoad);
    }
  });

  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => applyTheme(getTheme()));

  window.karatepedia = {
    loader: { get: getLoader, set: setLoader, reset: resetLoader, apply: applyLoader, previewSplash },
    theme: { get: getTheme, set: setTheme, toggle: toggleTheme },
    // Dados pessoais de estudo (diário, flashcards): ficam só neste navegador.
    store: {
      get: (key) => read(key, null),
      set: (key, value) => localStorage.setItem(key, JSON.stringify(value)),
      remove: (key) => localStorage.removeItem(key),
    },
    download: (fileName, text) => {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const a = Object.assign(document.createElement("a"), { href: url, download: fileName });
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
})();

// Atalho "/" para a busca (como em muitos sites de documentação).
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const el = document.activeElement;
  if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
  e.preventDefault();
  const input = document.getElementById('kp-search');
  if (input && input.offsetParent !== null) {
    input.focus();
  } else {
    window.location.href = '/busca';
  }
});

// PWA: instala o service worker (só funciona em HTTPS ou localhost).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => { /* sem PWA, o site segue normal */ });
  });
}
