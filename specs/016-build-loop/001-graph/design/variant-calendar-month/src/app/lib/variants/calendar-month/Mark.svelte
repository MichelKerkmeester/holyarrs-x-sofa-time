<script lang="ts">
	// The status mark of one title or one day: the drawn ring for a date that is not
	// kept up to date, or the status icon. Shared by the five forms of the month.
	import Icon from '#lib/ui/Icon.svelte';
	import { statusIcon, type StatusKey } from '#lib/discover/calendar-status.ts';

	let { k }: { k: StatusKey | null } = $props();

	const icon = $derived(k ? statusIcon(k) : '');
</script>

{#if icon === 'ring'}
	<span class="mk-ring" aria-hidden="true"></span>
{:else if icon}
	<span class="mk-ic" class:mk-accent={icon === 'refresh'} aria-hidden="true"><Icon name={icon} size={12} /></span>
{/if}

<style>
	.mk-ring { flex: none; display: inline-block; width: var(--s-3); height: var(--s-3); border: var(--border-w) solid var(--text-faint); border-radius: 50%; box-sizing: border-box; }
	.mk-ic { display: inline-flex; flex: none; color: var(--text-faint); }
	.mk-accent { color: var(--accent-text); }
	.mk-ic :global(svg) { display: block; }
</style>
