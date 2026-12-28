import { setTooltip } from "obsidian";
import type { Attachment } from "svelte/attachments";
import { setIcon } from "./set-icon";

// Attachments
export const icon = (name: string): Attachment<HTMLElement> =>
  (containerEl: HTMLElement) => {
    setIcon(containerEl, name);
  }

export const tooltip = (text: string): Attachment<HTMLElement> =>
  (containerEl: HTMLElement) => {
    setTooltip(containerEl, text);
  }
