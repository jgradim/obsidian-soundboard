<script lang="ts">
  import SectionComponent from './Section.svelte';
  import ToolbarComponent from './Toolbar.svelte';
  import { appState } from '../state.svelte';
</script>

<div class="soundboard">
  <ToolbarComponent />

  {#each appState.sections as section, idx (`${section.name}-${idx}`)}
    <SectionComponent section={section} idx={idx} />
  {/each}
</div>
