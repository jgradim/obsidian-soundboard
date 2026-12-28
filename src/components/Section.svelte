<script lang="ts">
  import { setIcon } from "../shared/set-icon";

  import type { Section } from "../types";
  import { appState, addSectionTile, removeSection, updateSection } from "../state.svelte";
  import TileComponent from './Tile.svelte';
  import EditableSpan from './EditableSpan.svelte';
  import { buildDefaultTile, tileUid } from "../shared";
  import { icon, tooltip } from "../shared/attachments";

  interface Props {
    idx: number;
    section: Section;
  }

  interface SectionControl {
    label: string;
    icon: string;
    onClick: () => void;
  }

  const { idx: sectionIdx, section }: Props = $props();

  const onToggleVisible = () => {
    updateSection(sectionIdx, { visible: !section.visible });
  }

  const onNameUpdate = (value: string) => {
    updateSection(sectionIdx, { name: value || 'Untitled' });
  }

  const onAddTile = () => {
    addSectionTile(sectionIdx, buildDefaultTile())
  }
  
  const onRemoveSection = () => {
    removeSection(sectionIdx);
  }

  const onModeToggle = () => {
    updateSection(sectionIdx, {
      mode: section.mode === 'tiles' ? 'list' : 'tiles',
    })
  }

  const onTileEnded = (tileIdx: number) => {
    if (!section.autoplay) return;
    if (tiles[tileIdx]?.loop) return;
    
    const lastTile = tileIdx === tiles.length - 1;

    document
      .getElementById(tileUid(sectionIdx, lastTile ? 0 : tileIdx + 1))
      ?.click()
  }

  let tiles = $derived.by(() => appState.sections[sectionIdx]?.tiles || []);
  let leftControlsExpanded: Array<SectionControl> = $derived.by(() => [
    {
      label: 'Toggle list / tiles',
      icon: section.mode === 'tiles' ? 'list' : 'tiles',
      onClick: onModeToggle,
    },
  ]);
  let leftControlsCollapsed: Array<SectionControl> = $derived.by(() => [
    {
      label: 'Remove',
      icon: 'trash',
      onClick: onRemoveSection,
    },
  ]);

  let rightControls: Array<SectionControl> = $derived.by(() => [
    {
      label: 'Play all',
      icon: 'play',
      onClick: () => console.log('Play all'),
    },
    {
      label: 'Stop all',
      icon: 'square',
      onClick: () => console.log('Stop all'),
    },
    {
      label: 'Toggle repeat all',
      icon: 'repeat',
      onClick: () => console.log('Toggle repeat all'),
    },
    { label: '', icon: 'empty', onClick: () => {} },
    {
      label: 'Add Track',
      icon: 'square-plus',
      onClick: onAddTile,
    },
  ]);
  let classnames = $derived.by(() => [
    section.visible ? 'expanded' : 'collapsed',
  ].join(' '))
  
</script>

<div class="section">
  <div class="section-title flex ai-center jc-between">
    <div class="flex ai-center">
      <div
        role="button"
        tabindex="0"
        class="soundboard-button"
        aria-label="Add tile"
        onclick={onToggleVisible}
        onkeypress={onToggleVisible}
        {@attach icon(section.visible ? 'chevron-down' : 'chevron-right')}
      ></div>

      <EditableSpan
        classname="section-name"
        value={section.name}
        oncommit={onNameUpdate}
      />

      {#if section.visible}
        {#each leftControlsExpanded as control (control.icon)}
          <div
            role="button"
            tabindex="0"
            class="soundboard-button"
            aria-label={control.label}
            onclick={control.onClick}
            onkeypress={control.onClick}
            {@attach icon(control.icon)}
          ></div>
        {/each}
      {:else}
        {#each leftControlsCollapsed as control (control.icon)}
          <div
            role="button"
            tabindex="0"
            class="soundboard-button"
            aria-label={control.label}
            onclick={control.onClick}
            onkeypress={control.onClick}
            {@attach icon(control.icon)}
          ></div>
        {/each}
      {/if}
      <!--
      <span {@attach icon(section.autoplay ? 'list-music' : 'music-3')}></span>
      -->
    </div>

    <div class="flex ai-center">
      {#each rightControls as control (control.icon)}
        <div
          role="button"
          tabindex="0"
          class="soundboard-button"
          aria-label={control.label}
          onclick={control.onClick}
          onkeypress={control.onClick}
          {@attach icon(control.icon)}
        ></div>
      {/each}
    </div>
  </div>

  <div class="tiles gap-8 {classnames}">
    {#each tiles as tile, idx (`${tile.track}-${idx}`)}
      <TileComponent
        idx={idx}
        sectionIdx={sectionIdx}
        section={section}
        onEnded={() => onTileEnded(idx)}
      />
    {/each}
  </div>
</div>

<style scoped>
  .section {
    margin-bottom: var(--size-4-2);
  }

  .section-title {
    font-size: var(--font-ui-large);
    font-weight: var(--font-bold);
    background: rgba(0, 0, 0, 0.25);
    padding: var(--size-2-3) var(--size-4-1);
    border-radius: var(--button-radius);
  }

  :global .section-name {
    margin: 0 var(--size-4-4) 0 var(--size-4-2);
  }

  .tiles {
    padding: var(--size-4-2) 0;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    overflow: hidden;

    &.expanded { height: auto; }
    &.collapsed { height: 0; padding: 0; }
  }
</style>
