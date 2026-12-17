import type { KeyboardEvent } from "react";

const NAV_KEYS = [
  "ArrowRight",
  "ArrowDown",
  "ArrowLeft",
  "ArrowUp",
  "Home",
  "End",
];

/**
 * WAI-ARIA roving-tabindex klavye gezintisi (radiogroup, tablist, toolbar).
 * Ok tuşları listeyi döngüsel gezer, Home/End ilk/son öğeye gider.
 * `activate: true` ise odaklanan öğe seçilir (radyo ve otomatik etkinleşen sekmeler).
 */
export function handleRovingKeyDown(
  event: KeyboardEvent<HTMLElement>,
  selector: string,
  activate = true
): void {
  if (!NAV_KEYS.includes(event.key)) return;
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
