<script lang="ts">
	// One variant of the season card, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part carries the page padding. Three seasons show as
	// people meet them, then the other states that matter, each with a label.
	// The season art is read from the same metadata answer the title page
	// reads, so the part pictures and the page pictures agree; the answer
	// carries its own addresses and no host is written down here.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/season-card/Now.svelte';
	import A from '#lib/variants/season-card/A.svelte';
	import B from '#lib/variants/season-card/B.svelte';
	import C from '#lib/variants/season-card/C.svelte';
	import D from '#lib/variants/season-card/D.svelte';
	import E from '#lib/variants/season-card/E.svelte';
	import EpisodeRows from '#lib/variants/season-card/EpisodeRows.svelte';
	import {
		seasonOnServer,
		seasonDownloading,
		seasonFailed,
		seasonPartial,
		seasonMember,
		seasonOpen,
		seasonNotOutYet
	} from '#lib/variants/season-card/data.ts';
	import type { SeasonCardProps } from '#lib/variants/season-card/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');

	const components: Record<string, unknown> = { now: Now, A, B, C, D, E };
	const Current = $derived(components[v] ?? Now);

	let art = $state<Record<number, string | null> | null>(null);
	onMount(() => {
		api
			.get<{ seasons?: { number: number; art?: string | null }[] }>('/metadata/show/800004')
			.then((r) => {
				const map: Record<number, string | null> = {};
				for (const s of r.seasons ?? []) map[s.number] = s.art ?? null;
				art = map;
			})
			.catch(() => (art = {}));
	});

	function withArt(p: SeasonCardProps): SeasonCardProps {
		return { ...p, season: { ...p.season, art: art?.[p.season.number] ?? null } };
	}

	const ready = $derived(art !== null);
	const main = $derived([seasonOnServer(), seasonDownloading(), seasonPartial()].map(withArt));
	const states = $derived([
		{ label: t('variant.seasonCard.failedLabel'), props: withArt(seasonFailed()) },
		{ label: t('variant.seasonCard.openLabel'), props: withArt(seasonOpen()) },
		{ label: t('variant.seasonCard.notOutYetLabel'), props: withArt(seasonNotOutYet()) },
		{ label: t('variant.seasonCard.memberLabel'), props: withArt(seasonMember()) }
	]);
</script>

<svelte:head><title>{t('variant.seasonCard.pageTitle')} · HolyArrs</title></svelte:head>

<div class="vsp-page">
	<h1 class="vsp-h">{t('variant.seasonCard.pageTitle')}</h1>

	{#if ready}
		<div class="vsp-box" data-part>
			<p class="vsp-label">{t('variant.seasonCard.mainLabel')}</p>
			<div class="vsp-list">
				{#each main as props (props.season.number)}
					<Current {...props}>
						{#if props.open}
							<div class="vsp-pbody" id="season-body-{props.season.number}">
								<EpisodeRows episodes={props.episodes ?? []} nextUp={props.nextUp} seasonNumber={props.season.number} ontick={props.ontick} />
							</div>
						{/if}
					</Current>
				{/each}
			</div>
		</div>

		<div data-states>
			{#each states as s (s.label)}
				<div class="vsp-box vsp-state">
					<p class="vsp-label">{s.label}</p>
					<Current {...s.props}>
						{#if s.props.open}
							<div class="vsp-pbody" id="season-body-{s.props.season.number}">
								<EpisodeRows episodes={s.props.episodes ?? []} nextUp={s.props.nextUp} seasonNumber={s.props.season.number} ontick={s.props.ontick} />
							</div>
						{/if}
					</Current>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.vsp-page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-6); max-width: 720px; }
	.vsp-h { margin: 0; font: var(--t-title2); letter-spacing: var(--t-title2-track); text-wrap: balance; }
	.vsp-box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line); border-radius: var(--r-card);
		background: var(--surface-1);
		display: flex; flex-direction: column; gap: var(--s-3);
	}
	.vsp-box.vsp-state { background: var(--bg); }
	.vsp-label { margin: 0; font: var(--t-footnote); color: var(--text-muted); }
	.vsp-list { display: flex; flex-direction: column; gap: var(--s-3); }
	[data-states] { display: flex; flex-direction: column; gap: var(--s-6); }
	.vsp-pbody { min-width: 0; }
</style>
