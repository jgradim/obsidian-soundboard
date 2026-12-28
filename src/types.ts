import * as v from "valibot";

export const TrackSchema = v.object({
  path: v.string(),
  uri: v.string(),
  name: v.string(),
  icon: v.string(),
  bg: v.string(),
  fg: v.string(),
});

export const TileSchema = v.object({
  track: v.nullable(v.string()),
  volume: v.number(),
  loop: v.boolean(),
});

export const SectionModeSchema = v.picklist(["tiles", "list"])

export const SectionSchema = v.object({
  name: v.nullable(v.string()),
  tiles: v.array(TileSchema),
  autoplay: v.boolean(),
  repeat: v.boolean(),
  visible: v.boolean(),
  mode: v.optional(SectionModeSchema, "tiles"),
  volume: v.optional(v.number(), 1)
});

export const PlaylistSchema = v.object({
  name: v.nullable(v.string()),
  tiles: v.array(TileSchema),
  autoplay: v.boolean(),
  repeat: v.boolean(),
  expanded: v.optional(v.boolean(), true),
  mode: v.optional(v.picklist(["tiles", "list"]), "tiles"),
  volume: v.optional(v.number(), 1)
})

export const TileSizeSchema = v.picklist(["s", "m", "l"]);

export const PluginSettingsSchema = v.object({
  rootFolder: v.string(),
  useSections: v.boolean(),
  tileSize: TileSizeSchema,
});

export const PluginDataSchema = v.object({
  tracks: v.record(v.string(), TrackSchema),
  tiles: v.array(TileSchema),
  sections: v.array(SectionSchema),
});

export const PluginConfigurationSchema = v.object({
  settings: PluginSettingsSchema,
  data: PluginDataSchema,
});

export const AppStateSchema = v.object({
  settings: PluginSettingsSchema,
  tracks: v.record(v.string(), TrackSchema),
  tiles: v.array(TileSchema),
  sections: v.array(SectionSchema),
});

export const SoundboardDataSchema = v.object({
  settings: v.object({
    rootFolder: v.optional(v.string(), ""),
    useSections: v.optional(v.boolean(), false),
    tileSize: v.optional(v.picklist(["s", "m", "l"]), "s"),
  }),
  data: v.object({
    tracks: v.optional(v.record(v.string(), TrackSchema), {}),
    tiles: v.optional(v.array(TileSchema), []),
    sections: v.optional(v.array(SectionSchema), []),
  }),
});

export type Track = v.InferOutput<typeof TrackSchema>;
export type Tile = v.InferOutput<typeof TileSchema>;
export type SectionMode = v.InferOutput<typeof SectionModeSchema>;
export type Section = v.InferOutput<typeof SectionSchema>;

export type TileSize = v.InferOutput<typeof TileSizeSchema>;
export type PluginSettings = v.InferOutput<typeof PluginSettingsSchema>;
export type PluginData = v.InferOutput<typeof PluginDataSchema>;
export type PluginConfiguration = v.InferOutput<typeof PluginConfigurationSchema>;

export type AppState = v.InferOutput<typeof AppStateSchema>;
export type SoundboardData = v.InferOutput<typeof SoundboardDataSchema>;
