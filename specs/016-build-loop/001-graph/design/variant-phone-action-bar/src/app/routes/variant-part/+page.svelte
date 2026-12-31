<script lang="ts">
	// The five forms of the phone action bar, one at a time (?v=now or ?v=A to
	// E), each where people meet it: three titles in a list, one title alone,
	// and under them the other states that matter, each with a small label.
	// 'now' draws the present bar with the same data. The names and posters
	// come from the demo server's own metadata answers; the part page never
	// writes. The box is as wide as the bar's place on the real page, the
	// phone width, on every window.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import type { Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { createFavourites } from '#lib/mediafiles/favourites.svelte.ts';
	import TitlePhoneBar from '#lib/discover/TitlePhoneBar.svelte';
	import A from '#lib/variants/phone-action-bar/A.svelte';
	import B from '#lib/variants/phone-action-bar/B.svelte';
	import C from '#lib/variants/phone-action-bar/C.svelte';
	import D from '#lib/variants/phone-action-bar/D.svelte';
	import E from '#lib/variants/phone-action-bar/E.svelte';
	import type { PhoneActionBarProps } from '#lib/variants/phone-action-bar/types.ts';
	import type { Tab } from '../(frame)/TabBar.svelte';
	import Instance, { type MainKind } from './Instance.svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms: Record<string, Component<PhoneActionBarProps>> = { now: TitlePhoneBar, A, B, C, D, E };
	const Form = $derived(forms[v] ?? TitlePhoneBar);

	const favourites = createFavourites();

	// The name and poster of each title, read once from its metadata answer.
	let meta = $state<Record<string, { name: string; poster: string | null }>>({});
	let loaded = $state(false);
	onMount(async () => {
		void favourites.load();
		const want: [string, string][] = [
			['show', '800004'],
			['movie', '900011'],
			['movie', '900026'],
			['movie', '900016'],
			['movie', '900012'],
			['movie', '900022'],
			['show', '870003'],
			['show', '800007']
		];
		await Promise.all(
			want.map(async ([kind, tmdb]) => {
				try {
					const r = await api.get<{ name?: string; poster?: string | null }>(`/metadata/${kind}/${tmdb}`);
					meta[`${kind}:${tmdb}`] = { name: r.name ?? '', poster: r.poster ?? null };
				} catch {
					meta[`${kind}:${tmdb}`] = { name: '', poster: null };
				}
			})
		);
		loaded = true;
	});

	const of = (kind: string, tmdb: string) => meta[`${kind}:${tmdb}`] ?? { name: '', poster: null };

	// The list part: three titles, each with its own first action and state.
	const list: { kind: 'movie' | 'show'; tmdb: string; main: MainKind; ownedId?: number; titleId?: number }[] = [
		{ kind: 'show', tmdb: '800004', main: 'show-download', ownedId: 12, titleId: 12 },
		{ kind: 'movie', tmdb: '900011', main: 'movie-download' },
		{ kind: 'movie', tmdb: '900026', main: 'movie-when-released' }
	];
	// The single part: the bar as it first shows, before the hero row scrolls away.
	const alone: { kind: 'movie' | 'show'; tmdb: string; main: MainKind; ownedId?: number; titleId?: number; past: boolean } = {
		kind: 'show',
		tmdb: '800004',
		main: 'show-download',
		ownedId: 12,
		titleId: 12,
		past: false
	};
	// The other states that matter, each one title and one first action.
	const states: { label: string; kind: 'movie' | 'show'; tmdb: string; main: MainKind; ownedId?: number; percent?: number }[] = [
		{ label: 'variant.phoneBar.stateDone', kind: 'movie', tmdb: '900016', main: 'movie-on-server', ownedId: 2 },
		{ label: 'variant.phoneBar.stateBusy', kind: 'movie', tmdb: '900012', main: 'movie-downloading', ownedId: 9, percent: 62 },
		{ label: 'variant.phoneBar.stateFailed', kind: 'movie', tmdb: '900022', main: 'movie-failed', ownedId: 4 },
		{ label: 'variant.phoneBar.stateLongName', kind: 'show', tmdb: '870003', main: 'show-download-long' },
		{ label: 'variant.phoneBar.stateNoLists', kind: 'show', tmdb: '800007', main: 'show-download-plain' }
	];

	// The tab bar of the no-action frame, as the app draws it for this account.
	const tabs: Tab[] = [
		{ href: '/', label: t('frame.nav.home'), icon: 'home' },
		{ href: '/explore', label: t('frame.nav.explore'), icon: 'compass' },
		{ href: '/library', label: t('frame.nav.library'), icon: 'library' },
		{ href: '/search', label: t('frame.layout.search'), icon: 'search' },
		{ label: t('frame.nav.manage'), icon: 'inbox', onclick: () => {} }
	];
</script>

<svelte:head><title>{t('variant.phoneBar.pageTitle')}</title></svelte:head>

{#if !loaded}
	<div class="pab-sk" aria-hidden="true"></div>
{:else}
	<div class="pab-box" data-part>
		<section>
			<p class="pab-lbl">{t('variant.phoneBar.inList')}</p>
			<div class="pab-stack">
				{#each list as it (it.tmdb)}
					<Instance form={Form} kind={it.kind} tmdb={it.tmdb} name={of(it.kind, it.tmdb).name} poster={of(it.kind, it.tmdb).poster} main={it.main} ownedId={it.ownedId} titleId={it.titleId} past={true} {favourites} />
				{/each}
			</div>
		</section>

		<section>
			<p class="pab-lbl">{t('variant.phoneBar.alone')}</p>
			<Instance form={Form} kind={alone.kind} tmdb={alone.tmdb} name={of(alone.kind, alone.tmdb).name} poster={of(alone.kind, alone.tmdb).poster} main={alone.main} ownedId={alone.ownedId} titleId={alone.titleId} past={alone.past} {favourites} />
		</section>

		{#each states as s (s.label)}
			<section>
				<p class="pab-lbl">{t(s.label)}</p>
				<Instance form={Form} kind={s.kind} tmdb={s.tmdb} name={of(s.kind, s.tmdb).name} poster={of(s.kind, s.tmdb).poster} main={s.main} ownedId={s.ownedId} percent={s.percent} past={true} {favourites} />
			</section>
		{/each}

		<section>
			<p class="pab-lbl">{t('variant.phoneBar.stateNoAction')}</p>
			<Instance form={Form} kind="movie" tmdb="900011" name="" main="movie-download" tabbar={true} {tabs} {favourites} />
		</section>
	</div>
{/if}

<style>
	/* The box takes the place of the bar on the real page: the full width, with
	   the page padding around the frames. The negative margin cancels the app
	   shell's own page padding, which the real fixed bar does not have. */
	.pab-box {
		display: flex; flex-direction: column; gap: var(--s-6);
		max-width: calc(390px + var(--s-4) * 2); padding: var(--s-4);
		margin-inline: calc(var(--s-4) * -1);
	}
	.pab-lbl { margin: 0 0 var(--s-2); color: var(--text-muted); font: var(--t-footnote); }
	.pab-stack { display: flex; flex-direction: column; gap: var(--s-4); }
	.pab-sk { height: var(--s-16); border-radius: var(--r-panel); }
</style>
