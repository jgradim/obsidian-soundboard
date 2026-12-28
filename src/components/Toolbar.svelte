<script lang="ts">
  import { buildDefaultSection } from '../shared'
  import { setIcon } from '../shared/set-icon';
  import { addSection } from '../state.svelte';
  import Settings from './Settings.svelte';

  let settingsVisible: boolean = false;

  function onAddSection() {
    addSection(buildDefaultSection())
  }

  function openSettings() {
    settingsVisible = !settingsVisible;
  }

  function closeSettings() {
    settingsVisible = false;
  }

</script>

<div class="toolbar flex ai-center jc-between">
  <div>
    <!--
    <button
      class="extra"
      aria-label="Add tile"
      onclick={() => console.log('test')}
      use:setIcon={"cross-fade"}
    ></button>
    <button
      class="extra"
      aria-label="Add tile"
      onclick={() => console.log('test')}
      use:setIcon={"fade-in"}
    ></button>
    <button
      class="extra"
      aria-label="Add tile"
      onclick={() => console.log('test')}
      use:setIcon={"fade-out"}
    ></button>
    -->
  </div>

  <div>
    <button
      class="extra"
      aria-label="Settings"
      onclick={openSettings}
      use:setIcon={"gear"}
    ></button>
    <button
      class="extra"
      aria-label="Add playlist"
      onclick={onAddSection}
      use:setIcon={"list-add"}
    ></button>
  </div>
</div>
<Settings visible={settingsVisible} close={closeSettings} />

<style scoped>
  .toolbar {
    position: sticky;
    top: 0;
    font-size: var(--font-ui-large);
    font-weight: var(--font-bold);
    padding: var(--size-4-2) 0 var(--size-4-4);
  }
</style>
