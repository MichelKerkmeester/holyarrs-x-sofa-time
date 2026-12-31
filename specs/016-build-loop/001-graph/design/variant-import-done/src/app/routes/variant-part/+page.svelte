<script lang="ts">
	// The gallery of one variant of the done view. ?v=A to ?v=E shows one
	// variant, ?v=now the present component, with the same data. The box holds
	// the part as people meet it: the done run with its real counts and its open
	// matches. Under it, inside the same box so the pictures show them, the other
	// states that matter, each with a small label. The runs come from the same
	// reads the real page makes, answered by states.mjs.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import DoneUndo from '#lib/historyimport/DoneUndo.svelte';
	import type { ImportRun, MatchList } from '#lib/historyimport/historyimport.ts';
	import A from '#lib/variants/import-done/A.svelte';
	import B from '#lib/variants/import-done/B.svelte';
	import C from '#lib/variants/import-done/C.svelte';
	import D from '#lib/variants/import-done/D.svelte';
	import E from '#lib/variants/import-done/E.svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'A');
	const Variant = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : null);
	const now = $derived(v === 'now');

	let runs = $state<Record<number, ImportRun>>({});
	let openMatches = $state(0);
	let ready = $state(false);

	onMount(async () => {
		try {
			const ids = [41, 42, 43, 44, 45, 46, 47];
			const [list, matches] = await Promise.all([
				Promise.all(ids.map((id) => api.get<ImportRun>(`/my/import/runs/${id}`))),
				api.get<MatchList>('/my/import/runs/41/matches')
			]);
			for (const r of list) runs[r.id] = r;
			openMatches = matches.matches.length;
		} catch {
			// The gallery stays empty when a read fails. The pictures name it.
		}
		ready = true;
	});

	// The props every state shares. The gallery performs no action of its own.
	const props = (id: number) => ({ run: runs[id], openMatches: id === 41 ? openMatches : 0, canManage: true, onundone: () => {} });
</script>

{#snippet view(id: number)}
	{#if now}
		<DoneUndo {...props(id)} />
	{:else if Variant}
		<Variant {...props(id)} />
	{/if}
{/snippet}

<svelte:head>
	<title>{t('variantpart.title')}</title>
</svelte:head>

<div class="page">
	<header class="head">
		<h1 class="title">{t('variantpart.title')}</h1>
		<p class="sub">{t('variantpart.subtitle')}</p>
	</header>

	{#if ready}
		<div class="box" data-part>
			{@render view(41)}

			<section class="states" aria-label={t('variantpart.states')}>
				<h2 class="states-title">{t('variantpart.states')}</h2>
				<div class="state">
					<p class="label">{t('variantpart.stopped')}</p>
					{@render view(42)}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.failed')}</p>
					{@render view(43)}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.undone')}</p>
					{@render view(44)}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.download')}</p>
					{@render view(45)}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.undated')}</p>
					{@render view(46)}
				</div>
				<div class="state">
					<p class="label">{t('variantpart.partError')}</p>
					{@render view(47)}
				</div>
			</section>
		</div>
	{/if}
</div>

<style>
	/* The page padding sits around the box, as the brief asks. */
	.page {
		display: flex;
		flex-direction: column;
		gap: var(--s-5);
		padding: var(--s-4);
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.title {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
	}
	.sub {
		color: var(--text-muted);
		font: var(--t-callout);
	}
	/* The box is as wide as the part's place on the real page: the settings
	   column on a wide screen, the full width under it otherwise. */
	.box {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		width: 100%;
	}
	.states {
		display: flex;
		flex-direction: column;
		gap: var(--s-5);
	}
	.states-title {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
	}
	.label {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	@media (min-width: 768px) {
		.box,
		.state {
			max-width: 1100px;
		}
	}
</style>
