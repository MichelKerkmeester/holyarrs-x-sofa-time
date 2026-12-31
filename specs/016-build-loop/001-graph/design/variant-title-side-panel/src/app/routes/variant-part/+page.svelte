<script lang="ts">
	// One variant of the title side panel, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part carries the page padding and, on desktop, the
	// width of the side column on the real page. It shows the panel as people
	// meet it: three titles, then the two phone places of one title. Under it,
	// the other states that matter, each with a small label above.
	// The one photo the demo picture server holds is derived from the metadata
	// answer's own address, so no host is written down here.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import '#lib/ui/title-page.css';
	import Now from '#lib/variants/title-side-panel/Now.svelte';
	import A from '#lib/variants/title-side-panel/A.svelte';
	import B from '#lib/variants/title-side-panel/B.svelte';
	import C from '#lib/variants/title-side-panel/C.svelte';
	import D from '#lib/variants/title-side-panel/D.svelte';
	import E from '#lib/variants/title-side-panel/E.svelte';
	import {
		severancePanel,
		wednesdayPanel,
		dunePanel,
		longNamePanel,
		longRolePanel,
		noStreamingPanel,
		manyServicesPanel,
		onlyLinksPanel,
		noPeoplePanel,
		severanceCaption,
		wednesdayCaption,
		duneCaption
	} from '#lib/variants/title-side-panel/data.ts';
	import type { TitleSidePanelProps } from '#lib/variants/title-side-panel/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');

	const components: Record<string, unknown> = { now: Now, A, B, C, D, E };
	const Current = $derived(components[v] ?? Now);

	let photo = $state('');
	let ready = $state(false);
	onMount(() => {
		api
			.get<{ poster?: string; backdrop?: string }>('/metadata/show/800001')
			.then((r) => {
				const art = r.poster ?? r.backdrop ?? '';
				try {
					photo = `${new URL(art).origin}/images/w185/pe1190668.jpg`;
				} catch {
					photo = '';
				}
			})
			.catch(() => {})
			.finally(() => (ready = true));
	});

	const noop = () => {};
	const withSeeAll = (p: TitleSidePanelProps): TitleSidePanelProps => ({ ...p, onseeall: noop });

	const three = $derived([
		{ caption: severanceCaption, props: withSeeAll(severancePanel()) },
		{ caption: wednesdayCaption, props: withSeeAll(wednesdayPanel()) },
		{ caption: duneCaption, props: withSeeAll(dunePanel(photo)) }
	]);
	const phoneTop = $derived({ ...severancePanel(), part: 'phone-top' as const });
	const phoneLinks = $derived({ ...severancePanel(), part: 'phone-links' as const });

	const states = $derived([
		{ label: t('variant.sidePanel.longNameLabel'), props: withSeeAll(longNamePanel()) },
		{ label: t('variant.sidePanel.longRoleLabel'), props: withSeeAll(longRolePanel()) },
		{ label: t('variant.sidePanel.noStreamingLabel'), props: withSeeAll(noStreamingPanel()) },
		{ label: t('variant.sidePanel.manyServicesLabel'), props: withSeeAll(manyServicesPanel()) },
		{ label: t('variant.sidePanel.onlyLinksLabel'), props: withSeeAll(onlyLinksPanel()) },
		{ label: t('variant.sidePanel.noPeopleLabel'), props: withSeeAll(noPeoplePanel()) }
	]);
</script>

<svelte:head><title>{t('variant.sidePanel.pageTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1 class="h">{t('variant.sidePanel.pageTitle')}</h1>

	{#if ready}
		<div class="box" data-part>
			<p class="label">{t('variant.sidePanel.threeTitlesLabel')}</p>
			{#each three as item (item.caption)}
				<div class="item">
					<p class="cap">{item.caption}</p>
					<Current {...item.props} />
				</div>
			{/each}
			<div class="item">
				<p class="label">{t('variant.sidePanel.phoneTopLabel')}</p>
				<Current {...phoneTop} />
			</div>
			<div class="item">
				<p class="label">{t('variant.sidePanel.phoneLinksLabel')}</p>
				<Current {...phoneLinks} />
			</div>
		</div>

		{#each states as s (s.label)}
			<div class="box state">
				<p class="label">{s.label}</p>
				<Current {...s.props} />
			</div>
		{/each}
	{/if}
</div>

<style>
	.page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-6); max-width: 720px; }
	.h { margin: 0; font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		display: flex;
		flex-direction: column;
		gap: var(--s-5);
		width: min(100%, calc(var(--s-16) * 6));
	}
	.box.state { background: var(--bg); gap: var(--s-3); }
	.item { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.label { margin: 0; font: var(--t-footnote); color: var(--text-muted); }
	.cap { margin: 0; font: var(--t-subhead); font-weight: 600; color: var(--text); }
</style>
