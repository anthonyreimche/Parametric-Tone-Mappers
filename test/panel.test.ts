// @vitest-environment jsdom
// The Parametric Tone Mappers panel: the switch when the photo uses another transform,
// each transform's tabs, sliders writing live and committing on release, the
// couplings, presets, the actions, and what's hidden when.

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { AGX_DEFAULTS, AGX_PARAMS } from "../src/agx/params";
import { AGX_ID, agxTransform } from "../src/agx/transform";
import { filmicPower } from "../src/filmic/derive";
import { FILMIC_DEFAULTS, FILMIC_PARAMS } from "../src/filmic/params";
import { FILMIC_ID, filmicTransform } from "../src/filmic/transform";
import { AUTO_NO_FRAME, AUTO_UNSUPPORTED, OLDER_PROCESSING, PANEL_TITLE, TonePanel, resetActive } from "../src/panel/Panel";
import { agxPivotEv, filmicDirect } from "../src/panel/model";
import { AGX_TABS } from "../src/panel/controls";
import { AGX_PRESETS } from "../src/panel/presets";
import { readParams, unqualify } from "../src/param-table";
import { initRuntime } from "../src/runtime";
import type { DevelopParams, FloatFrame } from "../src/safelight";
import { fakeApi, frameOf, type Rig, type RigOptions } from "./support/fake-api";

let rig: Rig;

function mount(o: RigOptions, wrap: (panel: React.ReactElement) => React.ReactElement = (panel) => panel) {
  rig = fakeApi(o);
  // The host resolves a pick only while its transform is registered.
  rig.api.registerPipeline(agxTransform());
  rig.api.registerPipeline(filmicTransform());
  initRuntime(rig.api);
  return render(wrap(React.createElement(TonePanel)));
}

const bag = () => rig.develop.getState().paramBag;
const slider = (label: RegExp) => screen.getByRole("slider", { name: label });
const field = (label: string) => screen.getByRole("textbox", { name: label }) as HTMLInputElement;
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const agxBag = () => readParams(AGX_PARAMS, unqualify(AGX_ID, bag()));
const filmicBag = () => readParams(FILMIC_PARAMS, unqualify(FILMIC_ID, bag()));
const pick = (id: string) => act(() => rig.develop.getState().setParam("displayTransform", id));
const setExposure = (exposure: number) =>
  act(() => rig.develop.setState((s) => ({ params: { ...s.params, exposure } as DevelopParams })));
/** Types into a slider's value field one keystroke at a time, as the core's field passes them on, then leaves it. */
const type = (label: string, keystrokes: readonly string[]) => {
  for (const text of keystrokes) fireEvent.change(field(label), { target: { value: text } });
  fireEvent.blur(field(label));
};
/** The tooltip a tab's control of that label carries. */
const agxTooltip = (label: string): string => {
  for (const t of AGX_TABS) for (const s of t.sections) for (const c of s.controls) if ("label" in c && c.label === label && "tooltip" in c) return c.tooltip;
  throw new Error(`no AgX control ${label}`);
};
/** The menu sits in the section of that heading and carries its name, with no other text of that name there. */
const expectNoStackedLabel = (heading: string, menu: string) => {
  const section = screen.getByRole("region", { name: heading });
  expect(within(section).getByRole("combobox", { name: menu })).toBeTruthy();
  const labels = within(section).queryAllByText(menu).filter((el) => el.tagName !== "H3" && el.tagName !== "OPTION");
  expect(labels, menu).toEqual([]);
};
const tuneFrame = () => frameOf(2, 1, (x) => (x === 0 ? [0.0045, 0.01, 0.02] : [2.88, 1, 0.5]));

afterEach(cleanup);

