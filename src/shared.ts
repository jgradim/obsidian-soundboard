import { TFile, type TAbstractFile } from "obsidian";
import * as v from "valibot";

import { TILE_DEFAULT_VOLUME } from "./constants/tile";
import { SectionSchema, type Section, type Tile, type TileSize, type Track } from "./types";

export const allowedAudioExtensions = ["flac", "mp3", "mp4", "ogg", "wav"];

export const buildDefaultSection = (): Section => v.parse(SectionSchema, {
  name: "Untitled",
  tiles: [],
  autoplay: false,
  repeat: false,
  visible: true,
});

export const buildDefaultTile = (): Tile => ({
  track: null,
  volume: TILE_DEFAULT_VOLUME,
  loop: false,
});

export const buildTrack = (path: string): Track => ({
  path,
  uri: "",
  name: filename(path),
  icon: "music",
  bg: "#242424",
  fg: "#895bf2",
});

export const tileUid = (sectionIdx: number | null, idx: number): string => {
  return sectionIdx === null ? `tile-${idx}` : `tile-${sectionIdx}-${idx}`;
};

export const isSoundboardFile = (
  file: TAbstractFile,
  rootFolder: string,
): file is TFile => {
  return (
    file instanceof TFile &&
    file.path.startsWith(rootFolder) &&
    allowedAudioExtensions.includes(file.extension)
  );
};

export const isTileSize = (value: string): value is TileSize => {
  return ["s", "m", "l"].includes(value);
};

export const sortTracksByPath = (a: Track, b: Track): number => {
  return a.path.localeCompare(b.path);
};

export const groupTracksBySubfolder = (
  tracks: Record<string, Track>,
  rootFolder: string,
): Record<string, Array<Track>> => {
  const trackArray = Object.values(tracks);
  trackArray.sort(sortTracksByPath);

  return trackArray.reduce(
    (all: Record<string, Array<Track>>, track: Track) => {
      let subfolder = track.path
        .replace(rootFolder, "")
        .split("/")
        .filter((s) => s.length > 0)
        .slice(0, -1)
        .join("/");

      // some tracks may not be organized in subfolders, avoid empty label
      if (subfolder.length === 0) subfolder = "/";

      all[subfolder] = [...(all[subfolder] ?? []), track];

      return all;
    },
    {},
  );
};

export const filename = (path: string): string =>
  path.split("/").slice(-1)[0] ?? "";
