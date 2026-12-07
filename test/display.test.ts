// How History, shortcut readouts and slu show each transform's values: every
// slider and menu of the panels is declared with the units and names it shows.

import { describe, expect, it } from "vitest";
import { AGX_DEFAULTS } from "../src/agx/params";
import { agxTransform } from "../src/agx/transform";
import { filmicTransform } from "../src/filmic/transform";
import { AGX_TABS, FILMIC_TABS, SIGMOID_TABS, type Control, type TabSpec } from "../src/panel/controls";
import type { ParamDisplay, PipelineContribution } from "../src/safelight";
import { sigmoidTransform } from "../src/sigmoid/transform";
import { formatDisplay } from "./support/fake-api";

const controlsOf = <P>(tabs: readonly TabSpec<P>[]): Control<P>[] => tabs.flatMap((t) => t.sections.flatMap((s) => s.controls));
const decimals = (step: number): number => (String(step).split(".")[1] ?? "").length;

const TRANSFORMS: readonly [string, () => PipelineContribution, readonly TabSpec<never>[]][] = [
  ["AgX", agxTransform, AGX_TABS as readonly TabSpec<never>[]],
  ["Filmic", filmicTransform, FILMIC_TABS as readonly TabSpec<never>[]],
  ["Sigmoid", sigmoidTransform, SIGMOID_TABS as readonly TabSpec<never>[]],
];

const displayOf = (c: PipelineContribution, key: string): ParamDisplay | undefined => c.params?.find((u) => u.key === key)?.display;

describe.each(TRANSFORMS)("%s", (_name, build, tabs) => {
  const transform = build();

  it("declares each slider's scale, unit and decimals as its control shows them", () => {
    const sliders = controlsOf(tabs).flatMap((c) => (c.kind === "slider" ? [c] : []));
    expect(sliders.length).toBeGreaterThan(5);
    for (const c of sliders) {
      const key = String(c.key);
      const expected: ParamDisplay = {
        ...(c.scale !== 1 && { scale: c.scale }),
        ...(c.unit !== "" && { unit: c.unit }),
        decimals: decimals(c.step),
      };
      expect([key, displayOf(transform, key)]).toEqual([key, expected]);
    }
  });

  it("names each menu's choices as its control lists them", () => {
    const menus = controlsOf(tabs).flatMap((c) => (c.kind === "select" ? [c] : []));
    expect(menus.length).toBeGreaterThan(0);
    for (const c of menus) {
      const options = displayOf(transform, String(c.key))?.options;
      for (const [value, label] of c.options) {
        const named = (options ?? []).map((o, i) => (typeof o === "string" ? { value: i, label: o } : o)).find((o) => o.value === value);
        expect([String(c.key), value, named?.label]).toEqual([String(c.key), value, label]);
      }
    }
  });

  it("leaves a switch without a display", () => {
    for (const c of controlsOf(tabs)) if (c.kind === "toggle") expect(displayOf(transform, String(c.key))).toBeUndefined();
  });
});

describe("how stored values read", () => {
  const agx = agxTransform();
  const filmic = filmicTransform();
  const sigmoid = sigmoidTransform();

  it("shows radians as degrees and ratios as percentages", () => {
    expect(formatDisplay(displayOf(agx, "red_rotation"), 0.03540329)).toBe("2°");
    expect(formatDisplay(displayOf(agx, "red_inset"), 0.29462451)).toBe("29.5%");
    expect(formatDisplay(displayOf(agx, "look_saturation"), 1)).toBe("100%");
    expect(formatDisplay(displayOf(sigmoid, "red_inset"), 0.1)).toBe("10%");
  });

  it("shows exposure in EV and the filmic targets as the number they are, in percent", () => {
    expect(formatDisplay(displayOf(agx, "range_white_relative_ev"), 6.5)).toBe("6.5 EV");
    expect(formatDisplay(displayOf(filmic, "grey_point_target"), 18.45)).toBe("18.45%");
  });

  it("names the menus' choices from a stored value that doesn't start at 0", () => {
    expect(formatDisplay(displayOf(filmic, "version"), 5)).toBe("V8 (AgX, no bleach)");
    expect(formatDisplay(displayOf(filmic, "version"), 9)).toBe("V8 (AgX, extra bleach)");
    expect(formatDisplay(displayOf(filmic, "highlights"), 3)).toBe("Perceptual");
    expect(formatDisplay(displayOf(sigmoid, "color_processing"), 1)).toBe("RGB ratio");
    expect(formatDisplay(displayOf(agx, "base_primaries"), AGX_DEFAULTS.base_primaries)).toBe("Rec2020");
    expect(formatDisplay(displayOf(agx, "base_primaries"), 0)).toBe("Export profile");
  });
});
