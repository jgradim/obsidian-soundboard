<script lang="ts">
  import { moment } from "obsidian";

  import type { Tile, Track } from "../types";
  import { appState, removeSectionTile, removeTile, updateSectionTile, updateTile } from "../state.svelte";
  import { TILE_DEFAULT_VOLUME } from "../constants/tile";
  import { groupTracksBySubfolder, tileUid } from "../shared";
  import { icon, tooltip } from "../shared/attachments";

  interface Props {
    idx: number;
    sectionIdx: number | null;
    onEnded: () => void;
  }

  interface TileControl {
    label: string;
    icon: string;
    onClick: () => void;
    pressed: boolean;
    disabled: boolean;
  }

  // Props
  let {
    idx,
    sectionIdx,
    onEnded,
  }: Props = $props();

  const uid = $derived.by(() => `${tileUid(sectionIdx, idx)}-audio`);

  // State
  let isPlaying: boolean = $state(false);
  let scrubberOpen: boolean = $state(false);
  let currentTime: number = $state(0);
  let duration: number = $state(0);

  // Derived
  let groupedTracks: Record<string, Array<Track>> = $derived.by(() => (
    groupTracksBySubfolder(appState.tracks, appState.settings.rootFolder)
  ))

  let tile: Tile | undefined = $derived.by(() => {
    if (sectionIdx !== null) return appState.sections[sectionIdx]?.tiles[idx];
    else return appState.tiles[idx];
  })
  let track: Track | undefined = $derived.by(() => {
    if (tile?.track) return appState.tracks[tile.track];
    return;
  });
  let background: string = $derived.by(() => {
    const progress = duration > 0 ? `${(currentTime / duration * 100).toFixed(5)}%` : '0%'
    const bg = track?.bg || 'rgba(0, 0, 0, 0.1)';

    return `linear-gradient(90deg, color-mix(in srgb, ${bg}, black 30%) ${progress}, ${bg} 0%);`
  });
  let foreground: string = $derived.by(() => track?.fg ?? '#fff');
  let controls: Array<TileControl> = $derived.by(() => {
    return [
      {
        label: isPlaying ? "Pause" : "Play",
        icon: "play",
        onClick: playPause,
        pressed: isPlaying,
        disabled: !track,
      },
      {
        label: "Stop",
        icon: "square",
        onClick: stop,
        pressed: false,
        disabled: !track,
      },
      {
        label: "Loop",
        icon: "repeat",
        onClick: toggleLoop,
        pressed: tile?.loop || false,
        disabled: !track,
      },
      {
        label: "Edit",
        icon: "pencil",
        onClick: edit,
        pressed: false,
        disabled: !track,
      },
      {
        label: "Remove",
        icon: "trash",
        onClick: remove,
        pressed: false,
        disabled: false,
      }
    ]
  });

  let volume: number = $derived.by(() => (tile?.volume ?? TILE_DEFAULT_VOLUME))
  let volumeIcon: string = $derived.by(() => {
    const v = Math.floor(volume * 100);
    if (v === 0) return 'volume-x';
    if (v < 33) return 'volume';
    if (v < 66) return 'volume-1';
    return 'volume-2';
  });
  let mode: string = $derived.by(() => {
    return appState.sections[sectionIdx!]?.mode === 'tiles'
      ? 'list-item'
      : 'tile-item';
  });

  // Callbacks
  const onTrackChange = (ev: Event) => {
    const target = ev.target as HTMLSelectElement;

    if (sectionIdx !== null)
      updateSectionTile(sectionIdx, idx, { track: target.value });
    else
      updateTile(idx, { track: target.value });
  }

  const toggleLoop = () => {
    if (!tile?.track) return;

    if (sectionIdx !== null)
      updateSectionTile(sectionIdx, idx, { loop: !tile.loop })
    else
      updateTile(idx, { loop: !tile.loop })
  }

  const playPause = () => {
    if (!tile?.track) return;

    isPlaying = !isPlaying;

    const audio: HTMLAudioElement = document.getElementById(uid) as HTMLAudioElement;
    
    if (isPlaying)
      audio.play().then(() => {}).catch(() => {});
    else
      audio.pause();
  }

  const stop = () => {
    if (!tile?.track) return;

    isPlaying = false;

    const audio: HTMLAudioElement = document.getElementById(uid) as HTMLAudioElement;

    audio.pause();
    audio.currentTime = 0;
    currentTime = 0;
  }

  const edit = () => {
    stop();

    if (sectionIdx !== null)
      updateSectionTile(sectionIdx, idx, { track: null });
    else
      updateTile(idx, { track: null });
  }

  const remove = () => {
    if (sectionIdx !== null)
      removeSectionTile(sectionIdx, idx);
    else
      removeTile(idx);
  }

  const toggleScrubber = () => {
    scrubberOpen = !scrubberOpen
  }

  const onVolumeChange = (ev: Event) => {
    const target: HTMLInputElement = ev.target as HTMLInputElement;

    const value: number = parseFloat(target.value);

    if (sectionIdx !== null)
      updateSectionTile(sectionIdx, idx, { volume: value });
    else
      updateTile(idx, { volume: value });
  }

  const onTimeChange = (ev: Event) => {
    if (!tile?.track) return;
    const audio: HTMLAudioElement = document.getElementById(uid) as HTMLAudioElement;
    const target: HTMLInputElement = ev.target as HTMLInputElement;

    currentTime = parseInt(target.value);
    audio.currentTime = currentTime;
  }

  const onLoadedData = (ev: Event) => {
    const target: HTMLAudioElement = ev.target as HTMLAudioElement;
    duration = target.duration;
  }

  const updateProgress = (ev: Event) => {
    const target: HTMLAudioElement = ev.target as HTMLAudioElement;
    currentTime = target.currentTime;
  }

  const onAudioEnded = () => {
    isPlaying = false
    currentTime = 0;
    onEnded();
  };
