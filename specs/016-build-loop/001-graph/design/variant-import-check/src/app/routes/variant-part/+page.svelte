<script lang="ts">
	// The variant page for import-check: one form alone in a box, chosen by ?v=now
	// or ?v=A to ?v=E, with its other states drawn inline below it. The data is
	// made up and stays the same for every form. now shows the present component
	// with the same data. The Watchlist-off state needs a press, so it stands
	// only for the five forms, not for the present component.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PreviewStep from '#lib/historyimport/PreviewStep.svelte';
	import A from '#lib/variants/import-check/A.svelte';
	import B from '#lib/variants/import-check/B.svelte';
	import C from '#lib/variants/import-check/C.svelte';
	import D from '#lib/variants/import-check/D.svelte';
	import E from '#lib/variants/import-check/E.svelte';
	import { demoNotes, demoPreview, filePreview, longNamesPreview, noMissingPreview } from '#lib/variants/import-check/demo.ts';
	import type { ImportSource } from '#lib/historyimport/historyimport.ts';

	const variants = { A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(key in variants ? variants[key as keyof typeof variants] : null);
	const now = $derived(key === 'now' || !Variant);

	const noop = () => {};

	// The props every rendering shares. The actions do nothing on this page.
	const base = $derived({
		switchedOn: false,
		uploadToken: undefined,
		canManage: true,
		onrun: noop,
		onconflict: noop,
		onrechoose: noop
	});

	const mainProps = $derived({ ...base, preview: demoPreview(), source: 'simkl' as ImportSource });
	const noMissingProps = $derived({ ...base, preview: noMissingPreview(), source: 'simkl' as ImportSource });
	const memberProps = $derived({ ...base, preview: demoPreview(), source: 'simkl' as ImportSource, canManage: false });
	const fileProps = $derived({ ...base, preview: filePreview(), source: 'sofa_time' as ImportSource, notes: demoNotes, uploadToken: 'made-up-token' });
	const longProps = $derived({ ...base, preview: longNamesPreview(), source: 'simkl' as ImportSource });
</script>

<svelte:head><title>{t('variantparts.check.title')}</title></svelte:head>

<div class="wrap">
	<div class="box" data-part>
		<div class="main">
			{#if now}
				<PreviewStep {...mainProps} />
			{:else}
				<Variant {...mainProps} />
			{/if}
		</div>

		{#if !now}
			<section class="state">
				<p class="label">{t('variantparts.check.off')}</p>
				<Variant {...mainProps} />
			</section>
		{/if}

		<section class="state">
			<p class="label">{t('variantparts.check.noMissing')}</p>
			{#if now}
				<PreviewStep {...noMissingProps} />
			{:else}
				<Variant {...noMissingProps} />
			{/if}
		</section>

		<section class="state">
			<p class="label">{t('variantparts.check.member')}</p>
			{#if now}
				<PreviewStep {...memberProps} />
			{:else}
				<Variant {...memberProps} />
			{/if}
		</section>

		<section class="state">
			<p class="label">{t('variantparts.check.file')}</p>
			{#if now}
				<PreviewStep {...fileProps} />
			{:else}
				<Variant {...fileProps} />
			{/if}
		</section>

		<section class="state">
			<p class="label">{t('variantparts.check.longNames')}</p>
			{#if now}
				<PreviewStep {...longProps} />
			{:else}
				<Variant {...longProps} />
			{/if}
		</section>
	</div>
</div>

<style>
	.wrap { padding: var(--s-4); }
	.box { max-width: 980px; margin-inline: auto; padding: var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--bg); }
	.main { margin: 0 0 var(--s-6); }
	.state { margin: 0 0 var(--s-6); padding-top: var(--s-5); border-top: var(--border-w) solid var(--line); }
	.state:last-child { margin-bottom: 0; }
	.label { margin: 0 0 var(--s-3); color: var(--text-muted); font: var(--t-footnote); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
	/* The showcase box has no tab bar, so a foot fixed above one stands in the flow here. */
	.box :global(.foot) { position: static !important; }
</style>
