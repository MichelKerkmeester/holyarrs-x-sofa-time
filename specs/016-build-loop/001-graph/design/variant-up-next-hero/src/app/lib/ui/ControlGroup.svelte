<script lang="ts" module>
	import { getContext, setContext } from 'svelte';

	const KEY = Symbol('controls');
	type Group = { labels: boolean };
	/** True inside a group: the group decides where its controls stand. */
	export const inGroup = () => !!getContext<Group>(KEY);
	/** True when the group puts a word under each icon. */
	export const hasLabels = () => getContext<Group>(KEY)?.labels ?? false;
</script>

<script lang="ts">
	// A row of buttons that belong together: one height, one gap, one surface.
	// Over a picture the whole row turns to glass. A group inside a group adds nothing of its own.
	import type { Snippet } from 'svelte';
	import './controls.css';

	let {
		on = 'page',
		size = 'md',
		align = 'start',
		lead = false,
		labels = false,
		children
	}: {
		on?: 'page' | 'art';
		size?: 'sm' | 'md' | 'lg' | 'xl';
		align?: 'start' | 'center' | 'end';
		/** On a phone the first button takes the full width and the rest share the row under it. */
		lead?: boolean;
		/** Icon buttons turn see-through with their word under them. The one leading button keeps its form. */
		labels?: boolean;
		children: Snippet;
	} = $props();

	const nested = inGroup();
	// svelte-ignore state_referenced_locally
	if (!nested) setContext<Group>(KEY, { labels });
</script>

{#if nested}
	{@render children()}
{:else}
	<div class="ui-group {size} {align}" class:lead class:labels data-on={on}>{@render children()}</div>
{/if}

<style>
	.ui-group { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); --ctl-quiet: var(--ctl-fill); }
	.sm { --ctl-h: var(--ctl-sm); --ctl-pad: var(--s-3); --ctl-type: .8125rem; }
	.md { --ctl-h: var(--ctl-md); --ctl-pad: var(--s-4); --ctl-type: .875rem; }
	.lg { --ctl-h: var(--ctl-lg); --ctl-pad: var(--s-5); --ctl-type: .9375rem; }
	.xl { --ctl-h: var(--ctl-xl); --ctl-pad: var(--s-6); --ctl-type: 1rem; gap: var(--s-3); }
	.ui-group :global(.ui-pop > .trigger) { color: var(--ctl-ink); }
	/* The empty sides of an icon field are the space between the icons, so the row adds almost none. */
	.labels { gap: .125rem; }
	.center { justify-content: center; }
	.end { justify-content: flex-end; }
	:is(.lg, .xl) :global(:is(.ui-btn, .ui-ibtn, .ui-act, .trigger) > svg) { width: 1.25rem; height: 1.25rem; }
	@media (max-width: 767px) {
		.ui-group { gap: .375rem; }
		.labels { gap: .125rem; }
		/* The leading button has a row of its own here, so the icons under it need room. */
		.lead.labels { row-gap: .875rem; }
		.lg, .xl { --ctl-pad: var(--s-3); }
		.lead > :global(:is(.ui-btn, .ui-act:not(.round)):first-child) { flex: 1 0 100%; }
		/* A long label, such as the seasons to download, keeps a row of its own and never breaks in two. */
		.lead > :global(.ui-btn:not(:first-child)) { flex: 1 0 100%; }
		.lead > :global(.ui-act:not(.round, :first-child)) { flex: 1 1 0; min-width: 8.25rem; }
	}
</style>
