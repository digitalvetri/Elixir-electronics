/** DOM nodes for each callout, registered by the page and positioned by the render loop. */
export const calloutDom = new Map<string, { root: HTMLElement; label: HTMLElement; path: SVGPathElement; dot: SVGCircleElement }>();
