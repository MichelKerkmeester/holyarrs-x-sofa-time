<script lang="ts">
	// The variant page: one form of the share-image actions alone in a box the
	// width of its place on the real page, with the states that matter under it.
	// ?v=now draws the present component with the same data.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { monthLabel, type MonthAnswer } from '#lib/mediaservers/month.svelte.ts';
	import type { WrappedImageSource } from '#lib/mediaservers/wrapped-image.ts';
	import WrappedActions from '#lib/mediaservers/WrappedActions.svelte';
	import A from '#lib/variants/share-image/A.svelte';
	import B from '#lib/variants/share-image/B.svelte';
	import C from '#lib/variants/share-image/C.svelte';
	import D from '#lib/variants/share-image/D.svelte';
	import E from '#lib/variants/share-image/E.svelte';
	import type { ShareImageDemo } from '#lib/variants/share-image/types.ts';

	const forms = { A, B, C, D, E };
	const asked = page.url.searchParams.get('v') ?? 'A';
	const now = asked === 'now';
	const Form = now ? WrappedActions : (forms[asked as keyof typeof forms] ?? A);

	// The present component reads the browser's share capability itself, so the
	// page stubs it before it mounts, like the states of the real page do.
	if (now) {
		Object.defineProperty(navigator, 'canShare', { value: () => true, configurable: true });
		Object.defineProperty(navigator, 'share', { value: async () => {}, configurable: true });
	}

	// The same made-up month the real page opens, read from the demo server.
	let source = $state<WrappedImageSource | null>(null);
	let kid = $state<WrappedImageSource | null>(null);

	onMount(async () => {
		try {
			const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
			const a = await api.get<MonthAnswer>(`/my/month?month=2026-11&tz=${encodeURIComponent(tz)}`);
			const p = await api.get<{ display_name?: string }>('/my/profile');
			if (!a.summary) return;
			const whose = p.display_name ? t('mediaservers.month.wrapped.whose', { name: p.display_name }) : t('mediaservers.month.wrapped.mine');
			source = { period: a.month, whose, heading: monthLabel(a.month), summary: a.summary, estimated: a.totals.estimated };
			kid = { ...source, whose: t('mediaservers.month.wrapped.whose', { name: t('mediaservers.month.wrapped.actions.variants.kidName') }) };
		} catch {
			// The box stays empty rather than showing a form without its data.
		}
	});

	const states: { key: string; label: string; demo: ShareImageDemo; narrow?: boolean; kid?: boolean }[] = $derived([
		{ key: 'busy', label: t('mediaservers.month.wrapped.actions.variants.busy'), demo: { busy: true } },
		{ key: 'noShare', label: t('mediaservers.month.wrapped.actions.variants.noShare'), demo: { noShare: true } },
		{ key: 'saveFailed', label: t('mediaservers.month.wrapped.actions.variants.saveFailed'), demo: { saveFailed: true } },
		{ key: 'shareFailed', label: t('mediaservers.month.wrapped.actions.variants.shareFailed'), demo: { shareFailed: true } },
		// Words stay the same in every state, so a long line is drawn as a narrow
		// measure: the lines wrap and nothing may be cut.
		{ key: 'longLine', label: t('mediaservers.month.wrapped.actions.variants.longLine'), demo: {}, narrow: true },
		{ key: 'kid', label: t('mediaservers.month.wrapped.actions.variants.kid'), demo: {}, kid: true },
	]);
</script>

<div class="si-page">
	<h1 class="si-title">{now ? t('mediaservers.month.wrapped.actions.variants.headingNow') : t('mediaservers.month.wrapped.actions.variants.heading', { v: asked })}</h1>
	{#if source}
		<div class="si-box" data-part>
			<p class="muted small">{t('mediaservers.month.wrapped.counted')}</p>
			<p class="muted small">{t('mediaservers.month.wrapped.hoursEstimated')}</p>
			{#if now}
				<WrappedActions {source} />
			{:else}
				<Form {source} demo={{}} />
			{/if}
		</div>
		{#if !now && kid}
			<div class="si-states">
				{#each states as st (st.key)}
					<div class="si-state" data-state={st.key}>
						<p class="si-label">{st.label}</p>
						<div class="si-statebox" class:si-narrow={st.narrow}>
							{#if st.kid}
								<p class="muted small">{kid.whose}</p>
							{/if}
							<p class="muted small">{t('mediaservers.month.wrapped.counted')}</p>
							<p class="muted small">{t('mediaservers.month.wrapped.hoursEstimated')}</p>
							{#if st.kid}
								<Form source={kid} demo={st.demo} />
							{:else}
								<Form {source} demo={st.demo} />
							{/if}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	{/if}
</div>

<style>
	.si-page {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.si-title {
		font: var(--t-title2);
		margin: 0;
	}
	/* The box is as wide as the place of the component on the real page: the
	   560 px dialog window with its own padding around the footer. */
	.si-box {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		width: min(35rem, 100%);
		margin-inline: auto;
		padding: var(--s-4);
		background: var(--surface-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		overflow: hidden;
		text-align: center;
	}
	.si-box p {
		margin: 0;
	}
	.si-states {
		display: grid;
		grid-template-columns: minmax(0, 35rem);
		justify-content: center;
		gap: var(--s-4);
	}
	.si-state {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.si-label {
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.si-statebox {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-4);
		background: var(--surface-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
		text-align: center;
	}
	.si-statebox p {
		margin: 0;
	}
	/* The long line state: a narrow measure, so every line wraps long. */
	.si-statebox.si-narrow {
		width: min(14rem, 100%);
		margin-inline: auto;
	}
</style>