</script>

<div class="tile size-{appState.settings.tileSize} {mode}"  style={`background: ${background}; color: ${foreground}`}>
  <div class="tile-controls">
    {#each controls as control (control.icon)}
      <div
        role="button"
        tabindex="0"
        class="soundboard-button"
        aria-label={control.label}
        onclick={control.onClick}
        onkeypress={control.onClick}
        class:pressed={control.pressed}
        class:disabled={control.disabled}
        {@attach icon(control.icon)}
        {@attach tooltip(control.label)}
      ></div>
    {/each}
  </div>

  <div
    class="tile-info"
    role="button"
    tabindex="0"
    onclick={playPause}
    onkeypress={playPause}
    id={tileUid(sectionIdx, idx)}
    aria-label={isPlaying ? "Pause" : "Play"}
  >
    {#if track}
      <div class="track-icon" {@attach icon(track.icon)}></div>
      <div class="track-name">{track.name}</div>
    {:else}
      <select onchange={onTrackChange}>
        <option value="" disabled selected>Select track</option>
        {#each Object.entries(groupedTracks) as [subfolder, tracks] (subfolder)}
          <optgroup label={subfolder}>
            {#each tracks as track (track.path)}
              <option value={track.path}>{track.name}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
    {/if}
  </div>

  {#if track}
    <div class="tile-footer">
      <div class="track-volume-icon" {@attach icon(volumeIcon) }></div>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        class="track-volume"
        value={volume}
        oninput={onVolumeChange}
        {@attach tooltip(Math.floor(volume * 100).toString())}
      />
      <div
        class="track-time"
        tabindex="0"
        role="button"
        onkeyup={toggleScrubber}
        onclick={toggleScrubber}
      >
        {moment.utc((duration - currentTime) * 1000).format('-mm:ss')}
      </div>
      <div
        class="track-scrubber"
        class:open={scrubberOpen}
        tabindex="0"
        role="button"
        onkeyup={toggleScrubber}
        onclick={toggleScrubber}
        style={`background: color-mix(in srgb, ${track.bg}, black 0%)`}
      >
        <input
          type="range"
          min="0"
          max={duration}
          value={currentTime}
          oninput={onTimeChange}
        />
        
      </div>
    </div>
  {/if}

  {#if track}
    <audio
      id={uid}
      src={track.uri}
      loop={tile?.loop}
      volume={volume}
      onloadeddata={onLoadedData}
      ontimeupdate={updateProgress}
      onended={onAudioEnded}
    ></audio>
  {/if}

</div>

<style scoped>
  .tile {
    display: flex;
    justify-content: space-between;
    flex-flow: column;
    flex-shrink: 0;
    width: 135px;
    height: 135px;
    border-radius: 5px;
    padding: 5px;
  }

  .tile-controls {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
    padding-bottom: 10px;
  }

  .tile-info {
    display: flex;
    flex-shrink: 0;
    flex-grow: 1;
    flex-direction: column;
    cursor: pointer;
  }

  .track-icon {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-grow: 1;

    :global(svg){
      width: 42px;
      height: 42px;
    }
  }

  .track-name {
    flex-grow: 1;
    text-align: center;
    text-wrap: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }

  .track-time {
    cursor: pointer;
    display: flex;
    justify-content: flex-end;
    width: 40px;
    font-size: .75rem;
  }

  .track-volume-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 3px;
    border-radius: 3px;
  }

  .track-volume {
    cursor: pointer;
    margin-left: -5px;
    width: 60px;

    &::-webkit-slider-thumb {
      width: 18px;
      height: 18px;
    }
  }

  .track-scrubber {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    top: 100%;
    bottom: 0;
    left: 0;
    right: 0;
    background: green;
    overflow: hidden;
    border-radius: 5px;
    transition: top 200ms ease-in-out,
      bottom 200ms ease-in-out,
      left 200ms ease-in-out,
      right 200ms ease-in-out,
      margin 200ms ease-in-out;

    &.open {
      top: 0;
    }

    input::-webkit-slider-thumb {
      width: 18px;
      height: 18px;
    }
  }

  .tile-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    position: relative;
  }

  /* Tile size overrides */

  .tile.tile-item.size-s {
    width: 105px;
    height: 105px;

    font-size: var(--font-smaller);

    .tile-controls {
      padding-bottom: 5px;
    }

    .soundboard-button {
      padding: 2px;

      :global(svg.svg-icon) {
        width: var(--icon-xs);
        height: var(--icon-xs);
      }
    }

    .track-icon {
      margin-bottom: 2px;
      :global(svg) {
        width: 32px;
        height: 32px;
      }
    }

    .track-time {
      margin-top: -1px;
      font-size: .65rem;
    }

    .track-volume {
      margin-left: 0;
      width: 35px;

      &::-webkit-slider-thumb {
        margin-top: 1px;
        width: 15px;
        height: 15px;
      }
    }

    .track-scrubber {
      input {
        width: 90px;
      }
      input::-webkit-slider-thumb {
        margin-top: 1px;
        width: 15px;
        height: 15px;
      }
    }
  }

  .tile.tile-item.size-m {
    width: 120px;
    height: 120px;

    font-size: var(--font-smaller);

    .soundboard-button {
      padding: 2px;

      :global(svg.svg-icon) {
        width: var(--icon-s);
        height: var(--icon-s);
      }
    }

    .track-icon {
      margin-bottom: 2px;
      :global(svg) {
        width: 36px;
        height: 36px;
      }
    }

    .track-time {
      margin-top: -1px;
      font-size: .65rem;
    }

    .track-volume {
      margin-left: 0;
      width: 50px;

      &::-webkit-slider-thumb {
        margin-top: 1px;
        width: 15px;
        height: 15px;
      }
    }

    .track-scrubber {
      input {
        width: 90px;
      }
      input::-webkit-slider-thumb {
        margin-top: 1px;
        width: 15px;
        height: 15px;
      }
    }
  }

  /* List mode */
  .tile.list-item {
    flex-flow: row;
    flex-grow: 1;
    width: auto;
    height: 34px;
    /*max-width: calc(100% - 12px);
    margin: 2px 0 2px 12px;*/
    max-width: 100%;
    margin: -2px 0;
    gap: 0;

    .tile-controls,
    .tile-info {
      padding: 0;
    }

    .tile-info     { order: 1; }
    .tile-footer   { order: 2; }
    .tile-controls { order: 3; }

    .tile-info {
      flex-direction: row;
      align-items: center;
      flex-grow: unset;
      width: 32%;
      padding: 0 0 0 2px;

      .track-icon {
        justify-content: flex-start;
        flex-grow: 0;
        margin: 0 4px 0 0;

        :global(svg) {
          width: 20px !important;
          height: 20px !important;
        }
      }

      .track-name { text-align: left; }
      select { padding: 0; }
    }

    .track-volume {
      &::-webkit-slider-thumb {
        width: 13px;
        height: 13px;
      }
    }
  }

</style>
