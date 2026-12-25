// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { TimelineDock } from "../src/react/TimelineDock";
import type { TimelineDoc } from "../src/types";
import { contrasts, THEMES, tooFaint } from "./contrast-of";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: Root[] = [];
function mount(el: ReactElement): HTMLElement {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(el));
  return host;
}
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  document.body.innerHTML = "";
});


const doc = {
  axis: "y",
  frames: 2,
  scenes: [{ id: "s1", at: 0.2, length: 0.2, keyframes: [] }],
  keyframes: [{ id: "k1", at: 0.1, mode: "snap" }, { id: "k2", at: 0.6, mode: "scroll" }],
} as unknown as TimelineDoc;

/** Paused and playing, with a snap and with a scroll keyframe selected. The dock is dark in both modes. */
function states() {
  const dock = (selected: string) => mount(<TimelineDock value={doc} onChange={() => {}} onScrub={() => {}} selectedKeyframe={selected} />);
  const playing = dock("k1");
  act(() => (playing.querySelector('[title="Play preview"]') as HTMLElement).click());
  expect(playing.textContent).toContain("Pause");
  return [dock("k1"), dock("k2"), playing];
}

describe("the timeline dock", () => {
  it.each(Object.entries(THEMES))("keeps every text at 4.5:1 with %s", (_name, theme) => {
    const hosts = states();
    for (const host of hosts) expect(contrasts(host, { dark: true }).length).toBeGreaterThan(8);
    expect(hosts.flatMap((host) => tooFaint(host, { dark: true, theme }))).toEqual([]);
  });

  it("still lets --fmo-* variables win", () => {
    const [snap, , playing] = states();
    const styles = [...snap!.querySelectorAll("button"), ...playing!.querySelectorAll("button")].map((b) => b.style.background);
    expect(styles.some((s) => s.startsWith("var(--fmo-scene,"))).toBe(true);
    expect(styles.some((s) => s.startsWith("var(--fmo-accent,"))).toBe(true);
  });
});
