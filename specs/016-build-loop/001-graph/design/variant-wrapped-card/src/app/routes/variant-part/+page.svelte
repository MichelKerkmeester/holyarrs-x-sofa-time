<script lang="ts">
	// The part page of the five Wrapped row forms. ?v=now shows the present row,
	// ?v=A to ?v=E shows one form alone, inside the box with data-part that the
	// shoot tool crops to. The box holds the component as people meet it: the row
	// three times with different card titles (December, the January swap, a finished
	// year open) and a row with one card. Under it, each state that matters stands
	// with a small label: loading, load failed, no cards yet, a card opening, no art
	// and a Kid account. Every section draws the same data for now and for the forms,
	// so the pictures compare the forms and not the data. The stories come from the
	// same crafted answers as the page pictures, read at run time.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Slot from '#lib/variants/wrapped-card/Slot.svelte';
	import { rowCards, type WrappedAnswer } from '#lib/mediaservers/wrapped.svelte.ts';
	import type { WrappedRowData } from '#lib/variants/wrapped-card/types.ts';

	const asked = $derived(page.url.searchParams.get('v') ?? 'now');
	const variant = $derived(['A', 'B', 'C', 'D', 'E'].includes(asked) ? asked : null);

	// The stories of the main display and of the art and Kid states. Each carries
	// the month the row reads as its today, so the January swap and the New marks
	// stand where they stand on the real page.
	const STORIES = [
		{ key: 'dec', today: '2026-12', label: 'mediaservers.month.wrappedRow.variant.dec' },
		{ key: 'jan', today: '2027-01', label: 'mediaservers.month.wrappedRow.variant.jan' },
		{ key: 'feb', today: '2027-02', label: 'mediaservers.month.wrappedRow.variant.feb' },
		{ key: 'single', today: '2027-01', label: 'mediaservers.month.wrappedRow.variant.single' },
		{ key: 'noart', today: '2026-12', label: 'mediaservers.month.wrappedRow.variant.noart' },
		{ key: 'kid', today: '2026-12', label: 'mediaservers.month.wrappedRow.variant.kid' }
	];

	let answers = $state<Record<string, WrappedAnswer | null>>({});

	onMount(() => {
		for (const s of STORIES) {
			api
				.get<WrappedAnswer>(`/my/wrapped?story=${s.key}`)
				.then((a) => (answers[s.key] = a))
				.catch(() => (answers[s.key] = null));
		}
	});

	// The part page never opens a view: a press only draws the busy form.
	const noop = () => {};

	function storyData(key: string): WrappedRowData | null {
		const s = STORIES.find((x) => x.key === key);
		const a = answers[key];
		if (!s || !a) return null;
		return { cards: rowCards(a, s.today), loading: false, error: false, today: s.today, onretry: noop };
	}

	// The states that need no read.
	const loadingData: WrappedRowData = { cards: [], loading: true, error: false, today: '2026-12', onretry: noop };
	const errorData: WrappedRowData = { cards: [], loading: false, error: true, today: '2026-12', onretry: noop };
	const noneData: WrappedRowData = { cards: [], loading: false, error: false, today: '2026-12', onretry: noop };

	const dec = $derived(storyData('dec'));
</script>

<svelte:head><title>{t('mediaservers.month.wrappedRow.variant.partTitle')}</title></svelte:head>

<div class="box" data-part>
	{#each STORIES.slice(0, 4) as s (s.key)}
		{@const d = storyData(s.key)}
		<section class="group">
			<p class="label">{t(s.label)}</p>
			{#if d}
				<Slot {variant} onopen={noop} busy={null} data={d} />
			{/if}
		</section>
	{/each}

	<section class="group">
		<p class="label">{t('mediaservers.month.wrappedRow.variant.loading')}</p>
		<Slot {variant} onopen={noop} busy={null} data={loadingData} />
	</section>
	<section class="group">
		<p class="label">{t('mediaservers.month.wrappedRow.variant.error')}</p>
		<Slot {variant} onopen={noop} busy={null} data={errorData} />
	</section>
	<section class="group">
		<p class="label">{t('mediaservers.month.wrappedRow.variant.none')}</p>
		<Slot {variant} onopen={noop} busy={null} data={noneData} />
	</section>
	<section class="group">
		<p class="label">{t('mediaservers.month.wrappedRow.variant.busy')}</p>
		{#if dec}
			<Slot {variant} onopen={noop} busy="2026-11" data={dec} />
		{/if}
	</section>
	{#each STORIES.slice(4) as s (s.key)}
		{@const d = storyData(s.key)}
		<section class="group">
			<p class="label">{t(s.label)}</p>
			{#if d}
				<Slot {variant} onopen={noop} busy={null} data={d} />
			{/if}
		</section>
	{/each}
</div>

<style>
	/* The box carries the page padding. The part page stands in the same content
	   column as the real page, so the box fills the width of the row's place there
	   on phone and on desktop, and the forms draw at the width people meet them. */
	.box {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		padding: var(--s-4);
		min-width: 0;
	}
	.group {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
</style>
