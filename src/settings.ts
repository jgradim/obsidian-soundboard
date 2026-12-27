import { App, PluginSettingTab, type SettingDefinitionItem } from "obsidian";

import { type PluginData, type PluginSettings } from "./types";
import type Soundboard from "./plugin";
import { appState } from "./state.svelte";

import renderRootFolderSetting from "./settings/root-folder";
import renderAppearanceSettings from "./settings/appearance";
import renderSectionsSettings from "./settings/sections";
import renderDataSettings from "./settings/data";

export const DEFAULT_SETTINGS: PluginSettings = {
  rootFolder: "",
  useSections: false,
  tileSize: "s",
};

export const DEFAULT_DATA: PluginData = {
  tracks: {},
  tiles: [],
  sections: [],
};

export class SoundboardSettingsTab extends PluginSettingTab {
  plugin: Soundboard;

  private rootContainer!: HTMLElement;
  private appearanceContainer!: HTMLElement;
  private sectionsContainer!: HTMLElement;
  private dataContainer!: HTMLElement;

  constructor(app: App, plugin: Soundboard) {
    super(app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        type: "group",
        heading: "Audio files",
        cls: "soundboard-settings-group",
        items: [
          {
            name: "Root folder location",
            desc: "Sound files in this folder and subfolders will be available to use.",
            control: {
              type: "folder",
              key: "rootFolder",
              placeholder: "/",
            },
          },
        ],
      },
      {
        type: "group",
        heading: "Appearance",
        cls: "soundboard-settings-group",
        items: [
          {
            name: "Tile size",
            control: {
              type: "dropdown",
              key: "tileSize",
              options: {
                s: "Small",
                m: "Medium",
                l: "Large",
              },
            },
          },
        ],
      },
      {
        type: "group",
        heading: "Soundboard sections",
        cls: "soundboard-settings-group",
        items: [
          {
            name: "Use sections",
            desc: "Toggle between single or multiple soundboards",
            control: {
              type: "toggle",
              key: "useSections",
            },
          },
        ],
      },
    ];
  }

  getControlValue(key: string): unknown {
    switch (key) {
      case "rootFolder":
        return appState.settings.rootFolder;
      case "useSections":
        return appState.settings.useSections;
      case "tileSize":
        return appState.settings.tileSize;
      default:
        return undefined;
    }
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    switch (key) {
      case "rootFolder":
        if (typeof value === "string") {
          await this.plugin.onRootFolderChanged(value);
        }
        break;
      case "useSections":
        if (typeof value === "boolean") {
          appState.settings.useSections = value;
          await this.plugin.saveConfig();
          await this.plugin.loadConfig();
        }
        break;
      case "tileSize":
        if (typeof value === "string" && ["s", "m", "l"].includes(value)) {
          appState.settings.tileSize = value as "s" | "m" | "l";
          await this.plugin.saveConfig();
          await this.plugin.loadConfig();
        }
        break;
    }
  }

  display(): void {
    this.render();
  }

  render(): void {
    const { containerEl } = this;

    containerEl.empty();

    this.rootContainer = containerEl.createDiv();
    this.appearanceContainer = containerEl.createDiv();
    this.sectionsContainer = containerEl.createDiv();
    // this.dataContainer = containerEl.createDiv();

    this.renderRootFolder();
    this.renderAppearance();
    this.renderSections();
    // this.renderClearData();
  }

  renderRootFolder(): void {
    renderRootFolderSetting(this.rootContainer, this);
  }

  renderAppearance(): void {
    renderAppearanceSettings(this.appearanceContainer, this);
  }

  renderSections(): void {
    renderSectionsSettings(this.sectionsContainer, this);
  }

  renderClearData(): void {
    renderDataSettings(this.dataContainer, this);
  }
}
