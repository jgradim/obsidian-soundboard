<script lang="ts">
  import { appState } from '../state.svelte';
  import { setIcon } from '../shared/set-icon';
  import EditableSpan from './EditableSpan.svelte';

  interface Props {
    visible: boolean;
    close: () => void;
  }

  const {
    visible,
    close,
  }: Props = $props();

  let search: string = $state("");
  const onSearchUpdate = (ev: Event) => {
    search = (ev.target as HTMLInputElement).value.trim();
  }

  // Derived
  const classnames = $derived.by(() => visible ? 'visible' : '');
  let tracks = $derived.by(() => (
    Object
      .values(appState.tracks)
      .filter((track) => track.path.includes(search))
      .sort((a, b) => a.path > b.path)
  ));
</script>

<div class="settings {classnames}">
  <div class="controls flex ai-center jc-between">
    <h1>Track customization</h1>
    <button
      class="extra"
      aria-label="Settings"
      onclick={close}
      use:setIcon={"x"}
    ></button>
  </div>

  <input
    type="search"
    class="search"
    placeholder="Search tracks"
    oninput={onSearchUpdate}
  />

  <div class="tracks">
    {#each tracks as track (track.path)}
      <div class="track">
        <EditableSpan
          value={track.name || track.path}
          oncommit={console.log}
        />
      </div>
    {/each}
  </div>
</div>

<style scoped>
  .settings {
    position: absolute;
    top: 0;
    left: 0;
    bottom: 0;
    right: 0;
    background: rgba(0, 0, 0, 0.75);
    border-radius: var(--size-2-2);
    padding: var(--size-4-3) var(--size-4-3) var(--size-4-8);
    z-index: 100;
    display: none;
    backdrop-filter: blur(0);
    transition: backdrop-filter 0.5s;

    &.visible {
      display: block;
      backdrop-filter: blur(5px);
    }

    h1 { margin: 0 }
  }

  .controls {
    padding: var(--size-4-2) 0 var(--size-4-4);
  }

  .search {
    display: block;
    width: 100%;
    padding: var(--size-2-3) var(--size-4-1);
    margin-bottom: var(--size-4-4);
  }

  .track {
    background: rgba(0, 0, 0, 0.75);
    border: 2px solid #2e2e2e;
    margin: var(--size-4-1) 0;
    padding: var(--size-4-3) var(--size-4-2);
    border-radius: var(--size-4-1);
  }
</style>
