<script lang="ts">
	// The part page of the Wrapped forms. ?v=now shows the present card drawn
	// inline, ?v=A to ?v=E shows one variant alone in one box, with its other
	// states under it. On desktop the box is as wide as the card on the real
	// page, where the Wrapped opens as a window of this width.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Slot from '#lib/variants/wrapped-page/Slot.svelte';
	import WrappedActions from '#lib/mediaservers/WrappedActions.svelte';
	import { browserTimeZone, monthLabel, type MonthAnswer } from '#lib/mediaservers/month.svelte.ts';

	const LETTERS = ['A', 'B', 'C', 'D', 'E'];
	const asked = $derived(page.url.searchParams.get('v') ?? 'now');
	const variant = $derived(LETTERS.includes(asked) ? asked : null);

	const tz = browserTimeZone();
	const MAIN = '2026-11';
	// The other states that matter: facts missing, a long name not on the
	// server, and the view without the share and save buttons.
	const STATES = [
		{ key: 'nofacts', label: 'mediaservers.month.variant.noFacts', month: '2026-11', state: 'nofacts' },
		{ key: 'longname', label: 'mediaservers.month.variant.longName', month: '2026-08', state: '' },
		{ key: 'noactions', label: 'mediaservers.month.variant.noActions', month: MAIN, state: '' }
	];

	let answers = $state<Record<string, MonthAnswer | null>>({});
	let whoseName = $state<string | null>(null);

	async function load(key: string, m: string, state: string): Promise<void> {
		try {
			const q = `/my/month?month=${m}&tz=${encodeURIComponent(tz)}${state ? `&state=${state}` : ''}`;
			answers[key] = await api.get<MonthAnswer>(q);
		} catch {
			answers[key] = null;
		}
	}

	onMount(() => {
		void api
			.get<{ display_name?: string }>('/my/profile')
			.then((p) => (whoseName = p.display_name ?? null))
			.catch(() => (whoseName = null));
		void load('main', MAIN, '');
		for (const s of STATES) void load(s.key, s.month, s.state);
	});

	const whose = $derived(whoseName ? t('mediaservers.month.wrapped.whose', { name: whoseName }) : t('mediaservers.month.wrapped.mine'));
	const main = $derived(answers['main'] ?? null);
</script>

{#snippet mainActions()}
	{#if main?.summary}
		<WrappedActions
			source={{ period: main.month, whose, heading: monthLabel(main.month), summary: main.summary, estimated: main.totals.estimated }}
		/>
	{/if}
{/snippet}

<div class="part" data-part>
	<p class="label">{variant ? t('mediaservers.month.variant.letter', { v: variant }) : t('mediaservers.month.variant.now')}</p>
	{#if main?.summary}
		<Slot
			{variant}
			inline
			{whose}
			heading={monthLabel(main.month)}
			summary={main.summary}
			estimated={main.totals.estimated}
			actions={mainActions}
			onclose={() => {}}
		/>
	{/if}
	{#each STATES as s (s.key)}
		<p class="label">{t(s.label)}</p>
		{#if answers[s.key]?.summary}
			{@const a = answers[s.key]!}
			<Slot
				{variant}
				inline
				{whose}
				heading={monthLabel(a.month)}
				summary={a.summary}
				estimated={a.totals.estimated}
				onclose={() => {}}
			/>
		{/if}
	{/each}
</div>

<style>
	.part {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		width: min(calc(var(--s-16) * 8 + var(--s-12)), 100%);
		margin-inline: auto;
		padding: var(--s-4);
	}
	.label {
		font: var(--t-footnote);
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
</style>
