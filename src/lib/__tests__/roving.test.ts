import type { KeyboardEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleRovingKeyDown, handleTabPanelEscape } from "@/lib/roving";

function makeHarness(count = 3, initialIndex = 0) {
  const buttons = Array.from({ length: count }, (_, idx) => {
    const el = {
      idx,
      hasAttribute: () => false,
      focus: vi.fn(() => {
        doc.activeElement = el;
      }),
      click: vi.fn(),
    };
    return el;
  });

  const doc = { activeElement: buttons[initialIndex] };
  vi.stubGlobal("document", doc);

  const currentTarget = {
    querySelectorAll: () => buttons,
  };

  const makeEvent = (key: string) => {
    const preventDefault = vi.fn();
    const event = {
      key,
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      currentTarget,
      preventDefault,
    } as unknown as KeyboardEvent<HTMLElement>;
    return { event, preventDefault };
  };

  return { buttons, doc, makeEvent };
}

describe("handleRovingKeyDown orientation", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("ignores ArrowUp and ArrowDown in horizontal mode so page scroll is preserved", () => {
    const { buttons, makeEvent } = makeHarness(3, 0);

    const up = makeEvent("ArrowUp");
    handleRovingKeyDown(up.event, '[role="tab"]', true, "horizontal");
    expect(up.preventDefault).not.toHaveBeenCalled();
    expect(buttons[2].focus).not.toHaveBeenCalled();

    const down = makeEvent("ArrowDown");
    handleRovingKeyDown(down.event, '[role="tab"]', true, "horizontal");
    expect(down.preventDefault).not.toHaveBeenCalled();
    expect(buttons[1].focus).not.toHaveBeenCalled();

    const right = makeEvent("ArrowRight");
    handleRovingKeyDown(right.event, '[role="tab"]', true, "horizontal");
    expect(right.preventDefault).toHaveBeenCalledTimes(1);
    expect(buttons[1].focus).toHaveBeenCalledTimes(1);
    expect(buttons[1].click).toHaveBeenCalledTimes(1);
  });

  it("ignores ArrowLeft and ArrowRight in vertical mode", () => {
    const { buttons, makeEvent } = makeHarness(3, 0);

    const right = makeEvent("ArrowRight");
    handleRovingKeyDown(right.event, '[role="radio"]', true, "vertical");
    expect(right.preventDefault).not.toHaveBeenCalled();

    const down = makeEvent("ArrowDown");
    handleRovingKeyDown(down.event, '[role="radio"]', true, "vertical");
    expect(down.preventDefault).toHaveBeenCalledTimes(1);
    expect(buttons[1].focus).toHaveBeenCalledTimes(1);
  });

  it("handles both axes and Home/End by default", () => {
    const { buttons, makeEvent } = makeHarness(3, 0);

    const down = makeEvent("ArrowDown");
    handleRovingKeyDown(down.event, '[role="radio"]');
    expect(down.preventDefault).toHaveBeenCalledTimes(1);
    expect(buttons[1].focus).toHaveBeenCalledTimes(1);

    const end = makeEvent("End");
    handleRovingKeyDown(end.event, '[role="radio"]');
    expect(buttons[2].focus).toHaveBeenCalledTimes(1);

    const home = makeEvent("Home");
    handleRovingKeyDown(home.event, '[role="radio"]');
    expect(buttons[0].focus).toHaveBeenCalledTimes(1);
  });
});

describe("hero tablist roving navigation and Escape focus return", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("cycles hero tabs (Ürün Ara / Fotoğraftan Oku / INCI Yapıştır) with ArrowLeft, ArrowRight, Home, and End", () => {
    const { buttons, makeEvent } = makeHarness(3, 0);

    // Ürün Ara -> ArrowRight -> Fotoğraftan Oku
    const right1 = makeEvent("ArrowRight");
    handleRovingKeyDown(right1.event, '[role="tab"]', true, "horizontal");
    expect(right1.preventDefault).toHaveBeenCalledTimes(1);
    expect(buttons[1].focus).toHaveBeenCalledTimes(1);
    expect(buttons[1].click).toHaveBeenCalledTimes(1);

    // End -> INCI Yapıştır
    const end = makeEvent("End");
    handleRovingKeyDown(end.event, '[role="tab"]', true, "horizontal");
    expect(end.preventDefault).toHaveBeenCalledTimes(1);
    expect(buttons[2].focus).toHaveBeenCalledTimes(1);
    expect(buttons[2].click).toHaveBeenCalledTimes(1);

    // ArrowRight wraps to Ürün Ara
    const wrap = makeEvent("ArrowRight");
    handleRovingKeyDown(wrap.event, '[role="tab"]', true, "horizontal");
    expect(buttons[0].focus).toHaveBeenCalledTimes(1);
    expect(buttons[0].click).toHaveBeenCalledTimes(1);

    // ArrowLeft wraps back to INCI Yapıştır
    const left = makeEvent("ArrowLeft");
    handleRovingKeyDown(left.event, '[role="tab"]', true, "horizontal");
    expect(buttons[2].focus).toHaveBeenCalledTimes(2);
    expect(buttons[2].click).toHaveBeenCalledTimes(2);

    // Home -> Ürün Ara
    const home = makeEvent("Home");
    handleRovingKeyDown(home.event, '[role="tab"]', true, "horizontal");
    expect(buttons[0].focus).toHaveBeenCalledTimes(2);
    expect(buttons[0].click).toHaveBeenCalledTimes(2);
  });

  it("returns focus to the active hero tab trigger on Escape from inside a tabpanel", () => {
    const triggerEl = {
      id: "hero-tab-paste",
      focus: vi.fn(),
    };
    const doc = {
      activeElement: null,
      getElementById: vi.fn((id: string) =>
        id === "hero-tab-paste" ? triggerEl : null
      ),
    };
    vi.stubGlobal("document", doc);

    const preventDefault = vi.fn();
    const escapeEvent = {
      key: "Escape",
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      preventDefault,
    } as unknown as KeyboardEvent<HTMLElement>;

    const handled = handleTabPanelEscape(escapeEvent, "hero-tab-paste");
    expect(handled).toBe(true);
    expect(preventDefault).toHaveBeenCalledTimes(1);
    expect(doc.getElementById).toHaveBeenCalledWith("hero-tab-paste");
    expect(triggerEl.focus).toHaveBeenCalledTimes(1);

    // Non-Escape key does nothing
    const enterPrevent = vi.fn();
    const enterEvent = {
      key: "Enter",
      altKey: false,
      ctrlKey: false,
      metaKey: false,
      preventDefault: enterPrevent,
    } as unknown as KeyboardEvent<HTMLElement>;

    expect(handleTabPanelEscape(enterEvent, "hero-tab-paste")).toBe(false);
    expect(enterPrevent).not.toHaveBeenCalled();
  });
});
