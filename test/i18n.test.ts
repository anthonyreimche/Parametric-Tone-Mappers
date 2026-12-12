// @vitest-environment jsdom
/// <reference types="vite/client" />
// Parametric Tone Mappers in the interface's language (Safelight 3.2.11, #326).
// Its text is keyed by the English: the panel reads it through api.i18n, and
// what it registers (the panel's title, the three transforms' names and
// descriptions) Safelight translates under the same keys. Every locale file
// translates every key the extension shows. Undo's step names, preset names in
// History and the transforms' param labels stay in English.

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import * as React from "react";
import { afterEach, describe, expect, it } from "vitest";
import manifest from "../safelight.json";
import { AGX_ID, agxTransform } from "../src/agx/transform";
import { FILMIC_ID, filmicTransform } from "../src/filmic/transform";
import { activate } from "../src/index";
import { AGX_TABS, FILMIC_TABS, SIGMOID_TABS, type TabSpec } from "../src/panel/controls";
import { AUTO_NO_FRAME, AUTO_UNSUPPORTED, TonePanel } from "../src/panel/Panel";
import { initRuntime } from "../src/runtime";
import { SIGMOID_ID, sigmoidTransform } from "../src/sigmoid/transform";
import { fakeApi, type Rig, type RigOptions } from "./support/fake-api";

const LOCALES = import.meta.glob<Record<string, string>>("../locales/*.json", { eager: true, import: "default" });
const locale = (code: string): Record<string, string> => LOCALES[`../locales/${code}.json`];
const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

afterEach(cleanup);

const TRANSFORMS: readonly { id: string; tabs: readonly TabSpec<never>[] }[] = [
  { id: AGX_ID, tabs: AGX_TABS },
  { id: FILMIC_ID, tabs: FILMIC_TABS },
  { id: SIGMOID_ID, tabs: SIGMOID_TABS },
];

/** Each switch a `when` reads, both ways, by transform. */
const SWITCHES: Readonly<Record<string, readonly Record<string, unknown>[]>> = {
  [AGX_ID]: [
    {},
    { auto_gamma: true, disable_primaries_adjustments: false, completely_reverse_primaries: false },
    { auto_gamma: false, disable_primaries_adjustments: true },
    { completely_reverse_primaries: true },
  ],
  [FILMIC_ID]: [{}, { custom_grey: true, auto_hardness: false }, { custom_grey: false, auto_hardness: true }],
  [SIGMOID_ID]: [{}, { color_processing: 0 }, { color_processing: 1 }],
};

function mount(o: RigOptions): Rig {
  const rig = fakeApi(o);
  rig.api.registerPipeline(agxTransform());
  rig.api.registerPipeline(filmicTransform());
  rig.api.registerPipeline(sigmoidTransform());
  initRuntime(rig.api);
  render(React.createElement(TonePanel));
  return rig;
}

/** The panel in every state it has: each transform on each tab, with its
 *  collapsed sections shut and open, each `when` both ways, on the older
 *  processing and with no scene capture; and the switch for another transform. */
function sweep(): Set<string> {
  const keys = new Set<string>();
  const take = (rig: Rig) => {
    for (const k of rig.asked) keys.add(k);
    cleanup();
  };
  take(mount({ displayTransform: "core.pipeline" }));
  for (const { id, tabs } of TRANSFORMS) {
    for (const values of SWITCHES[id]) {
      const bag = Object.fromEntries(Object.entries(values).map(([k, v]) => [`${id}.${k}`, v]));
      for (const tab of tabs) {
        for (const open of [false, true]) {
          const settings: [string, unknown][] = [[`${id}.tab`, tab.value]];
          for (const s of tab.sections) if (s.collapsed) settings.push([`${id}.open.${s.title}`, open]);
          const o: RigOptions = { displayTransform: id, bag, processVersion: open ? 1 : 2, frame: open ? "missing" : null };
          const mounted = fakeApi(o);
          for (const [k, v] of settings) mounted.settings.set(k, v);
          mounted.api.registerPipeline(agxTransform());
          mounted.api.registerPipeline(filmicTransform());
          mounted.api.registerPipeline(sigmoidTransform());
          initRuntime(mounted.api);
          render(React.createElement(TonePanel));
          take(mounted);
        }
      }
    }
  }
  return keys;
}

/** Every key the extension shows: what it registers, what its panel asks for
 *  in every state it has, and the notices an Auto tune can post. */
function shownKeys(): Set<string> {
  const keys = new Set<string>([manifest.name, AUTO_UNSUPPORTED, AUTO_NO_FRAME]);
  const rig = fakeApi();
  activate(rig.api);
  for (const p of rig.panels) keys.add(p.title);
  for (const c of rig.pipelines) {
    keys.add(c.name);
    if (c.description) keys.add(c.description);
  }
  for (const k of sweep()) keys.add(k);
  return keys;
}

describe("Parametric Tone Mappers in other languages", () => {
  it("declares the languages it ships, and needs the Safelight that reads them", () => {
    const files = Object.keys(LOCALES).map((f) => f.replace(/^\.\.\/locales\/|\.json$/g, "")).sort();
    expect([...manifest.languages.available].sort()).toEqual(files);
    expect(manifest.minAppVersion).toBe("3.2.11");
  });

  it("asks for every control's name and tooltip in some state", () => {
    const keys = [...sweep()];
    for (const { tabs } of TRANSFORMS) {
      for (const tab of tabs) {
        expect(keys).toContain(tab.label);
        expect(keys).toContain(tab.tooltip);
        for (const s of tab.sections) {
          expect(keys).toContain(s.title);
          for (const c of s.controls) {
            if (!("label" in c)) continue;
            expect(keys, c.label).toContain(c.label);
            expect(keys.some((k) => k.startsWith(c.tooltip)), c.tooltip).toBe(true);
          }
        }
      }
    }
  });

  it("translates every key it shows, in every language, with the same placeholders", () => {
    const keys = [...shownKeys()].sort();
    for (const code of manifest.languages.available) {
      const table = locale(code);
      expect(keys.filter((k) => !(k in table)), `${code} is missing`).toEqual([]);
      expect(Object.keys(table).filter((k) => !keys.includes(k)), `${code} has unused`).toEqual([]);
      for (const k of keys) expect(placeholders(table[k]), `${code} ${k}`).toEqual(placeholders(k));
    }
  });

  it("shows the panel in the language in use, and keeps Undo's step names in English", () => {
    const fr = locale("fr");
    const rig = mount({ displayTransform: AGX_ID, language: "fr", messages: fr });
    expect(screen.getByRole("button", { name: fr.Settings })).toBeTruthy();
    expect(screen.getByRole("region", { name: fr["Input exposure range"] })).toBeTruthy();
    expect(screen.getByRole("button", { name: fr["Auto tune levels"] })).toBeTruthy();
    expect(screen.queryByRole("slider", { name: "White point" })).toBeNull();
    const white = screen.getByRole("slider", { name: fr["White point"] });
    fireEvent.change(white, { target: { value: "5" } });
    fireEvent.mouseUp(white);
    expect(rig.commits).toEqual(["AgX white point"]);
  });

  it("offers the switch to each transform in the language in use", () => {
    const de = locale("de");
    mount({ displayTransform: "core.pipeline", language: "de", messages: de });
    const agx = screen.getByRole("button", { name: de["Use AgX (parametric)"] });
    expect(agx.title).toBe(de["Render this photo with {name} and edit its settings here"].replace("{name}", "AgX"));
  });
});
