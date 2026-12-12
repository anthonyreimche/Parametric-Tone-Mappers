// Parametric Tone Mappers, a Safelight extension. GPL-3.0-or-later. See LICENSE.

// The Parametric Tone Mappers panel: the settings of the transform the open photo renders
// with, laid out as its upstream lays them out (controls.ts), or a way to
// switch to one when it renders with another.

import type { ReactElement, ReactNode } from "react";
import { AGX_PARAMS } from "../agx/params";
import { AGX_ID } from "../agx/transform";
import { agxAutoTune, agxReadExposure, filmicAutoTune, measureScene, type FrameStats } from "../autotune";
import { FILMIC_PARAMS } from "../filmic/params";
import { FILMIC_ID } from "../filmic/transform";
import { defaults, qualify, readParams, unqualify, withinRange, type ParamTable, type ParamValues } from "../param-table";
import { api, h } from "../runtime";
import type { NoticeHandle } from "../safelight";
import { SIGMOID_PARAMS } from "../sigmoid/params";
import { SIGMOID_ID } from "../sigmoid/transform";
import { AGX_TABS, FILMIC_TABS, SIGMOID_TABS, type ActionId, type Control, type SectionSpec, type TabSpec, type Unit } from "./controls";
import { CurveGraph, agxGraph, filmicGraph, sigmoidGraph, type GraphData } from "./Graph";
import { agxEdit, agxPivotEv, agxPivotX, agxSetFromAbove, filmicDirect, filmicEdit, filmicLatitudeBalance } from "./model";
import { AGX_PRESETS, AGX_PRIMARIES, SIGMOID_PRESETS } from "./presets";

/** The extension's own name, as the dock's header and the View menu show a one-panel extension; the core
 *  Panel drops its own header and insets the content only under a dock panel of the same title. */
export const PANEL_TITLE = "Parametric Tone Mappers";
export const OLDER_PROCESSING =
  "This photo uses the older processing, so Safelight's own highlight shoulder still runs before the transform. Use Update processing in Develop's status bar to give the transform the full range.";
export const AUTO_UNSUPPORTED = "Auto tune needs a Safelight build that can measure the scene before the display transform.";
export const AUTO_NO_FRAME = "Nothing to measure: no photo is rendered yet, or this GPU has no float render targets.";

type Patch<T extends ParamTable> = Partial<ParamValues<T>>;

// `raw` writes the patch without the transform's GUI couplings: upstream's
// pickers and presets set their fields inside a GUI freeze, so a coupling
// would shift the ends they just set.
type Action<T extends ParamTable> =
  | { label: string; scene: true; raw?: true; run(p: ParamValues<T>, stats: FrameStats): Patch<T> }
  | { label: string; scene: false; raw?: true; run(p: ParamValues<T>, exposure: number): Patch<T> };

/** One slider gesture: a drag, a key press or a typed number. Its live writes
 *  couple from the params it started from, as upstream couples a value once,
 *  so the keystrokes of a typed number or the frames of a drag land where one
 *  jump to the last value would. The first write starts it; the commit ends it. */
interface Gesture<T extends ParamTable> {
  from(): ParamValues<T>;
  write(patch: Patch<T>): void;
  commit(label: string, detail?: string): void;
}

/** What the panel draws for a control only one transform has (AgX's pivot in
 *  EV, filmic's highlights/shadows); null for every other kind. */
type Special<T extends ParamTable> = (c: Control<ParamValues<T>>, p: ParamValues<T>, gesture: Gesture<T>) => ReactNode;

interface TransformUi<T extends ParamTable> {
  id: string;
  name: string;
  table: T;
  tabs: readonly TabSpec<ParamValues<T>>[];
  edit(prev: ParamValues<T>, patch: Patch<T>): Patch<T>;
  graph(p: ParamValues<T>): GraphData;
  actions: Partial<Record<ActionId, Action<T>>>;
  special: Special<T>;
  presets?: readonly { name: string; params: ParamValues<T> }[];
  /** "Reset primaries" sets, shown on the tab of that value. */
  resets?: { tab: string; sets: Readonly<Record<string, Patch<T>>> };
}

const decimals = (step: number): number => (String(step).split(".")[1] ?? "").length;

/** A value as its slider shows it: snapped to the step, since the core Slider
 *  prints the value it is handed. Display only; the stored value is untouched. */
const shown = (value: number, step: number): number => Number((Math.round(value / step) * step).toFixed(decimals(step)));

