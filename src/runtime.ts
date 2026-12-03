// Parametric Tone Mappers, a Safelight extension. GPL-3.0-or-later. See LICENSE.

// The API captured at activate(), and createElement off the app's React
// (an extension must never bundle its own copy: a second React breaks hooks).

import type { Attributes, ComponentType, ReactElement, ReactNode } from "react";
import type { SafelightAPI } from "./safelight";

let current: SafelightAPI | null = null;

export function initRuntime(host: SafelightAPI): void {
  current = host;
}

export function api(): SafelightAPI {
  if (!current) throw new Error("[parametric-tonemappers] api() called before activate()");
  return current;
}

/** A component's props with its children optional: they can come as the
 *  trailing arguments instead, as Row, Stack and Section take them. */
type ElementProps<P> = Attributes & Omit<P, "children"> & { children?: ReactNode };

export function h<P extends object>(type: string, props?: (Attributes & P) | null, ...children: ReactNode[]): ReactElement;
export function h<P extends object>(type: ComponentType<P>, props?: ElementProps<P> | null, ...children: ReactNode[]): ReactElement;
export function h<P extends object>(
  type: string | ComponentType<P>,
  props?: (Attributes & P) | null,
  ...children: ReactNode[]
): ReactElement {
  return api().react.createElement(type, props, ...children);
}
