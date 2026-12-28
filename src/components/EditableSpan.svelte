<script lang="ts">
  interface Props {
    classname: string;
    value: string;
    placeholder: string;
    oncommit: () => void;
  }

  let { 
    classname = '',
    value = $bindable(''), 
    placeholder = 'Click to edit...',
    oncommit = () => {}
  }: Props = $props();

  let spanEl: HTMLElement;

  function handleKeydown(e: Event) {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent inserting a line break
      spanEl.blur();      // Trigger blur to commit the value
    } else if (e.key === 'Escape') {
      spanEl.blur();
    }
  }

  function handleBlur() {
    value = value.trim();
    oncommit(value);
  }
</script>

<span
  class={classname}
  bind:this={spanEl}
  bind:textContent={value}
  contenteditable="plaintext-only"
  role="textbox"
  tabindex="0"
  aria-label={placeholder}
  data-placeholder={placeholder}
  onkeydown={handleKeydown}
  onblur={handleBlur}
></span>
