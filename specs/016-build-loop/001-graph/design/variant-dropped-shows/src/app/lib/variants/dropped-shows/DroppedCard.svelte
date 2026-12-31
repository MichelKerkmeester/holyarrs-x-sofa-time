<script lang="ts">
	// One dropped show as a poster card, shared by the variants that draw
	// cards: the poster, then the name, the dropped date and the Bring back
	// action under it. The Poster part draws its own placeholder when the
	// title has no art. The card writes nothing itself; the page saves.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	let { title, onback }: { title: DroppedTitle; onback: (title: DroppedTitle) => void } = $props();

	const name = $derived(title.name || t('watch.dropped.unknown'));
	const href = $derived(title.title_id ? to(`/library/${title.title_id}`) : null);
</script>

<article class="ds-card" data-testid="dropped-card">
	{#if href}
		<a class="pic" {href} tabindex="-1" aria-hidden="true">
			<Poster src={title.poster} {name} />
		</a>
	{:else}
		<span class="pic">
			<Poster src={title.poster} {name} />
		</span>
	{/if}
	<div class="main">
		{#if href}<a class="name" {href}>{name}</a>{:else}<span class="name">{name}</span>{/if}
		<p class="on">{t('watch.dropped.on', { date: date(title.dropped_at) })}</p>
		<Button
			size="sm"
			variant="secondary"
			aria-label={t('watch.dropped.backAria', { name })}
			onclick={() => onback(title)}
		>
			{t('watch.dropped.back')}
		</Button>
	</div>
</article>

<style>
	/* The ds- prefix keeps clear of the app's global .card rule. */
	.ds-card {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.pic {
		display: block;
		min-width: 0;
	}
	.main {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-1);
		min-width: 0;
	}
	.name {
		max-width: 100%;
		color: var(--text);
		font: var(--t-subhead);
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
		font: var(--t-footnote);
	}
</style>
