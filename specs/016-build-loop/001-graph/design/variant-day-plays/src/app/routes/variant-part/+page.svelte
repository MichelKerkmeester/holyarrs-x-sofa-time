<script lang="ts">
	// The part page for the day sheet: one form alone in a box, chosen by ?v=now or
	// ?v=A to ?v=E. The sheet stands once as people meet it, and under it the other
	// states that matter, each with a small label: an empty day and a long name as
	// sheets, loading, failed and a stored month drawn inline as bodies. The facts
	// are made up and stay the same for every form; now draws the present form with
	// the same data. The day answers come through the same stubbed route the real
	// page reads, so every picture tells one story.
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Now from '#lib/variants/day-plays/Now.svelte';
	import A from '#lib/variants/day-plays/A.svelte';
	import B from '#lib/variants/day-plays/B.svelte';
	import C from '#lib/variants/day-plays/C.svelte';
	import D from '#lib/variants/day-plays/D.svelte';
	import E from '#lib/variants/day-plays/E.svelte';
	import type { DayPlaysProps } from '#lib/variants/day-plays/types.ts';
	import type { DayAnswer } from '#lib/mediaservers/month.svelte.ts';

	const forms: Record<string, Component<DayPlaysProps>> = { now: Now, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(forms[key] ?? Now);

	// The two days the states draw: the busy day and the day with the long names.
	const MAIN = '2026-12-19';
	const LONG = '2026-12-16';
	let main = $state<DayAnswer | null>(null);
	let long = $state<DayAnswer | null>(null);
	let ready = $state(false);

	onMount(async () => {
		try {
			const [a, b] = await Promise.all([
				api.get<DayAnswer>(`/my/month/day?date=${MAIN}&tz=UTC`),
				api.get<DayAnswer>(`/my/month/day?date=${LONG}&tz=UTC`)
			]);
			main = a;
			long = b;
		} catch {
			// The sheets draw their failed state when the read fails.
		}
		ready = true;
	});

	const noop = () => {};
	// One canonical configuration for every state and every form: history reading
	// off and inexact days, so the whole quiet foot shows in every picture.
	const base = { historyEnabled: false, exactDays: false, tz: 'UTC', onclose: noop, onstale: noop };
</script>

<svelte:head><title>{t('variants.dayPlays.title')}</title></svelte:head>

<div class="box" data-part>
	{#if !ready}
		<div class="sk" aria-hidden="true"></div>
	{:else}
		<section class="state main">
			<Variant {...base} date={MAIN} plays={main?.total ?? 1} monthSource="plays" specimen={{ answer: main, state: main ? undefined : 'failed' }} draw="inline" />
		</section>

		<section class="state">
			<h2 class="caption">{t('variants.dayPlays.empty')}</h2>
			<Variant {...base} date="2026-12-03" plays={0} monthSource="plays" draw="inline" />
		</section>

		<section class="state">
			<h2 class="caption">{t('variants.dayPlays.loading')}</h2>
			<div class="panel">
				<Variant {...base} date={MAIN} plays={main?.total ?? 1} monthSource="plays" specimen={{ state: 'loading' }} draw="body" />
			</div>
		</section>

		<section class="state">
			<h2 class="caption">{t('variants.dayPlays.failed')}</h2>
			<div class="panel">
				<Variant {...base} date={MAIN} plays={main?.total ?? 1} monthSource="plays" specimen={{ state: 'failed' }} draw="body" />
			</div>
		</section>

		<section class="state">
			<h2 class="caption">{t('variants.dayPlays.longName')}</h2>
			<Variant {...base} date={LONG} plays={long?.total ?? 1} monthSource="plays" specimen={{ answer: long, state: long ? undefined : 'failed' }} draw="inline" />
		</section>

		<section class="state">
			<h2 class="caption">{t('variants.dayPlays.stored')}</h2>
			<div class="panel">
				<Variant {...base} date="2026-09-12" plays={0} monthSource="stored" draw="body" />
			</div>
		</section>
	{/if}
</div>

<style>
	/* The box is as wide as the sheet's place on the real page, with the page
	   padding around it. */
	.box {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		max-width: calc(560px + var(--s-4) * 2);
		padding: var(--s-4);
	}
	.state {
		min-width: 0;
	}
	.caption {
		margin-block: 0 var(--s-2);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	/* The inline states draw as bodies inside one quiet panel. */
	.panel {
		padding: var(--s-4) var(--s-5);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--shadow-card);
	}
	.sk {
		height: var(--s-16);
		border-radius: var(--r-panel);
	}
</style>
