import type { Tweened } from 'svelte/motion';

export type ViewBox = [number, number, number, number];

export const DEFAULT_VIEW_BOX: ViewBox = [0, 0, 2000, 900];

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Fetch the shared world map, inject it into `container`, and report the SVG
 * element plus its own viewBox. WorldMap and DreamMap both start this way; the
 * per-map differences (colouring, arcs, scratch reveal) stay in the components.
 */
export async function loadWorldMapSvg(
  container: HTMLElement
): Promise<{ svg: SVGSVGElement; viewBox: ViewBox } | null> {
  const res = await fetch('/world-map.svg');
  const svgText = await res.text();
  container.innerHTML = svgText;
  const svg = container.querySelector('svg') as SVGSVGElement | null;
  if (!svg) return null;
  svg.setAttribute('class', 'world-map-svg');
  const attr = svg.getAttribute('viewBox');
  const parsed = attr ? (attr.split(/\s+/).map(Number) as ViewBox) : null;
  return { svg, viewBox: parsed && parsed.every(Number.isFinite) ? parsed : DEFAULT_VIEW_BOX };
}

/** Zoom the tweened viewBox onto one country path, instantly if motion is reduced. */
export function zoomToPath(viewBoxTween: Tweened<ViewBox>, path: Element): void {
  const bbox = (path as unknown as SVGGraphicsElement).getBBox();
  viewBoxTween.set(padBBox(bbox), prefersReducedMotion() ? { duration: 0 } : undefined);
}

/** Zoom back out to the map's own viewBox. */
export function resetZoom(viewBoxTween: Tweened<ViewBox>, viewBox: ViewBox): void {
  viewBoxTween.set(viewBox, prefersReducedMotion() ? { duration: 0 } : undefined);
}

export function padBBox(
  bbox: { x: number; y: number; width: number; height: number },
  paddingRatio = 0.2
): ViewBox {
  const padX = bbox.width * paddingRatio;
  const padY = bbox.height * paddingRatio;
  return [bbox.x - padX, bbox.y - padY, bbox.width + padX * 2, bbox.height + padY * 2];
}
