import type { KeyboardEvent } from "react";

export type RovingOrientation = "horizontal" | "vertical" | "both";

const HORIZONTAL_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End"]);
const VERTICAL_KEYS = new Set(["ArrowUp", "ArrowDown", "Home", "End"]);
const ALL_NAV_KEYS = new Set([
  "ArrowRight",
  "ArrowDown",
  "ArrowLeft",
  "ArrowUp",
  "Home",
  "End",
]);

function getAllowedKeys(orientation: RovingOrientation): Set<string> {
  if (orientation === "horizontal") return HORIZONTAL_KEYS;
  if (orientation === "vertical") return VERTICAL_KEYS;
  return ALL_NAV_KEYS;
}

/**
 * WAI-ARIA roving-tabindex klavye gezintisi (radiogroup, tablist, toolbar).
 * Ok tuşları listeyi döngüsel gezer, Home/End ilk/son öğeye gider.
 * `activate: true` ise odaklanan öğe seçilir (radyo ve otomatik etkinleşen sekmeler).
 * `orientation: "horizontal"` ise yukarı/aşağı oklar sayfa kaydırmasını engellemez.
 */
export function handleRovingKeyDown(
  event: KeyboardEvent<HTMLElement>,
  selector: string,
  activate = true,
  orientation: RovingOrientation = "both"
): void {
  const allowedKeys = getAllowedKeys(orientation);
  if (!allowedKeys.has(event.key)) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;

  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(selector)
  ).filter((el) => !el.hasAttribute("disabled"));
  if (items.length === 0) return;

  const active = document.activeElement as HTMLElement | null;
  const currentIndex = active ? items.indexOf(active) : -1;
  if (currentIndex === -1) return;

  let nextIndex = currentIndex;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") {
    nextIndex = (currentIndex + 1) % items.length;
  } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
    nextIndex = (currentIndex - 1 + items.length) % items.length;
  } else if (event.key === "Home") {
    nextIndex = 0;
  } else if (event.key === "End") {
    nextIndex = items.length - 1;
  }

  event.preventDefault();
  const next = items[nextIndex];
  next.focus();
  if (activate) next.click();
}

/**
 * Sekme paneli (`role="tabpanel"`) içindeyken `Escape` tuşuna basıldığında
 * odağı ilgili sekme tetikleyicisine (`role="tab"`) geri verir.
 */
export function handleTabPanelEscape(
  event: KeyboardEvent<HTMLElement>,
  triggerId: string
): boolean {
  if (event.key !== "Escape") return false;
  if (event.altKey || event.ctrlKey || event.metaKey) return false;

  const trigger = document.getElementById(triggerId);
  if (!trigger) return false;

  event.preventDefault();
  trigger.focus();
  return true;
}