describe("a photo on another transform", () => {
  it("offers both transforms, each one undo step", () => {
    mount({ displayTransform: "rendering.aces" });
    expect(button("Use AgX (parametric)").title).toBe("Render this photo with AgX and edit its settings here");
    expect(button("Use Filmic RGB (parametric)").title).toBe("Render this photo with Filmic RGB and edit its settings here");
    expect(screen.queryByRole("paragraph")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Use AgX (parametric)" }));
    expect(rig.develop.getState().params.displayTransform).toBe(AGX_ID);
    expect(rig.commits).toEqual(["Display transform"]);
    expect(rig.details).toEqual(["AgX"]);
  });

  it("switches to filmic the same way", () => {
    mount({ displayTransform: null });
    fireEvent.click(screen.getByRole("button", { name: "Use Filmic RGB (parametric)" }));
    expect(rig.develop.getState().params.displayTransform).toBe(FILMIC_ID);
    expect(rig.commits).toEqual(["Display transform"]);
  });

  it("shows no settings, and treats a pick that is no longer registered as another transform", () => {
    mount({ displayTransform: "gone.transform" });
    expect(button("Use AgX (parametric)")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Settings" })).toBeNull();
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("shows the settings of the Preferences default for a photo without a pick", () => {
    mount({ displayTransform: null, defaultTransform: AGX_ID });
    expect(screen.queryByRole("button", { name: "Use AgX (parametric)" })).toBeNull();
    expect(screen.getByRole("button", { name: "Settings" })).toBeTruthy();
  });

  it("follows a change of the Preferences default on a photo without a pick", () => {
    mount({ displayTransform: null });
    expect(button("Use AgX (parametric)")).toBeTruthy();
    act(() => rig.api.stores.usePipelineStore.setState({ activeId: AGX_ID }));
    expect(screen.getByRole("button", { name: "Settings" })).toBeTruthy();
  });

  it("starts afresh when the photo changes transform, taking its notice down", async () => {
    mount({ displayTransform: AGX_ID, frame: null });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(rig.notices).toEqual([{ message: AUTO_NO_FRAME, tone: "warning", closed: false }]);
    pick(FILMIC_ID);
    expect(rig.notices[0].closed).toBe(true);
    expect(screen.getByRole("button", { name: "Scene" })).toBeTruthy();
  });

  it("starts afresh when another photo opens, taking its notice down", async () => {
    mount({ displayTransform: AGX_ID, frame: null });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    act(() => rig.develop.setState({ photoId: "p2" }));
    expect(rig.notices.map((n) => n.closed)).toEqual([true]);
  });

  it("couples a gesture on the next photo from that photo's values, not the last one's", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.range_white_relative_ev`]: 9 } });
    fireEvent.change(field("White point value"), { target: { value: "8" } });
    act(() => rig.develop.setState({ photoId: "p2", paramBag: {} }));
    type("Black point value", ["-12"]);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
  });

  it("doesn't draw again for a core edit it doesn't show", () => {
    let draws = 0;
    mount({ displayTransform: AGX_ID }, (panel) => React.createElement(React.Profiler, { id: "panel", onRender: () => draws++ }, panel));
    const before = draws;
    setExposure(1.5);
    expect(draws).toBe(before);
  });
});

describe("AgX", () => {
  it("shows darktable's tabs and writes a slider live, committing on release", () => {
    mount({ displayTransform: AGX_ID });
    expect(screen.getByRole("button", { name: "Settings" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Primaries" })).toBeTruthy();
    fireEvent.change(slider(/^White point/), { target: { value: "8" } });
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBe(8);
    expect(rig.commits).toEqual([]);
    fireEvent.mouseUp(slider(/^White point/));
    expect(rig.commits).toEqual(["AgX white point"]);
    expect(rig.details).toEqual(["8 EV"]);
  });

  it("keeps the pivot's EV when black moves, and commits the drag once", () => {
    mount({ displayTransform: AGX_ID });
    for (const ev of ["-12", "-13", "-14"]) fireEvent.change(slider(/^Black point/), { target: { value: ev } });
    expect(rig.commits).toEqual([]);
    fireEvent.mouseUp(slider(/^Black point/));
    expect(bag()[`${AGX_ID}.range_black_relative_ev`]).toBe(-14);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
    expect(rig.commits).toEqual(["AgX black point"]);
  });

  it("holds a white typed past its hard range before keeping the pivot's EV", () => {
    mount({ displayTransform: AGX_ID });
    type("White point value", ["2", "25"]);
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBe(20);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
  });

  it("rescales the ends as its hard max does for a scaling typed past it", () => {
    mount({ displayTransform: AGX_ID });
    type("Range scaling value", ["300"]);
    expect(bag()[`${AGX_ID}.dynamic_range_scaling`]).toBe(2);
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(6.5 * (3 / 1.1), 9);
    expect(bag()[`${AGX_ID}.range_black_relative_ev`]).toBe(-20);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
  });

  it("keeps the pivot's EV through every keystroke of a typed black, in one undo step", () => {
    mount({ displayTransform: AGX_ID });
    type("Black point value", ["-", "-0", "-0.", "-0.5"]);
    expect(bag()[`${AGX_ID}.range_black_relative_ev`]).toBe(-0.5);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
    expect(rig.commits).toEqual(["AgX black point"]);
  });

  it("lands a drag of the dynamic range scaling where one jump to its last value would", () => {
    const tuned = { [`${AGX_ID}.range_black_relative_ev`]: -18, [`${AGX_ID}.range_white_relative_ev`]: 18 };
    mount({ displayTransform: AGX_ID, bag: tuned });
    // At 50 % both ends pass their hard range; the drag doesn't keep what that held them to.
    for (const percent of ["50", "20"]) fireEvent.change(slider(/^Range scaling/), { target: { value: percent } });
    fireEvent.mouseUp(slider(/^Range scaling/));
    const dragged = agxBag();
    cleanup();
    mount({ displayTransform: AGX_ID, bag: tuned });
    fireEvent.change(slider(/^Range scaling/), { target: { value: "20" } });
    expect(dragged).toEqual(agxBag());
    expect(dragged.range_black_relative_ev).toBeCloseTo(-18 * (1.2 / 1.1), 9);
  });

  it("starts each gesture from where the one before it left off, the pivot's included", () => {
    mount({ displayTransform: AGX_ID });
    for (const [name, value] of [[/^White point/, "8"], [/^Pivot$/, "2"], [/^Black point/, "-12"]] as const) {
      fireEvent.change(slider(name), { target: { value } });
      fireEvent.mouseUp(slider(name));
    }
    expect(agxPivotEv(agxBag())).toBeCloseTo(2, 9);
    expect(agxBag().range_white_relative_ev).toBe(8);
    expect(rig.commits).toEqual(["AgX white point", "AgX pivot", "AgX black point"]);
    expect(rig.details).toEqual(["8 EV", "2 EV", "-12 EV"]);
  });

  // A gesture that ends on its start value keeps nothing an earlier frame coupled: the bag is the start's,
  // which stores the value, so the commit records nothing.
  describe("a gesture that ends where it started", () => {
    it("leaves the pivot when the black is retyped to its start", () => {
      const start = { [`${AGX_ID}.range_black_relative_ev`]: -10 };
      mount({ displayTransform: AGX_ID, bag: start });
      type("Black point value", ["-", "-1", "-10"]);
      expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
      expect(bag()).toEqual(start);
      expect(rig.commits).toEqual([]);
    });

    it("puts the ends back after a dynamic range scaling drag out and back", () => {
      const start = { [`${AGX_ID}.dynamic_range_scaling`]: 0.1 };
      mount({ displayTransform: AGX_ID, bag: start });
      for (const percent of ["50", "10"]) fireEvent.change(slider(/^Range scaling/), { target: { value: percent } });
      fireEvent.mouseUp(slider(/^Range scaling/));
      expect([agxBag().range_black_relative_ev, agxBag().range_white_relative_ev]).toEqual([-10, 6.5]);
      expect(bag()).toEqual(start);
      expect(rig.commits).toEqual([]);
    });

    it("leaves the pivot when a white at its hard max is typed past it again", () => {
      const start = { [`${AGX_ID}.range_white_relative_ev`]: 20, [`${AGX_ID}.curve_pivot_x`]: 10 / 30 };
      mount({ displayTransform: AGX_ID, bag: start });
      type("White point value", ["2", "25"]);
      expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
      expect(bag()).toEqual(start);
      expect(rig.commits).toEqual([]);
    });
  });

  it("records no undo step for a value field left without a change", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.blur(field("White point value"));
    expect(rig.commits).toEqual([]);
  });

  it("shows percentages of the stored ratios", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.dynamic_range_scaling`]: 0.25 } });
    expect(Number((slider(/^Range scaling/) as HTMLInputElement).value)).toBeCloseTo(25, 9);
  });

  it("snaps a converted value to the slider's step, leaving the stored one alone", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    expect(field("Red inset value").value).toBe("+29.5");
    expect(field("Red rotation value").value).toBe("+2");
    expect(bag()[`${AGX_ID}.red_inset`]).toBeUndefined();
  });

  it("shows the pivot in EV to its 0.01 step", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.curve_pivot_x`]: 0.123456 } });
    expect(field("Pivot value").value).toBe("-7.96");
  });

  it("holds a typed value past the slider to the param's hard range", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    fireEvent.change(field("Red inset value"), { target: { value: "150" } });
    expect(bag()[`${AGX_ID}.red_inset`]).toBe(0.99);
    expect(rig.commits).toEqual([]);
    fireEvent.blur(field("Red inset value"));
    expect(rig.commits).toEqual(["AgX red inset"]);
  });

  it("widens a slider to a stored value past its soft range instead of pulling it back", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.range_white_relative_ev`]: 12 } });
    const white = slider(/^White point/) as HTMLInputElement;
    expect(Number(white.value)).toBe(12);
    expect([white.min, white.max]).toEqual(["1", "12"]);
    expect(field("White point value").value).toBe("+12");
    const black = slider(/^Black point/) as HTMLInputElement;
    expect([black.min, black.max]).toEqual(["-20", "-1"]);
  });

  it("applies a preset in one undo step", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.change(screen.getByRole("combobox", { name: "Preset" }), { target: { value: "classic | punchy" } });
    expect(bag()[`${AGX_ID}.look_saturation`]).toBe(1.4);
    expect(rig.commits).toEqual(["AgX preset: classic | punchy"]);
    expect(rig.details).toEqual(["classic | punchy"]);
  });

  it("lands a preset's own ends and pivot under another dynamic range scaling", () => {
    mount({
      displayTransform: AGX_ID,
      bag: {
        [`${AGX_ID}.dynamic_range_scaling`]: 0.25,
        [`${AGX_ID}.range_black_relative_ev`]: -8,
        [`${AGX_ID}.range_white_relative_ev`]: 5,
        [`${AGX_ID}.curve_pivot_x`]: 0.3,
        [`${AGX_ID}.auto_gamma`]: true,
      },
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Preset" }), { target: { value: "classic | base" } });
    const preset = AGX_PRESETS.find((x) => x.name === "classic | base")!;
    expect(preset.params.dynamic_range_scaling).not.toBe(0.25);
    expect(agxBag()).toEqual(preset.params);
  });

  it("resets the primaries from the Primaries tab in one undo step", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    fireEvent.change(screen.getByRole("combobox", { name: "Reset primaries" }), { target: { value: "unmodified" } });
    expect(bag()[`${AGX_ID}.red_inset`]).toBe(0);
    expect(rig.commits).toEqual(["AgX reset primaries: unmodified"]);
    expect(rig.details).toEqual(["unmodified"]);
  });

  it("offers Reset primaries on the Primaries tab only", () => {
    mount({ displayTransform: AGX_ID });
    expect(screen.queryByRole("combobox", { name: "Reset primaries" })).toBeNull();
  });

  it("resets a primaries slider to zero on a double-click, not to the shipped value", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    fireEvent.doubleClick(slider(/^Red inset/));
    expect(bag()[`${AGX_ID}.red_inset`]).toBe(0);
    expect(rig.commits).toEqual(["AgX red inset"]);
  });

  it("resets a slider that has no reset value to the shipped one", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.look_slope`]: 1.6 } });
    fireEvent.click(screen.getByRole("button", { name: "Show look" }));
    fireEvent.doubleClick(slider(/^Slope/));
    expect(bag()[`${AGX_ID}.look_slope`]).toBe(AGX_DEFAULTS.look_slope);
  });

  it("resets the pivot to mid-grey on a double-click", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.curve_pivot_x`]: 0.8 } });
    fireEvent.doubleClick(slider(/^Pivot$/));
    expect(agxPivotEv({ ...AGX_DEFAULTS, curve_pivot_x: bag()[`${AGX_ID}.curve_pivot_x`] as number })).toBeCloseTo(0, 9);
  });

  it("shows an export-profile base primaries as Rec2020", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.base_primaries`]: 0 } });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    const base = screen.getByRole("combobox", { name: "Base primaries" }) as HTMLSelectElement;
    expect(base.value).toBe("2");
    expect([...base.options].map((o) => o.text)).not.toContain("Export profile");
  });

  it("hides curve gamma while the pivot stays on the diagonal", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.auto_gamma`]: true } });
    fireEvent.click(screen.getByRole("button", { name: "Show advanced curve parameters" }));
    expect(screen.queryByRole("slider", { name: /^Curve gamma/ })).toBeNull();
  });

  it("shows curve gamma once the pivot may leave the diagonal", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.auto_gamma`]: false } });
    fireEvent.click(screen.getByRole("button", { name: "Show advanced curve parameters" }));
    expect(screen.getByRole("slider", { name: /^Curve gamma/ })).toBeTruthy();
  });

  it("makes the gamma follow the pivot when the diagonal is kept", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.auto_gamma`]: true } });
    fireEvent.change(slider(/^Pivot output/), { target: { value: "30" } });
    expect(bag()[`${AGX_ID}.curve_gamma`]).toBeCloseTo(Math.log2(0.3) / Math.log2(AGX_DEFAULTS.curve_pivot_x), 9);
  });

  it("rescales both ends with the dynamic range scaling, keeping the pivot's EV, and commits the drag once", () => {
    mount({ displayTransform: AGX_ID });
    for (const percent of ["25", "40", "20"]) fireEvent.change(slider(/^Range scaling/), { target: { value: percent } });
    expect(rig.commits).toEqual([]);
    fireEvent.mouseUp(slider(/^Range scaling/));
    // Each step scales by (1 + new) / (1 + previous), so three steps from 10 % land where one would.
    const grown = 1.2 / 1.1;
    expect(bag()[`${AGX_ID}.range_black_relative_ev`]).toBeCloseTo(-10 * grown, 9);
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(6.5 * grown, 9);
    expect(agxPivotEv(agxBag())).toBeCloseTo(0, 9);
    expect(rig.commits).toEqual(["AgX range scaling"]);
  });

  it("hides the primaries' sliders when adjustments are off", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.disable_primaries_adjustments`]: true } });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    expect(screen.queryByRole("slider", { name: /^Red inset/ })).toBeNull();
  });

  it("greys out Set from above, rather than hiding it, under Reverse all", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.completely_reverse_primaries`]: true } });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    const set = button("Set from above");
    expect(set.disabled).toBe(true);
    fireEvent.click(set);
    expect(rig.commits).toEqual([]);
    expect(screen.queryByRole("slider", { name: /^Master purity boost/ })).toBeNull();
  });

  it("restores the purity from the attenuation with Set from above, in one undo step", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    expect(button("Set from above").disabled).toBe(false);
    fireEvent.click(button("Set from above"));
    expect(bag()[`${AGX_ID}.red_outset`]).toBe(AGX_DEFAULTS.red_inset);
    expect(bag()[`${AGX_ID}.blue_unrotation`]).toBe(AGX_DEFAULTS.blue_rotation);
    expect(bag()[`${AGX_ID}.master_unrotation_ratio`]).toBe(1);
    expect(rig.commits).toEqual(["AgX set from above"]);
    expect(rig.details).toEqual([
      "Master outset 100% · Master reverse 100% · Red outset 29.5% · Green outset 25.9% · Blue outset 14.6% · Red reverse 2° · Green reverse -1.2° · Blue reverse -3.6°",
    ]);
  });

  it("switches a toggle and commits at once", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Reverse all" }));
    expect(bag()[`${AGX_ID}.completely_reverse_primaries`]).toBe(true);
    expect(rig.commits).toEqual(["AgX reverse all"]);
    expect(rig.details).toEqual(["On"]);
  });

  it("draws the curve in the Show curve section, whose toggle is named for the curve", () => {
    mount({ displayTransform: AGX_ID });
    expect(screen.queryByRole("img", { name: "Curve" })).toBeNull();
    fireEvent.click(button("Show curve"));
    expect(screen.getByRole("img", { name: "Curve" })).toBeTruthy();
    fireEvent.click(button("Hide curve"));
    expect(screen.queryByRole("img", { name: "Curve" })).toBeNull();
    expect(button("Show curve")).toBeTruthy();
  });

  it("remembers the tab and the opened sections", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Show look" }));
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    cleanup();
    render(React.createElement(TonePanel));
    expect(screen.getByRole("slider", { name: /^Red inset/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Settings" }));
    expect(screen.getByRole("slider", { name: /^Slope/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide look" })).toBeTruthy();
  });

  it("tunes the levels from the scene", async () => {
    mount({ displayTransform: AGX_ID, frame: tuneFrame() });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(Math.log2(Math.fround(2.88) / 0.18) * 1.1, 5);
    expect(rig.commits).toEqual(["AgX auto tune levels"]);
    expect(rig.details[0]).toMatch(/^Black point -?[\d.]+ EV · White point -?[\d.]+ EV$/);
  });

  it("tunes against the params as they are when the measurement lands", async () => {
    mount({ displayTransform: AGX_ID, frame: tuneFrame() });
    fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" }));
    act(() => rig.develop.getState().setDynParams({ [`${AGX_ID}.dynamic_range_scaling`]: 0.5 }));
    await act(async () => {});
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(Math.log2(Math.fround(2.88) / 0.18) * 1.5, 5);
  });

  it("drops an auto tune whose capture lands after the photo changed", async () => {
    let land!: (frame: FloatFrame | null) => void;
    const landing = new Promise<FloatFrame | null>((resolve) => (land = resolve));
    mount({ displayTransform: AGX_ID, frame: landing });
    fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" }));
    act(() => rig.develop.setState({ photoId: "p2" }));
    await act(async () => land(tuneFrame()));
    expect(bag()).toEqual({});
    expect(rig.commits).toEqual([]);
  });

  it("says nothing of a capture that found nothing once the photo has changed", async () => {
    let land!: (frame: FloatFrame | null) => void;
    const landing = new Promise<FloatFrame | null>((resolve) => (land = resolve));
    mount({ displayTransform: AGX_ID, frame: landing });
    fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" }));
    act(() => rig.develop.setState({ photoId: "p2" }));
    await act(async () => land(null));
    expect(rig.notices).toEqual([]);
  });

  it("tunes when the capture lands on the same photo", async () => {
    let land!: (frame: FloatFrame | null) => void;
    const landing = new Promise<FloatFrame | null>((resolve) => (land = resolve));
    mount({ displayTransform: AGX_ID, frame: landing });
    fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" }));
    await act(async () => land(tuneFrame()));
    expect(rig.commits).toEqual(["AgX auto tune levels"]);
  });

  it("drops an auto tune whose capture lands after the photo switched transform", async () => {
    let land!: (frame: FloatFrame | null) => void;
    const landing = new Promise<FloatFrame | null>((resolve) => (land = resolve));
    mount({ displayTransform: AGX_ID, frame: landing });
    fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" }));
    pick(FILMIC_ID);
    await act(async () => land(tuneFrame()));
    expect(bag()).toEqual({});
    expect(rig.commits).toEqual([]);
  });

  it("says there is nothing to measure when the capture fails, and writes nothing", async () => {
    mount({ displayTransform: AGX_ID, frame: "fails" });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(rig.notices).toEqual([{ message: AUTO_NO_FRAME, tone: "warning", closed: false }]);
    expect(bag()).toEqual({});
    expect(rig.commits).toEqual([]);
  });

  it("disables auto tune, saying why, on a core without the scene point", () => {
    mount({ displayTransform: AGX_ID, frame: "missing" });
    const tune = button("Auto tune levels");
    expect(tune.disabled).toBe(true);
    expect(tune.title).toBe(AUTO_UNSUPPORTED);
  });

  it("says in a notice when there is no frame to measure, not in the panel", async () => {
    mount({ displayTransform: AGX_ID, frame: null });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(rig.notices).toEqual([{ message: AUTO_NO_FRAME, tone: "warning", closed: false }]);
    expect(screen.queryByText(AUTO_NO_FRAME)).toBeNull();
    expect(rig.commits).toEqual([]);
  });

  it("takes the last notice down when auto tune runs again", async () => {
    mount({ displayTransform: AGX_ID, frame: null });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(rig.notices.map((n) => n.closed)).toEqual([true, false]);
  });

  it("carries a slider's tooltip on the slider itself, with no wrapper, naming a unit the label leaves out", () => {
    mount({ displayTransform: AGX_ID });
    expect(field("White point value").title).toBe(`${agxTooltip("White point")}. Measured in EV.`);
    expect(slider(/^White point/).parentElement?.hasAttribute("title")).toBe(false);
    // The pivot's tooltip already says EV.
    expect(field("Pivot value").title).toBe(agxTooltip("Pivot"));
    expect(field("Contrast value").title).toBe(agxTooltip("Contrast"));
  });

  it("labels its sliders without units, as the core panels do, so each label fits on one line", () => {
    mount({ displayTransform: AGX_ID });
    const labels = () => screen.getAllByRole("slider").map((s) => s.getAttribute("aria-label") ?? "");
    expect(labels()).toContain("White point");
    for (const label of labels()) expect(label).not.toMatch(/[(%°]|\bEV\b/);
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    expect(labels()).toContain("Red inset");
    for (const label of labels()) expect(label).not.toMatch(/[(%°]|\bEV\b/);
    expect(field("Red rotation value").title).toBe("Shift the red primary towards yellow (+) or magenta (-). Measured in degrees.");
    expect(field("Red inset value").title).toBe("Increase to desaturate reds in highlights faster. Measured in percent.");
  });

  it("insets its content as the core panels do, inside the core Panel of its dock panel's title", () => {
    const { container } = mount({ displayTransform: AGX_ID });
    expect(container.firstElementChild?.getAttribute("data-panel")).toBe(PANEL_TITLE);
    expect(within(container.firstElementChild as HTMLElement).getByRole("button", { name: "Settings" })).toBeTruthy();
    cleanup();
    const other = mount({ displayTransform: "rendering.aces" });
    expect(other.container.firstElementChild?.getAttribute("data-panel")).toBe(PANEL_TITLE);
    expect(within(other.container.firstElementChild as HTMLElement).getByRole("button", { name: "Use AgX (parametric)" })).toBeTruthy();
  });

  it("shows each mid-section menu's name above it, so filmic's two curve shapes can be told apart", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    for (const name of ["Contrast in highlights", "Contrast in shadows"]) {
      const menu = screen.getByRole("combobox", { name });
      expect(within(menu.parentElement as HTMLElement).getByText(name).tagName).not.toBe("OPTION");
    }
  });

  // The section's heading names a menu that opens it; a field label would stack a second heading in the same look.
  it("gives a menu that opens its section no label of its own, the heading naming it", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    expectNoStackedLabel("Base primaries", "Base primaries");
    cleanup();
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    expectNoStackedLabel("Advanced", "Colour science");
  });

  it("carries a toggle's tooltip on the toggle itself, with no wrapper", () => {
    mount({ displayTransform: AGX_ID });
    fireEvent.click(screen.getByRole("button", { name: "Primaries" }));
    const label = screen.getByRole("checkbox", { name: "Reverse all" }).closest("label");
    expect(label?.title).toBe(agxTooltip("Reverse all"));
    expect(label?.parentElement?.hasAttribute("title")).toBe(false);
  });

  it("reads the photo's Exposure", () => {
    mount({ displayTransform: AGX_ID, exposure: 1 });
    fireEvent.click(screen.getByRole("button", { name: "Read exposure" }));
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(4.8 * 1.1, 9);
    expect(rig.commits).toEqual(["AgX read exposure"]);
  });

  it("reads the Exposure as it is at the click", () => {
    mount({ displayTransform: AGX_ID, exposure: 0 });
    setExposure(1);
    fireEvent.click(screen.getByRole("button", { name: "Read exposure" }));
    expect(bag()[`${AGX_ID}.range_white_relative_ev`]).toBeCloseTo(4.8 * 1.1, 9);
  });

  it("makes the gamma follow the pivot after reading the exposure when the diagonal is kept", () => {
    mount({ displayTransform: AGX_ID, exposure: 1, bag: { [`${AGX_ID}.auto_gamma`]: true } });
    fireEvent.click(screen.getByRole("button", { name: "Read exposure" }));
    const x = bag()[`${AGX_ID}.curve_pivot_x`] as number;
    expect(bag()[`${AGX_ID}.curve_gamma`]).toBeCloseTo(Math.log2(AGX_DEFAULTS.curve_pivot_y_linear_output) / Math.log2(x), 9);
  });

  it("resets to darktable's defaults, in one undo step", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.look_saturation`]: 1.7, [`${AGX_ID}.range_white_relative_ev`]: 9 } });
    act(() => resetActive());
    expect(agxBag()).toEqual(AGX_DEFAULTS);
    expect(bag()[`${AGX_ID}.look_saturation`]).toBe(AGX_DEFAULTS.look_saturation);
    expect(rig.commits).toEqual(["AgX reset"]);
  });
});

describe("filmic", () => {
  // Pixels at 1/16 and 1: the mean 0.53125 puts a custom grey at 26.5625 %.
  const SPREAD = frameOf(2, 1, (x) => (x === 0 ? [0.0625, 0.0625, 0.0625] : [1, 1, 1]));

  it("shows Ansel's tabs and stores highlights as latitude and balance", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    fireEvent.change(slider(/^Highlights/), { target: { value: "40" } });
    expect(filmicDirect(filmicBag()).shoulder).toBeCloseTo(40, 3);
    expect(rig.commits).toEqual([]);
    fireEvent.mouseUp(slider(/^Highlights/));
    expect(rig.commits).toEqual(["Filmic highlights"]);
    expect(rig.details).toEqual(["40%"]);
  });

  it("keeps the shadows when highlights move", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    const before = filmicDirect(filmicBag()).toe;
    fireEvent.change(slider(/^Highlights/), { target: { value: "40" } });
    expect(filmicDirect(filmicBag()).toe).toBeCloseTo(before, 3);
  });

  it("draws the curve on the Look tab", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    expect(screen.getByRole("img", { name: "Curve" })).toBeTruthy();
  });

  it("hides hardness while it's automatic", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    expect(screen.queryByRole("slider", { name: /^Hardness/ })).toBeNull();
  });

  it("switches automatic hardness off at the power that rendered, and shows the slider", () => {
    const stored = { [`${FILMIC_ID}.white_point_source`]: 4, [`${FILMIC_ID}.output_power`]: 3 };
    mount({ displayTransform: FILMIC_ID, bag: stored });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    fireEvent.click(screen.getByRole("checkbox", { name: "Auto adjust hardness" }));
    const rendered = filmicPower({ ...FILMIC_DEFAULTS, white_point_source: 4, output_power: 3 });
    expect(rendered).not.toBeCloseTo(3, 3);
    expect(filmicBag().auto_hardness).toBe(false);
    expect(filmicBag().output_power).toBeCloseTo(rendered, 9);
    expect(slider(/^Hardness/)).toBeTruthy();
    expect(rig.commits).toEqual(["Filmic auto adjust hardness"]);
  });

  it("rescales both ends with the dynamic range scaling, re-derives the hardness, and commits the drag once", () => {
    mount({ displayTransform: FILMIC_ID });
    for (const percent of ["20", "30", "10"]) fireEvent.change(slider(/^Range scaling/), { target: { value: percent } });
    expect(rig.commits).toEqual([]);
    fireEvent.mouseUp(slider(/^Range scaling/));
    const now = filmicBag();
    expect(now.black_point_source).toBeCloseTo(FILMIC_DEFAULTS.black_point_source * 1.1, 9);
    expect(now.white_point_source).toBeCloseTo(FILMIC_DEFAULTS.white_point_source * 1.1, 9);
    expect(now.output_power).toBeCloseTo(filmicPower({ ...now, auto_hardness: true }), 9);
    expect(rig.commits).toEqual(["Filmic range scaling"]);
  });

  it("rescales the ends as -50 % does for a scaling typed past it", () => {
    mount({ displayTransform: FILMIC_ID });
    type("Range scaling value", ["-", "-1", "-10", "-100"]);
    const now = filmicBag();
    expect(now.security_factor).toBe(-50);
    expect(now.black_point_source).toBeCloseTo(FILMIC_DEFAULTS.black_point_source * 0.5, 9);
    expect(now.white_point_source).toBeCloseTo(FILMIC_DEFAULTS.white_point_source * 0.5, 9);
  });

  it("couples a typed middle grey from the values before the typing, in one undo step", () => {
    mount({ displayTransform: FILMIC_ID, bag: { [`${FILMIC_ID}.custom_grey`]: true } });
    type("Middle grey value", ["0", "0.", "0.5"]);
    const shift = Math.log2(FILMIC_DEFAULTS.grey_point_source / 0.5);
    const now = filmicBag();
    expect(now.grey_point_source).toBe(0.5);
    expect(now.black_point_source).toBeCloseTo(FILMIC_DEFAULTS.black_point_source - shift, 9);
    expect(now.white_point_source).toBeCloseTo(FILMIC_DEFAULTS.white_point_source + shift, 9);
    expect(rig.commits).toEqual(["Filmic middle grey"]);
  });

  // As for AgX's; auto hardness writes the hardness with every scene write, so the start stores the one it keeps.
  describe("a gesture that ends where it started", () => {
    const ends = () => [filmicBag().black_point_source, filmicBag().white_point_source];

    it("puts the ends back after a dynamic range scaling drag out and back", () => {
      const start = { [`${FILMIC_ID}.security_factor`]: 0, [`${FILMIC_ID}.output_power`]: filmicPower(FILMIC_DEFAULTS) };
      mount({ displayTransform: FILMIC_ID, bag: start });
      for (const percent of ["30", "0"]) fireEvent.change(slider(/^Range scaling/), { target: { value: percent } });
      fireEvent.mouseUp(slider(/^Range scaling/));
      expect(ends()).toEqual([FILMIC_DEFAULTS.black_point_source, FILMIC_DEFAULTS.white_point_source]);
      expect(bag()).toEqual(start);
      expect(rig.commits).toEqual([]);
    });

    it("leaves the ends unshifted when the middle grey is retyped to its start", () => {
      const start = {
        [`${FILMIC_ID}.custom_grey`]: true,
        [`${FILMIC_ID}.grey_point_source`]: 18.45,
        [`${FILMIC_ID}.output_power`]: filmicPower(FILMIC_DEFAULTS),
      };
      mount({ displayTransform: FILMIC_ID, bag: start });
      type("Middle grey value", ["1", "18", "18.", "18.4", "18.45"]);
      expect(ends()).toEqual([FILMIC_DEFAULTS.black_point_source, FILMIC_DEFAULTS.white_point_source]);
      expect(bag()).toEqual(start);
      expect(rig.commits).toEqual([]);
    });
  });

  it("tunes the levels from the scene", async () => {
    mount({ displayTransform: FILMIC_ID, frame: SPREAD });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    expect(filmicBag().white_point_source).toBeCloseTo(Math.log2(1 / 0.1845), 9);
    expect(filmicBag().black_point_source).toBeCloseTo(Math.log2(0.0625 / 0.1845), 9);
    expect(rig.commits).toEqual(["Filmic auto tune levels"]);
  });

  it("keeps the tuned ends under a custom grey, which the grey coupling would shift", async () => {
    mount({ displayTransform: FILMIC_ID, frame: SPREAD, bag: { [`${FILMIC_ID}.custom_grey`]: true } });
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Auto tune levels" })));
    const now = filmicBag();
    expect(now.grey_point_source).toBeCloseTo(26.5625, 9);
    expect(now.white_point_source).toBeCloseTo(Math.log2(1 / 0.265625), 9);
    expect(now.black_point_source).toBeCloseTo(Math.log2(0.0625 / 0.265625), 9);
    expect(now.output_power).toBeCloseTo(filmicPower({ ...now, auto_hardness: true }), 9);
  });

  it("hides the middle grey sliders until custom values are on", () => {
    mount({ displayTransform: FILMIC_ID });
    expect(screen.queryByRole("slider", { name: /^Middle grey/ })).toBeNull();
    fireEvent.click(screen.getByRole("checkbox", { name: "Use custom middle-grey values" }));
    expect(screen.getByRole("slider", { name: /^Middle grey/ })).toBeTruthy();
  });

  it("offers neither presets nor primaries resets", () => {
    mount({ displayTransform: FILMIC_ID });
    expect(screen.queryByRole("combobox", { name: "Preset" })).toBeNull();
    expect(screen.queryByRole("combobox", { name: "Reset primaries" })).toBeNull();
  });

  it("resets to Ansel's defaults, in one undo step", () => {
    mount({ displayTransform: FILMIC_ID, bag: { [`${FILMIC_ID}.contrast`]: 2, [`${FILMIC_ID}.custom_grey`]: true } });
    act(() => resetActive());
    expect(filmicBag()).toEqual(FILMIC_DEFAULTS);
    expect(rig.commits).toEqual(["Filmic reset"]);
  });

  it("remembers its own tab apart from AgX's", () => {
    mount({ displayTransform: FILMIC_ID });
    fireEvent.click(screen.getByRole("button", { name: "Look" }));
    pick(AGX_ID);
    expect(screen.getByRole("button", { name: "Primaries" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: /^White point/ })).toBeTruthy();
    pick(FILMIC_ID);
    expect(screen.getByRole("slider", { name: /^Contrast/ })).toBeTruthy();
  });
});

describe("resetActive", () => {
  it("says it put the defaults back", () => {
    mount({ displayTransform: AGX_ID, bag: { [`${AGX_ID}.look_saturation`]: 1.7 } });
    act(() => resetActive());
    expect(rig.commits).toEqual(["AgX reset"]);
    expect(rig.details).toEqual(["Defaults"]);
  });

  it("leaves a photo on another transform alone", () => {
    mount({ displayTransform: "rendering.aces", bag: { [`${AGX_ID}.look_saturation`]: 1.7 } });
    act(() => resetActive());
    expect(bag()[`${AGX_ID}.look_saturation`]).toBe(1.7);
    expect(rig.commits).toEqual([]);
  });
});

describe("older processing", () => {
  it("marks the photo, saying in the tooltip that the core shoulder still applies", () => {
    mount({ displayTransform: AGX_ID, processVersion: 1 });
    expect(screen.getByText("Older processing").closest("span[title]")?.getAttribute("title")).toBe(OLDER_PROCESSING);
    expect(screen.queryByText(OLDER_PROCESSING)).toBeNull();
  });

  it("marks nothing on the current processing", () => {
    mount({ displayTransform: AGX_ID, processVersion: 2 });
    expect(screen.queryByText("Older processing")).toBeNull();
  });
});
