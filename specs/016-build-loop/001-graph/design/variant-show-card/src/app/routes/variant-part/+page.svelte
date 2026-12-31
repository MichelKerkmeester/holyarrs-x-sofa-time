<script lang="ts">
	// Shows one show card variant alone, chosen by ?v=now or ?v=A to ?v=E.
	// A list part shows three times with different shows. Under it, the other
	// states that matter, each with a small label.
	import { page } from '$app/state';
	import Now from '#lib/variants/show-card/Now.svelte';
	import A from '#lib/variants/show-card/A.svelte';
	import B from '#lib/variants/show-card/B.svelte';
	import C from '#lib/variants/show-card/C.svelte';
	import D from '#lib/variants/show-card/D.svelte';
	import E from '#lib/variants/show-card/E.svelte';
	import type { ShowCardProps } from '#lib/variants/show-card/types.ts';

	const IMG = 'http://127.0.0.1:23799/images/w500';
	const BG = 'http://127.0.0.1:23799/images/w780';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');

	const components = { now: Now, A, B, C, D, E } as const;
	const Current = $derived(components[v as keyof typeof components] ?? Now);
	// The tall poster variant also stands two beside each other on desktop,
	// so no poster stands alone beside an empty half.
	const duo = $derived(v === 'D');

	// Three shows as people meet them on the profile: in progress, waiting, finished.
	const shows: ShowCardProps[] = [
		{
			name: 'Severance',
			poster: `${IMG}/s95396-p.jpg`,
			backdrop: `${BG}/s95396-b.jpg`,
			href: '/library/5',
			group: 'in_progress',
			watched: 11,
			total: 19,
			progress: 58,
			nextText: 'Next S2 E3 +7',
			serverText: 'On server',
			serverOn: true,
			mayDownload: false,
			downloadHref: null,
			onDownload: () => {}
		},
		{
			name: 'Only Murders in the Building',
			poster: `${IMG}/s48830-p.jpg`,
			backdrop: `${IMG}/s48830-p.jpg`,
			href: '/library/12',
			group: 'waiting',
			watched: 55,
			total: 55,
			// The page wiring computes 100 here too, so part and page agree.
			progress: 100,
			nextText: 'S6 E6 airs tomorrow',
			serverText: 'On server',
			serverOn: true,
			mayDownload: false,
			downloadHref: null,
			onDownload: () => {}
		},
		{
			name: 'Chernobyl',
			poster: `${IMG}/s87108-p.jpg`,
			backdrop: `${BG}/s87108-b.jpg`,
			href: '/library/11',
			group: 'finished',
			watched: 5,
			total: 5,
			progress: 100,
			nextText: '5 of 5 watched',
			serverText: 'On server',
			serverOn: true,
			mayDownload: false,
			downloadHref: null,
			onDownload: () => {}
		}
	];

	// The states that matter, each with a short label.
	const states: { label: string; props: Partial<ShowCardProps> }[] = [
		{ label: 'Long name', props: { name: 'Only Murders in the Building: The Final Season' } },
		{ label: 'No poster', props: { poster: null, backdrop: null } },
		{ label: 'Not on server', props: { serverOn: false, serverText: 'Not on the server' } },
		{ label: 'Next episode missing', props: { serverOn: false, serverText: 'Next episode not on server' } },
		{ label: 'May download', props: { mayDownload: true, downloadHref: '/library/5' } },
		// The dropped show stands as the page draws it: Home Town, no next line.
		{ label: 'Dropped', props: { name: 'Home Town', poster: `${IMG}/s12135-p.jpg`, backdrop: null, group: 'dropped', watched: 40, total: 145, progress: 28, nextText: '', serverOn: false, serverText: 'Not on the server' } }
	];
</script>

<svelte:head><title>Show card variants · HolyArrs</title></svelte:head>

<div class="page" class:duo>
	<div class="part-box" data-part>
		<div class="list">
			{#each shows as s (s.name)}
				<Current {...s} />
			{/each}
		</div>
	</div>

	<div class="states">
		{#each states as st (st.label)}
			<div class="state">
				<p class="state-label">{st.label}</p>
				<div class="state-box">
					<Current {...shows[0]} {...st.props} />
				</div>
			</div>
		{/each}
	</div>
</div>

<style>
	.page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); max-width: 480px; margin: 0 auto; }
	.part-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); }
	.list { display: grid; grid-template-columns: 1fr; gap: var(--s-4); }
	.states { display: flex; flex-direction: column; gap: var(--s-5); }
	.state { display: flex; flex-direction: column; gap: var(--s-2); }
	.state-label { font: var(--t-footnote); color: var(--text-muted); margin: 0; }
	.state-box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); box-shadow: 0 0 0 1px var(--line); }
	/* On a phone every card stands two beside each other, like the grid of the
	   real page, so no tall poster stands alone beside an empty half. */
	@media (max-width: 767px) {
		.list { grid-template-columns: repeat(2, 1fr); gap: var(--s-4) var(--s-3); }
	}
	@media (min-width: 768px) {
		.page.duo .list { grid-template-columns: repeat(2, 1fr); gap: var(--s-4) var(--s-3); }
	}
</style>
