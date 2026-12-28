import { setIcon as obsidianSetIcon } from "obsidian";
import { CUSTOM_ICONS } from "../constants/custom-icons";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Renders an icon into the given element.
 * Supports both Lucide icons (via Obsidian's setIcon) and custom SVG icons.
 */
export function setIcon(el: HTMLElement, name: string): void {
  const custom = CUSTOM_ICONS[name];
  if (custom) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "svg-icon");
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", custom.path);
    svg.appendChild(path);

    el.empty();
    el.appendChild(svg);
  } else {
    obsidianSetIcon(el, name);
  }
}