const UNIT_NAMES: Readonly<Record<Unit, string>> = { "": "", EV: "EV", "%": "percent", "°": "degrees" };

/** The core panels' slider labels carry no unit, and the label column has no room for one, so the tooltip
 *  names it where its text doesn't already. */
function withUnit(tooltip: string, unit: Unit): string {
  if (!unit || tooltip.includes(unit)) return tooltip;
  return `${tooltip}${/[.!?]$/.test(tooltip) ? "" : "."} Measured in ${UNIT_NAMES[unit]}.`;
}

interface SliderSpec {
  label: string;
  tooltip: string;
  unit: Unit;
  value: number;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  onChange(v: number): void;
  onCommit(): void;
}

function slider({ label, tooltip, unit, value, min, max, ...rest }: SliderSpec): ReactElement {
  const host = api();
  const now = shown(value, rest.step);
  // The tooltip with its unit is one message, keyed by its English.
  const title = host.i18n.t(withUnit(tooltip, unit));
  // A stored value past upstream's soft range widens the span to it, so the slider doesn't pull it back.
  return h(host.components.Slider, {
    key: label,
    label: host.i18n.t(label),
    title,
    value: now,
    min: Math.min(min, now),
    max: Math.max(max, now),
    ...rest,
  });
}

const agxSpecial: Special<typeof AGX_PARAMS> = (c, p, gesture) => {
  if (c.kind !== "pivot") return null;
  return slider({
    label: c.label,
    tooltip: c.tooltip,
    unit: "EV",
    value: agxPivotEv(p),
    min: p.range_black_relative_ev,
    max: p.range_white_relative_ev,
    step: 0.01,
    defaultValue: 0,
    onChange: (ev) => {
      const from = gesture.from();
      gesture.write({ curve_pivot_x: agxPivotX({ black: from.range_black_relative_ev, white: from.range_white_relative_ev }, ev) });
    },
    onCommit: () => gesture.commit(c.label, `${shown(agxPivotEv(p), 0.01)} EV`),
  });
};

const filmicSpecial: Special<typeof FILMIC_PARAMS> = (c, p, gesture) => {
  if (c.kind !== "direct") return null;
  return slider({
    label: c.label,
    tooltip: c.tooltip,
    unit: "%",
    value: filmicDirect(p)[c.side],
    min: c.min,
    max: c.max,
    step: 0.1,
    defaultValue: c.reset,
    onChange: (v) => {
      const from = gesture.from();
      const was = filmicDirect(from);
      gesture.write(c.side === "toe" ? filmicLatitudeBalance(from, v, was.shoulder) : filmicLatitudeBalance(from, was.toe, v));
    },
    onCommit: () => gesture.commit(c.label, `${shown(filmicDirect(p)[c.side], 0.1)}%`),
  });
};

const AGX_UI: TransformUi<typeof AGX_PARAMS> = {
  id: AGX_ID,
  name: "AgX",
  table: AGX_PARAMS,
  tabs: AGX_TABS,
  edit: agxEdit,
  graph: agxGraph,
  special: agxSpecial,
  actions: {
    agxAutoTune: { label: "AgX auto tune levels", scene: true, run: agxAutoTune },
    agxReadExposure: { label: "AgX read exposure", scene: false, run: agxReadExposure },
    agxSetFromAbove: { label: "AgX set from above", scene: false, run: agxSetFromAbove },
  },
  presets: AGX_PRESETS,
  resets: { tab: "primaries", sets: AGX_PRIMARIES },
};

const FILMIC_UI: TransformUi<typeof FILMIC_PARAMS> = {
  id: FILMIC_ID,
  name: "Filmic",
  table: FILMIC_PARAMS,
  tabs: FILMIC_TABS,
  edit: filmicEdit,
  graph: filmicGraph,
  special: filmicSpecial,
  actions: { filmicAutoTune: { label: "Filmic auto tune levels", scene: true, raw: true, run: filmicAutoTune } },
};

// darktable's sigmoid couples no sliders; its GUI only hides controls (gui_changed, sigmoid.c L864-875).
const SIGMOID_UI: TransformUi<typeof SIGMOID_PARAMS> = {
  id: SIGMOID_ID,
  name: "Sigmoid",
  table: SIGMOID_PARAMS,
  tabs: SIGMOID_TABS,
  edit: (_prev, patch) => patch,
  graph: sigmoidGraph,
  special: () => null,
  actions: {},
  presets: SIGMOID_PRESETS,
};

