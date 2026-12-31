<script lang="ts">
	// One variant of the title action row, chosen by ?v=now or ?v=A to ?v=E.
	// The box with data-part carries the page padding. Under it, the other
	// states that matter, each with a small label above.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Now from '#lib/variants/title-actions/Now.svelte';
	import A from '#lib/variants/title-actions/A.svelte';
	import B from '#lib/variants/title-actions/B.svelte';
	import C from '#lib/variants/title-actions/C.svelte';
	import D from '#lib/variants/title-actions/D.svelte';
	import E from '#lib/variants/title-actions/E.svelte';
	import {
		showMissingActions,
		showDownloadingActions,
		showOnServerActions,
		showFailedActions,
		memberActions,
		longNameActions
	} from '#lib/variants/title-actions/data.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const phone = $derived(page.url.searchParams.get('phone') === '1');

	const components: Record<string, unknown> = { now: Now, A, B, C, D, E };
	const Current = $derived(components[v] ?? Now);

	const moreLabel = $derived(t('variant.titleActions.moreLabel'));
	const main = $derived(showMissingActions());

	const states = $derived([
		{ label: t('variant.titleActions.downloadingLabel'), items: showDownloadingActions() },
		{ label: t('variant.titleActions.onServerLabel'), items: showOnServerActions() },
		{ label: t('variant.titleActions.failedLabel'), items: showFailedActions() },
		{ label: t('variant.titleActions.memberLabel'), items: memberActions() },
		{ label: t('variant.titleActions.longNameLabel'), items: longNameActions() }
	]);
</script>

<svelte:head><title>{t('variant.titleActions.pageTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1 class="h">{t('variant.titleActions.pageTitle')}</h1>

	<div class="box" data-part>
		<p class="label">{t('variant.titleActions.mainLabel')}</p>
		<Current items={main} {moreLabel} {phone} />
	</div>

	{#each states as s (s.label)}
		<div class="box state">
			<p class="label">{s.label}</p>
			<Current items={s.items} {moreLabel} {phone} />
		</div>
	{/each}
</div>

<style>
	.page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-6); max-width: 720px; }
	.h { margin: 0; font: var(--t-title2); letter-spacing: var(--t-title2-track); text-wrap: balance; }
	.box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line); border-radius: var(--r-card);
		background: var(--surface-1);
		display: flex; flex-direction: column; gap: var(--s-3);
	}
	.box.state { background: var(--bg); }
	.label { margin: 0; font: var(--t-footnote); color: var(--text-muted); }
</style>
