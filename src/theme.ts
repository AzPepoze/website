import { variable } from "lusiajs";
import { reduced } from "./motion.ts";

export type Theme = "light" | "dark";

const KEY = "azpepoze-theme";
const BACKGROUND: Record<Theme, string> = { dark: "#000000", light: "#ffffff" };
const SWEEP_MS = 380;
let sweeping = false;

function readStored(): Theme {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Storage may be blocked; fall through to the system preference.
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export const theme = variable<Theme>(readStored());

export function applyTheme() {
  document.documentElement.dataset.theme = theme.value;
}

function nextTheme(): Theme {
  return theme.value === "dark" ? "light" : "dark";
}

function flipTheme() {
  const next = nextTheme();
  // The star field reads data-theme as soon as theme.value changes, so data-theme goes first.
  document.documentElement.dataset.theme = next;
  theme.value = next;
  try {
    localStorage.setItem(KEY, theme.value);
  } catch {
    // Storage may be blocked; the theme still applies for this visit.
  }
}

function sweep(panel: HTMLElement, from: string, to: string, easing: string) {
  const frames = [{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }];
  return panel.animate(frames, { duration: SWEEP_MS, easing, fill: "forwards" }).finished;
}

export async function toggleTheme() {
  if (sweeping) return;
  if (reduced) {
    flipTheme();
    return;
  }
  sweeping = true;
  const panel = document.createElement("div");
  panel.className = "theme-wipe";
  panel.style.background = BACKGROUND[nextTheme()];
  document.body.append(panel);
  try {
    await sweep(panel, "130vw", "0", "ease-in");
    flipTheme();
    await sweep(panel, "0", "-130vw", "ease-out");
  } finally {
    panel.remove();
    sweeping = false;
  }
}
