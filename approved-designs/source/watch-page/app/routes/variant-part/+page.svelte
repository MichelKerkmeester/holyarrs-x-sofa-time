<script lang="ts">
	// The part page: the Up next hero alone. The box holds the hero once, then
	// the states that matter, each with a small label. The show comes from GET
	// /api/v1/my/up-next, which the states file answers with the same data the
	// Watch page uses.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import UpNextHero from '#lib/mediafiles/UpNextHero.svelte';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let show = $state<UpNextShow | null>(null);
	let loading = $state(true);

	onMount(async () => {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			show = a.shows[0] ?? null;
		} catch {
			show = null;
		} finally {
			loading = false;
		}
	});

	// The states below the hero derive from the first show.
	const noBackdrop = $derived<UpNextShow | null>(show ? { ...show, title_id: 40, backdrop: null } : null);
	const again = $derived<UpNextShow | null>(show ? { ...show, title_id: 41, again: true } : null);
	const getting = $derived<UpNextShow | null>(
		show ? { ...show, title_id: 42, next: { ...show.next, state: 'downloading' } } : null
	);
	const longName = $derived<UpNextShow | null>(
		show ? { ...show, title_id: 43, name: 'The Incredibly Long Title of a Show That Keeps Going and Going', logo: null } : null
	);

	const noop = () => {};
</script>

{#snippet heroActions()}
	<Button size="sm" variant="primary" icon="download" onclick={noop}>{t('watch.action.download')}</Button>
{/snippet}

<div class="page wide">
	{#if loading}
		<p class="loading">{t('watch.variant.state.busy')}</p>
	{:else if !show}
		<p class="loading">{t('watch.emptyTitle')}</p>
	{:else}
		<div class="box" data-part>
			<UpNextHero {show} ontick={noop} ondrop={noop} actions={heroActions} />
		</div>

		<div class="states">
			{#if noBackdrop}
				<div class="state">
					<p class="label">{t('watch.variant.hero.noBackdrop')}</p>
					<UpNextHero show={noBackdrop} ontick={noop} ondrop={noop} actions={heroActions} />
				</div>
			{/if}
			{#if again}
				<div class="state">
					<p class="label">{t('watch.variant.state.again')}</p>
					<UpNextHero show={again} ontick={noop} ondrop={noop} actions={heroActions} />
				</div>
			{/if}
			{#if getting}
				<div class="state">
					<p class="label">{t('watch.state.downloading')}</p>
					<UpNextHero show={getting} ontick={noop} ondrop={noop} actions={heroActions} />
				</div>
			{/if}
			{#if longName}
				<div class="state">
					<p class="label">{t('watch.variant.state.longName')}</p>
					<UpNextHero show={longName} ontick={noop} ondrop={noop} actions={heroActions} />
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		max-width: calc(var(--s-16) * 12);
		margin-inline: auto;
	}
	/* The form that fills a page has no box around it. */
	.wide { max-width: none; padding: 0; }
	.wide .box { padding: 0; border: 0; }
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--bg);
	}
	.states { display: flex; flex-direction: column; gap: var(--s-5); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); }
	.label { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; }
	.loading { color: var(--text-muted); font: var(--t-body); padding: var(--s-6); text-align: center; }
</style>