function choose(id: string, name: string): void {
  const dev = api().stores.useDevelopStore.getState();
  dev.setParam("displayTransform", id);
  void dev.commitEdit("Display transform", { detail: name });
}

function resetTo<T extends ParamTable>(ui: TransformUi<T>): void {
  const dev = api().stores.useDevelopStore.getState();
  dev.setDynParams(qualify(ui.id, defaults(ui.table)));
  void dev.commitEdit(`${ui.name} reset`, { detail: "Defaults" });
}

/** Resets the open photo's transform to upstream's defaults (PanelContribution.onReset). */
export function resetActive(): void {
  const host = api();
  const id = host.pipelines.effectiveId(host.stores.useDevelopStore.getState().params.displayTransform);
  if (id === AGX_ID) resetTo(AGX_UI);
  else if (id === FILMIC_ID) resetTo(FILMIC_UI);
  else if (id === SIGMOID_ID) resetTo(SIGMOID_UI);
}

function Inactive(): ReactElement {
  const ui = api().ui;
  const t = api().i18n.useT();
  const switchTitle = (name: string): string => t("Render this photo with {name} and edit its settings here", { name });
  return h(
    ui.Row,
    { gap: 6, wrap: true },
    h(ui.Button, { title: switchTitle("AgX"), onClick: () => choose(AGX_ID, "AgX") }, t("Use AgX (parametric)")),
    h(ui.Button, { title: switchTitle("Filmic RGB"), onClick: () => choose(FILMIC_ID, "Filmic RGB") }, t("Use Filmic RGB (parametric)")),
    h(ui.Button, { title: switchTitle("Sigmoid"), onClick: () => choose(SIGMOID_ID, "Sigmoid") }, t("Use Sigmoid (parametric)")),
  );
}

export function TonePanel(): ReactElement {
  const t = api().i18n.useT();
  return h(api().components.Panel, { id: PANEL_TITLE, title: t(PANEL_TITLE), children: h(Transform, null) });
}

function Transform(): ReactElement {
  const host = api();
  const { useDevelopStore, usePipelineStore } = host.stores;
  const pick = useDevelopStore((s) => s.params.displayTransform);
  const processVersion = useDevelopStore((s) => s.params.processVersion);
  const photoId = useDevelopStore((s) => s.photoId);
  // A photo without a pick follows the Preferences default, so a change of it draws again.
  usePipelineStore((s) => s.activeId);
  const id = host.pipelines.effectiveId(pick);
  // Keyed per transform and photo, so either change starts from the saved tab, with no notice and no gesture.
  const key = `${id}:${photoId}`;
  if (id === AGX_ID) return h(Body<typeof AGX_PARAMS>, { key, ui: AGX_UI, processVersion });
  if (id === FILMIC_ID) return h(Body<typeof FILMIC_PARAMS>, { key, ui: FILMIC_UI, processVersion });
  if (id === SIGMOID_ID) return h(Body<typeof SIGMOID_PARAMS>, { key, ui: SIGMOID_UI, processVersion });
  return h(Inactive, null);
}

/** `processVersion` is the photo's, as the pick and Exposure are, wherever the panel is shown.
 *  The transform's own values come from the param scope. */
interface BodyProps<T extends ParamTable> {
  ui: TransformUi<T>;
  processVersion: number | undefined;
}

