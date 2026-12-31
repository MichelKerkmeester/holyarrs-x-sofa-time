<script lang="ts">
	// The variant page: one variant alone, chosen by ?v=now or ?v=A to ?v=E, standing once
	// in its box as it does on its page. Under it, with a small label above each, its other
	// states that matter. The box carries the page padding around the part, and on desktop
	// it is as wide as the part's place on the real page: the negative inline margin lets
	// the padding bleed into the frame's own gutter, so the part keeps the exact column width.
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import RunProgress from '#lib/historyimport/RunProgress.svelte';
	import type { ImportRun } from '#lib/historyimport/historyimport.ts';
	import type { ImportProgressProps } from '#lib/variants/import-progress/types.ts';
	import A from '#lib/variants/import-progress/A.svelte';
	import B from '#lib/variants/import-progress/B.svelte';
	import C from '#lib/variants/import-progress/C.svelte';
	import D from '#lib/variants/import-progress/D.svelte';
	import E from '#lib/variants/import-progress/E.svelte';
	import sampleJson from '#lib/variants/import-progress/sample.json';

	const sample = sampleJson as unknown as {
		running: ImportRun;
		queued: ImportRun;
		done: ImportRun;
		failedPart: ImportRun;
		longError: ImportRun;
	};

	const variants: Record<string, Component<ImportProgressProps>> = { now: RunProgress, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const V = $derived(variants[key] ?? RunProgress);

	// The other states that matter, at most six, each drawn inline under the part.
	const others = $derived([
		{ id: 'done', label: t('historyimport.vp.done'), run: sample.done, lost: false, stopping: false },
		{ id: 'waiting', label: t('historyimport.vp.waiting'), run: sample.queued, lost: false, stopping: false },
		{ id: 'lost', label: t('historyimport.vp.lost'), run: sample.running, lost: true, stopping: false },
		{ id: 'stopping', label: t('historyimport.vp.stopping'), run: sample.running, lost: false, stopping: true },
		{ id: 'failed', label: t('historyimport.vp.failed'), run: sample.failedPart, lost: false, stopping: false },
		{ id: 'long', label: t('historyimport.vp.long'), run: sample.longError, lost: false, stopping: false }
	]);
</script>

<svelte:head><title>{t('historyimport.vp.title')} · HolyArrs</title></svelte:head>

<div class="vp">
	<div class="box" data-part>
		<V run={sample.running} onstop={() => {}} />
		{#each others as s (s.id)}
			<section class="state" data-state={s.id}>
				<p class="state-label">{s.label}</p>
				<V run={s.run} lost={s.lost} stopping={s.stopping} onstop={() => {}} />
			</section>
		{/each}
	</div>
</div>

<style>
	/* The same column rule as the settings shell, so the box matches the real place. */
	.vp {
		max-width: 1120px;
		margin-inline: auto;
	}
	.box {
		display: flow-root;
		padding: var(--s-4);
		margin-inline: calc(-1 * var(--s-4));
	}
	.state {
		margin-top: var(--s-8);
		padding-top: var(--s-4);
		border-top: var(--border-w) solid var(--line);
	}
	.state-label {
		margin: 0 0 var(--s-3);
		color: var(--text-faint);
		font: var(--t-footnote);
		font-weight: var(--weight-semibold);
	}
</style>
