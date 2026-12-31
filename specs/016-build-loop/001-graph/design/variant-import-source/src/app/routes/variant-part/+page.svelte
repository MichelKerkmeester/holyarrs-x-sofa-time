<script lang="ts">
	// The variant page for import-source: one variant alone in a box, chosen by
	// ?v=now or ?v=A to ?v=E, with its other states drawn inline below it. The
	// data is made up and stays the same for every variant. now shows the
	// present component with the same data. The two sheet states render the
	// shared sheet parts inline, in the flow, not over the page.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import SourcePick from '#lib/historyimport/SourcePick.svelte';
	import { SOFA_TIME_MAX_BYTES, type ImportSource } from '#lib/historyimport/historyimport.ts';
	import A from '#lib/variants/import-source/A.svelte';
	import B from '#lib/variants/import-source/B.svelte';
	import C from '#lib/variants/import-source/C.svelte';
	import D from '#lib/variants/import-source/D.svelte';
	import E from '#lib/variants/import-source/E.svelte';
	import FileSheet from '#lib/variants/import-source/FileSheet.svelte';
	import SignInSheet from '#lib/variants/import-source/SignInSheet.svelte';
	import {
		demoDevice,
		demoSelected,
		mainAccounts,
		mainStatuses,
		noTraktStatuses,
		offStatuses,
		signedOutAccounts,
		signedOutStatuses
	} from '#lib/variants/import-source/demo.ts';

	const variants = { A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(key in variants ? variants[key as keyof typeof variants] : null);
	const now = $derived(key === 'now' || !Variant);

	// The header strip of variant C and the hero of now read the newest posters,
	// like the real page: the newest titles, else this week's trending movies.
	// data-posters-done tells the picture tool the read settled.
	let posters = $state<string[]>([]);
	let postersDone = $state(false);
	onMount(() => {
		(async () => {
			try {
				const r = await api.get<{ titles?: { kind?: string; artwork?: string[] }[] }>('/titles?newest=24');
				const list = (r.titles ?? [])
					.filter((x) => (x.kind === 'movie' || x.kind === 'show') && x.artwork?.[0])
					.slice(0, 24)
					.map((x) => x.artwork![0]);
				if (list.length) {
					posters = list;
					return;
				}
			} catch {
				// The fallback below still gives a strip.
			}
			try {
				const d = await api.get<{ items?: { poster?: string }[] }>('/discover?row=trending&kind=movie');
				posters = [...new Set((d.items ?? []).map((i) => i.poster ?? '').filter(Boolean))].slice(0, 24);
			} catch {
				// No pictures: the strip stays empty.
			}
		})().finally(() => (postersDone = true));
	});

	const noop = () => {};

	// The props every rendering shares. The actions do nothing on this page.
	const base = $derived({
		posters,
		canSettings: true,
		oncontinue: noop,
		onpickfile: noop,
		fileOpen: false,
		limitBytes: SOFA_TIME_MAX_BYTES,
		onuploaded: noop,
		onfileclose: noop,
		signOpen: false,
		device: null,
		signBusy: false,
		signError: '',
		expired: false,
		onstart: noop,
		onsignclose: noop
	});

	const mainProps = $derived({ ...base, statuses: mainStatuses, accounts: mainAccounts, watchOff: false, selected: demoSelected as ImportSource });
	const offProps = $derived({ ...base, statuses: offStatuses, accounts: mainAccounts, watchOff: true, selected: demoSelected as ImportSource });
	const noTraktProps = $derived({ ...base, statuses: noTraktStatuses, accounts: mainAccounts, watchOff: false, selected: demoSelected as ImportSource });
	const signedOutProps = $derived({ ...base, statuses: signedOutStatuses, accounts: signedOutAccounts, watchOff: false, selected: demoSelected as ImportSource });
</script>

<svelte:head><title>import-source variants · HolyArrs</title></svelte:head>

<div class="wrap" data-posters-done={postersDone}>
	<div class="box" data-part>
		<div class="main">
			{#if now}
				<SourcePick {...mainProps} notice="" />
			{:else}
				<Variant {...mainProps} />
			{/if}
		</div>

		<section class="state">
			<p class="label">{t('variantparts.source.watchOff')}</p>
			{#if now}
				<SourcePick {...offProps} notice="" />
			{:else}
				<Variant {...offProps} />
			{/if}
		</section>

		<section class="state">
			<p class="label">{t('variantparts.source.noTrakt')}</p>
			{#if now}
				<SourcePick {...noTraktProps} notice="" />
			{:else}
				<Variant {...noTraktProps} />
			{/if}
		</section>

		<section class="state">
			<p class="label">{t('variantparts.source.signedOut')}</p>
			{#if now}
				<SourcePick {...signedOutProps} notice="" />
			{:else}
				<Variant {...signedOutProps} />
			{/if}
		</section>

		{#if !now}
			<section class="state">
				<p class="label">{t('variantparts.source.fileSheet')}</p>
				<FileSheet open={true} limitBytes={SOFA_TIME_MAX_BYTES} onuploaded={noop} onclose={noop} inline={true} />
			</section>

			<section class="state">
				<p class="label">{t('variantparts.source.signInSheet')}</p>
				<SignInSheet open={true} source={demoSelected} device={demoDevice} busy={false} error="" expired={false} onstart={noop} onclose={noop} inline={true} />
			</section>
		{/if}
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
