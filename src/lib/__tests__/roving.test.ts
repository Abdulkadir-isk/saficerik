import type { KeyboardEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { handleRovingKeyDown } from "@/lib/roving";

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
