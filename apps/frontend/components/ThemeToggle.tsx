"use client";

export default function ThemeToggle() {
  function toggle() {
    const root = document.documentElement;
    // With no saved choice yet, the page follows the system setting
    const current =
      root.dataset.theme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = current === "dark" ? "light" : "dark";

    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked: the choice then lasts until the page is reloaded
    }
  }

  // The icon is chosen in CSS, so the server and the browser render the same HTML
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Switch between light and dark mode"
      className="rounded border border-border px-3 py-1 hover:text-accent"
    >
      <span aria-hidden="true" className="theme-icon-moon">☾</span>
      <span aria-hidden="true" className="theme-icon-sun">☀</span>
    </button>
  );
}