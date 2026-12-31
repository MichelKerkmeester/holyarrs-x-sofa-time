<script lang="ts">
	// The variant page for match-chooser: one variant alone in a box, chosen by
	// ?v=now or ?v=A to ?v=E, with its other states drawn inline below it. The
	// data is made up and stays the same for every variant. now shows the present
	// component with the same data. The actions do nothing on this page.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import A from '#lib/variants/match-chooser/A.svelte';
	import B from '#lib/variants/match-chooser/B.svelte';
	import C from '#lib/variants/match-chooser/C.svelte';
	import D from '#lib/variants/match-chooser/D.svelte';
	import E from '#lib/variants/match-chooser/E.svelte';
	import Now from '#lib/variants/match-chooser/Now.svelte';
	import { LONG_NAME_MATCHES, RUN_MATCHES, SHARED_LABEL_MATCHES, TWO_PICKED } from '#lib/variants/match-chooser/demo.ts';
	import type { MatchChooserProps } from '#lib/variants/match-chooser/types.ts';

	const variants = { A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(key in variants ? variants[key as keyof typeof variants] : null);
	const now = $derived(key === 'now' || !Variant);

	const noop = () => {};
	// The props every rendering shares. The actions do nothing on this page.
	const base = (over: Partial<MatchChooserProps> = {}): MatchChooserProps => ({
		matches: RUN_MATCHES,
		loadError: '',
		gone: false,
		picks: {},
		saving: false,
		saveError: false,
		onpick: noop,
		onsave: noop,
		onback: noop,
		onretry: noop,
		...over
	});

	// A save that stopped halfway: The Office was saved and left the list, the
	// Dune pick is still here with the message above the button.
	const failedProps = base({ matches: RUN_MATCHES.slice(1), picks: { 102: TWO_PICKED[102] }, saveError: true });
</script>

<svelte:head><title>match-chooser variants · HolyArrs</title></svelte:head>

<!-- The page's own gutter stands outside the box, so the box keeps only its
	inner padding and the chooser inside gets the width it has on the real page. -->
<div class="box" data-part>
	<div class="main">
		{#if now}
			<Now {...base()} />
		{:else}
			<Variant {...base()} />
		{/if}
	</div>

	<section class="state">
		<p class="label">{t('variantparts.match.picked')}</p>
		{#if now}
			<Now {...base({ picks: TWO_PICKED })} />
		{:else}
			<Variant {...base({ picks: TWO_PICKED })} />
		{/if}
	</section>

	<section class="state">
		<p class="label">{t('variantparts.match.saving')}</p>
		{#if now}
			<Now {...base({ picks: TWO_PICKED, saving: true })} />
		{:else}
			<Variant {...base({ picks: TWO_PICKED, saving: true })} />
		{/if}
	</section>

	<section class="state">
		<p class="label">{t('variantparts.match.failed')}</p>
		{#if now}
			<Now {...failedProps} />
		{:else}
			<Variant {...failedProps} />
		{/if}
	</section>

	<section class="state">
		<p class="label">{t('variantparts.match.empty')}</p>
		{#if now}
			<Now {...base({ matches: [] })} />
		{:else}
			<Variant {...base({ matches: [] })} />
		{/if}
	</section>

	<section class="state">
		<p class="label">{t('variantparts.match.longName')}</p>
		{#if now}
			<Now {...base({ matches: LONG_NAME_MATCHES })} />
		{:else}
			<Variant {...base({ matches: LONG_NAME_MATCHES })} />
		{/if}
	</section>

	<section class="state">
		<p class="label">{t('variantparts.match.sharedLabel')}</p>
		{#if now}
			<Now {...base({ matches: SHARED_LABEL_MATCHES })} />
		{:else}
			<Variant {...base({ matches: SHARED_LABEL_MATCHES })} />
		{/if}
	</section>
</div>

<style>
	.box { max-width: 980px; margin-inline: auto; padding: var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--bg); }
	.main { margin: 0 0 var(--s-6); }
	.state { margin: 0 0 var(--s-6); padding-top: var(--s-5); border-top: var(--border-w) solid var(--line); }
	.state:last-child { margin-bottom: 0; }
	.label { margin: 0 0 var(--s-3); color: var(--text-muted); font: var(--t-footnote); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; }
	/* The showcase box has no tab bar, so a bar fixed above one stands in the flow here. */
	.box :global(.foot), .box :global(.savebar) { position: static !important; }
</style>
