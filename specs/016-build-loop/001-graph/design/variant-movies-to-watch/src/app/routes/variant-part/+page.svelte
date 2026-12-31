<script lang="ts">
	// The variant part page: one movies-to-watch form alone, chosen by ?v=now
	// or ?v=A to ?v=E, inside the box with data-part that the shoot tool crops
	// to. The box carries the page padding and, on desktop, the width of the
	// side column the component lives in on the real page. The main group
	// shows the component as people meet it, reading the same lists routes as
	// the watch page. Under it, each state that matters stands with a small
	// label: the present component takes no data, so the examples show only
	// for the five variants, drawn inline and never over the page.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import MoviesToWatch from '#lib/requests/MoviesToWatch.svelte';
	import A from '#lib/variants/movies-to-watch/A.svelte';
	import B from '#lib/variants/movies-to-watch/B.svelte';
	import C from '#lib/variants/movies-to-watch/C.svelte';
	import D from '#lib/variants/movies-to-watch/D.svelte';
	import E from '#lib/variants/movies-to-watch/E.svelte';
	import { readListMovies, readOwnMovies } from '#lib/variants/movies-to-watch/load.svelte.ts';
	import { sample, withSent, type MovieRow, type MoviesData } from '#lib/variants/movies-to-watch/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null);

	// The layout follows the window like the watch page: the panel from
	// 768 px up, the phone row under it.
	let wide = $state(true);
	onMount(() => {
		const mq = window.matchMedia('(min-width: 768px)');
		wide = mq.matches;
		const on = () => (wide = mq.matches);
		mq.addEventListener('change', on);
		return () => mq.removeEventListener('change', on);
	});
	const layout = $derived(wide ? ('panel' as const) : ('row' as const));

	// The example shelves: the own Watchlist with the session rights, and the
	// member list of the demo data under three rights, so Request, no action
	// and Download all stand beside each other.
	let own = $state<MoviesData | null>(null);
	let ask = $state<MoviesData | null>(null);
	let kid = $state<MoviesData | null>(null);
	let manage = $state<MoviesData | null>(null);
	onMount(async () => {
		own = await readOwnMovies();
		ask = await readListMovies(6, false, true);
		kid = await readListMovies(6, false, false);
		manage = await readListMovies(6, true, false);
	});

	interface Example {
		label: string;
		data: MoviesData;
	}

	function buildExamples(): Example[] {
		const out: Example[] = [];
		if (own) {
			const onServer = own.rows.find((r) => r.state === 'on_server');
			const downloads = own.rows.filter((r) => r.action === 'download');
			const first = [onServer, ...downloads.slice(0, 2)].filter((r): r is MovieRow => !!r);
			if (first.length > 0) out.push({ label: t('watch.state.onServer'), data: sample(own, first) });
		}
		if (manage) {
			const long = [...manage.rows].sort((a, b) => b.name.length - a.name.length);
			out.push({ label: t('watch.movies.labelLongName'), data: sample(manage, long.slice(0, 3)) });
		}
		if (ask) out.push({ label: t('watch.movies.labelMember'), data: sample(ask, ask.rows.slice(0, 3)) });
		if (kid) out.push({ label: t('watch.movies.labelKid'), data: sample(kid, kid.rows.slice(0, 3)) });
		if (own) {
			const downloads = own.rows.filter((r) => r.action === 'download');
			if (downloads.length >= 2) {
				const sentData = withSent(own, { [downloads[0].id]: 'search', [downloads[1].id]: 'request' });
				out.push({ label: t('watch.movies.labelSent'), data: sample(sentData, sentData.rows.slice(0, 3)) });
			}
		}
		return out;
	}
	const examples = $derived(buildExamples());
</script>

<div class="mv-box" data-part>
	<h1 class="mv-title">{t('watch.title')}</h1>
	<section class="mv-group">
		<h2 class="mv-label">{t('watch.movies.labelMain')}</h2>
		{#if Variant}
			<Variant {layout} />
		{:else}
			<MoviesToWatch {layout} />
		{/if}
	</section>
	{#if Variant}
		{#each examples as ex (ex.label)}
			<section class="mv-group">
				<h2 class="mv-label">{ex.label}</h2>
				<Variant {layout} data={ex.data} />
			</section>
		{/each}
	{/if}
</div>

<style>
	.mv-box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	/* On desktop the box is as wide as the side column of the real page. */
	@media (min-width: 1024px) {
		.mv-box {
			width: 320px;
		}
	}
	.mv-title {
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.mv-group {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.mv-label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
</style>
