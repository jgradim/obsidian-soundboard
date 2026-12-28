/**
 * Custom SVG icons in Lucide style (24x24 viewBox, stroke-based).
 * These complement the standard Lucide icon set with audio-specific icons
 * that aren't available in Lucide.
 */

export interface CustomIcon {
  /** SVG path data for the icon */
  path: string;
}

export const CUSTOM_ICONS: Record<string, CustomIcon> = {
  "empty": {
    path: "",
  },
  "fade-in": {
    path: "M1,18L23,6L23,18L1,18Z",
  },
  "fade-out": {
    path: "M1,6L23,18L1,18L1,6Z",
  },
  "cross-fade": {
    path: "M1,18L6,18L18,6L23,6 M1,6L6,6L9,9 M15,15L18,18L23,18",
  },
  tiles: {
    path: "M1,1H10V10H1Z M14,1H23V10H14Z M1,14H10V23H1Z M14,14H23V23H14Z",
  },
  "list-add": {
    path: "M2,4L20,4 M2,11L20,11 M20,15L20,21 M17,18L23,18 M2,18L13,18",
  },
};

/** Names of custom icons, for inclusion in icon pickers */
export const CUSTOM_ICON_NAMES = Object.keys(CUSTOM_ICONS);