function Body<T extends ParamTable>({ ui, processVersion }: BodyProps<T>): ReactElement {
  const host = api();
  const { useEffect, useRef, useState } = host.react;
  const kit = host.ui;
  const t = host.i18n.useT();
  const dev = host.stores.useDevelopStore;
  const scope = host.develop.useParamScope();
  const tabKey = `${ui.id}.tab`;
  const [tab, setTab] = useState<string>(() => host.settings.get(tabKey, ui.tabs[0].value));
  const notice = useRef<NoticeHandle | null>(null);
  // Keyed per transform and photo, so a notice goes when either changes.
  useEffect(() => () => notice.current?.close(), []);
  // The collapsibles' state lives in settings; this re-renders when one flips.
  const [, bump] = useState(0);
  // A gesture's start: its params, the bag as it stored them, and the bag keys the gesture's writes have set.
  const started = useRef<{ from: ParamValues<T>; stored: Readonly<Record<string, unknown>>; keys: Set<string> } | null>(null);
  // The scope is renewed whenever its bag changes, so a render reads the values it was handed; a write
  // that follows an await reads them again, to edit what is there when it lands.
  const read = (): ParamValues<T> => readParams(ui.table, unqualify(ui.id, scope.getParams()));
  const p = read();
  const base = defaults(ui.table);

  // The couplings see the patch held to the hard range, as upstream's sliders hold a value before they couple it.
  const coupled = (from: ParamValues<T>, patch: Patch<T>, raw: boolean): Record<string, unknown> => {
    const held = withinRange(ui.table, patch);
    return qualify(ui.id, withinRange(ui.table, raw ? held : ui.edit(from, held)));
  };
  /** A history label that names its transform, so "Highlights" here isn't read as Basic's. */
  const named = (label: string): string => (label.startsWith(ui.name) ? label : `${ui.name} ${label.charAt(0).toLowerCase()}${label.slice(1)}`);
  /** A toggle, menu, button or preset: written and committed at once, coupled from the params as they are. */
  const write = (patch: Patch<T>, label: string, detail: string, raw = false) => {
    scope.setParams(coupled(read(), patch, raw));
    scope.commit(named(label), { detail });
  };
  const format = (key: string, value: number): string => host.params.format(`${ui.id}.${key}`, value);
  const sliderLabels = new Map(
    ui.tabs.flatMap((t) => t.sections.flatMap((s) => s.controls.flatMap((c) => (c.kind === "slider" ? [[String(c.key), c.label] as const] : [])))),
  );
  /** A patch as the sliders it moved show it: "White point 6.5 EV · Black point -10 EV". */
  const summary = (patch: Patch<T>): string =>
    Object.entries(patch)
      .flatMap(([key, value]) => (typeof value === "number" && sliderLabels.has(key) ? [`${sliderLabels.get(key)} ${format(key, value)}`] : []))
      .join(" · ");
  const start = () => (started.current ??= { from: read(), stored: scope.getParams(), keys: new Set<string>() });
  const gesture: Gesture<T> = {
    from: () => start().from,
    // A key an earlier write set goes back to what the start stored unless this write sets it too, so the bag
    // holds what one jump from the start would, where this value skips a coupling an earlier one made.
    write: (patch) => {
      const { from, stored, keys } = start();
      const next = coupled(from, patch, false);
      for (const k of Object.keys(next)) keys.add(k);
      const laid: Record<string, unknown> = {};
      for (const k of keys) laid[k] = k in next ? next[k] : stored[k];
      scope.setParams(laid);
    },
    commit: (label, detail) => {
      started.current = null;
      scope.commit(named(label), { detail });
    },
  };
  // A one-key patch: `key` is one of the table's keys and `value` has its param's type.
  const one = (key: string, value: number | boolean): Patch<T> => ({ [key]: value }) as Patch<T>;

  const run = async (id: ActionId) => {
    const action = ui.actions[id];
    if (!action) return;
    notice.current?.close();
    notice.current = null;
    if (!action.scene) {
      const patch = action.run(read(), dev.getState().params.exposure);
      return write(patch, action.label, summary(patch), action.raw);
    }
    const photo = dev.getState().photoId;
    let stats: FrameStats | "unsupported" | "no frame";
    try {
      stats = await measureScene(host);
    } catch {
      stats = "no frame";
    }
    // A capture belongs to the photo and the transform it started on.
    const now = dev.getState();
    if (now.photoId !== photo || host.pipelines.effectiveId(now.params.displayTransform) !== ui.id) return;
    if (stats === "unsupported") notice.current = kit.notify({ message: host.i18n.t(AUTO_UNSUPPORTED), tone: "warning" });
    else if (stats === "no frame") notice.current = kit.notify({ message: host.i18n.t(AUTO_NO_FRAME), tone: "warning" });
    else {
      const patch = action.run(read(), stats);
      write(patch, action.label, summary(patch), action.raw);
    }
  };

  const control = (c: Control<ParamValues<T>>, i: number): ReactNode => {
    if ("when" in c && c.when && !c.when(p)) return null;
    switch (c.kind) {
      case "slider":
        return slider({
          label: c.label,
          tooltip: c.tooltip,
          unit: c.unit,
          value: (p[c.key] as number) * c.scale,
          min: c.min,
          max: c.max,
          step: c.step,
          defaultValue: (c.reset ?? (base[c.key] as number)) * c.scale,
          onChange: (v) => gesture.write(one(c.key, v / c.scale)),
          onCommit: () => gesture.commit(c.label, format(String(c.key), read()[c.key] as number)),
        });
      case "toggle":
        return h(kit.Toggle, {
          key: c.key,
          checked: p[c.key] as boolean,
          label: t(c.label),
          title: t(c.tooltip),
          onChange: (v: boolean) => write(one(c.key, v), c.label, v ? "On" : "Off"),
        });
      case "select": {
        const v = p[c.key] as number;
        // base_primaries 0 (export profile) isn't offered; it renders in the working space.
        const offered = c.options.some(([o]) => o === v) ? v : c.options[1][0];
        const menu = h(kit.Select, {
          key: c.key,
          ariaLabel: t(c.label),
          title: t(c.tooltip),
          value: String(offered),
          options: c.options.map(([o, label]) => ({ value: String(o), label: t(label) })),
          onChange: (s: string) => write(one(c.key, Number(s)), c.label, format(String(c.key), Number(s))),
        });
        // The heading of the section a menu opens names it; a field label would stack a second heading in the same look.
        return i === 0 ? menu : h(kit.Field, { key: c.key, label: t(c.label) }, menu);
      }
      case "action": {
        const unsupported = ui.actions[c.id]?.scene === true && !host.develop.captureFloatFrame;
        const greyed = c.enabled !== undefined && !c.enabled(p);
        return h(
          kit.Button,
          { key: c.id, size: "sm", disabled: unsupported || greyed, title: t(unsupported ? AUTO_UNSUPPORTED : c.tooltip), onClick: () => void run(c.id) },
          t(c.label),
        );
      }
      case "graph":
        return h(CurveGraph, { key: `graph-${i}`, ...ui.graph(p) });
      default:
        return ui.special(c, p, gesture);
    }
  };

  const section = (s: SectionSpec<ParamValues<T>>): ReactNode => {
    if (s.when && !s.when(p)) return null;
    const openKey = `${ui.id}.open.${s.title}`;
    const open = !s.collapsed || host.settings.get(openKey, false);
    // "Show curve" already starts with the verb the toggle's name adds.
    const noun = s.title.toLowerCase().replace(/^show /, "");
    const toggle = s.collapsed
      ? h(
          kit.Button,
          {
            variant: "ghost",
            size: "sm",
            "aria-label": t(`${open ? "Hide" : "Show"} ${noun}`),
            onClick: () => {
              host.settings.set(openKey, !open);
              bump((n) => n + 1);
            },
          },
          open ? t("Hide") : t("Show"),
        )
      : undefined;
    return h(kit.Section, { key: s.title, title: t(s.title), right: toggle }, open ? h(kit.Stack, { gap: 2 }, ...s.controls.map(control)) : null);
  };

  const menu = (label: string, names: readonly string[], apply: (name: string) => void): ReactElement =>
    h(kit.Select, { key: label, ariaLabel: t(label), placeholder: t(label), value: "", options: names.map((n) => ({ value: n, label: t(n) })), onChange: apply });

  // A tab upstream's GUI would hide gives way to the first, which is always shown.
  const tabs = ui.tabs.filter((t) => !t.when || t.when(p));
  const active = tabs.find((t) => t.value === tab) ?? tabs[0];
  const { presets, resets } = ui;
  return h(
    kit.Stack,
    { gap: 10 },
    (processVersion ?? 1) < 2 ? h("span", { title: t(OLDER_PROCESSING), style: { alignSelf: "flex-start" } }, h(kit.Badge, null, t("Older processing"))) : null,
    presets
      ? menu("Preset", presets.map((x) => x.name), (name) => {
          const preset = presets.find((x) => x.name === name);
          if (preset) write(preset.params, `${ui.name} preset: ${name}`, name, true);
        })
      : null,
    tabs.length > 1
      ? h(kit.SegmentedControl, {
          value: active.value,
          options: tabs.map((spec) => ({ value: spec.value, label: t(spec.label), title: t(spec.tooltip) })),
          onChange: (v: string) => {
            host.settings.set(tabKey, v);
            setTab(v);
          },
        })
      : null,
    resets && active.value === resets.tab
      ? menu("Reset primaries", Object.keys(resets.sets), (name) => {
          const set = resets.sets[name];
          if (set) write(set, `${ui.name} reset primaries: ${name}`, name);
        })
      : null,
    ...active.sections.map(section),
  );
}
