<script lang="ts">
	// One dropped show as a row, shared by the variants that list rows:
	// poster, name, the dropped date and the Bring back action. The Poster
	// part draws its own placeholder when the title has no art. The row writes
	// nothing itself; the page saves and answers.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	let { title, onback }: { title: DroppedTitle; onback: (title: DroppedTitle) => void } = $props();

	const name = $derived(title.name || t('watch.dropped.unknown'));
</script>

<div class="ds-row" data-testid="dropped-row">
	<span class="pic">
		<Poster src={title.poster} {name} />
	</span>
	<div class="main">
		{#if title.title_id}
			<a class="name" href={to(`/library/${title.title_id}`)}>{name}</a>
		{:else}
			<span class="name">{name}</span>
		{/if}
		<p class="on">{t('watch.dropped.on', { date: date(title.dropped_at) })}</p>
	</div>
	<Button
		size="sm"
		variant="secondary"
		aria-label={t('watch.dropped.backAria', { name })}
		onclick={() => onback(title)}
	>
		{t('watch.dropped.back')}
	</Button>
</div>

<style>
	/* The ds- prefix keeps clear of the app's global .row rule. */
	.ds-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4);
		min-width: 0;
	}
	.pic {
		flex: none;
		width: var(--s-12);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.name {
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	a.name:hover {
		text-decoration: underline;
	}
	.on {
		color: var(--text-muted);
		font: var(--t-subhead);
	}
</style>
