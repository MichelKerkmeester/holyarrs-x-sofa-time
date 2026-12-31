<script lang="ts">
	// The score question at the next visit of a title page: one ask for the newest finished item of this title.
	// Signed out, or without a positive TMDB id, it draws nothing and asks nothing.
	// ?variant=A to E draws one of the five forms of the question in place of the present sheet.
	import type { Component } from 'svelte';
	import { page } from '$app/state';
	import { session } from '#lib/core/session.svelte.ts';
	import RatingSheet from './RatingSheet.svelte';
	import Host from '#lib/variants/rating-prompt/Host.svelte';
	import A from '#lib/variants/rating-prompt/A.svelte';
	import B from '#lib/variants/rating-prompt/B.svelte';
	import C from '#lib/variants/rating-prompt/C.svelte';
	import D from '#lib/variants/rating-prompt/D.svelte';
	import E from '#lib/variants/rating-prompt/E.svelte';
	import type { RatingPromptProps } from '#lib/variants/rating-prompt/types.ts';
	import { loadStillTitle, loadViews, pickPromptItem, questionOff, readSkipKeys, saveSkipKey, skipKey, tmdbOK, type RatingKind, type StillItem } from './ratings.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { kind, tmdb }: { kind: RatingKind; tmdb: string } = $props();

	const shown = $derived(session.s.state === 'signed_in' && tmdbOK(tmdb));
	let item = $state<StillItem | null>(null);
	let open = $state(false);
	// One ask per visit: a closed question does not open again on the same page.
	let tried = $state(false);

	// The variant round: ?variant=A to E puts one of the five forms in the real place.
	const forms: Record<string, Component<RatingPromptProps>> = { A, B, C, D, E };
	const variantKey = $derived(page.url.searchParams.get('variant') ?? '');
	const Variant = $derived(forms[variantKey] ?? null);

	// The lines of the question: a movie, a finished season, or a whole ended show.
	const prompt = $derived(
		item
			? {
					finished: item.kind === 'movie' ? t('requests.ratings.promptDoneMovie') : item.season > 0 ? t('requests.ratings.promptDoneSeason', { n: item.season }) : t('requests.ratings.promptDoneShow'),
					question: item.season > 0 && item.kind === 'show' ? t('requests.ratings.promptSoFar', { name: item.name }) : t('requests.ratings.promptWas', { name: item.name }),
					poster: item.poster
				}
			: undefined
	);

	$effect(() => {
		if (!shown || tried) return;
		tried = true;
		void ask();
	});

	async function ask() {
		try {
			const still = await loadStillTitle(kind, tmdb);
			if (!still.enabled || !still.linked) return;
			const views = await loadViews();
			if (questionOff(views)) return;
			const found = pickPromptItem(still.items, kind, tmdb, readSkipKeys(views), Date.now());
			// The answer can come late: the page must still show this title, and no other dialog may be open.
			if (!found || !shown || document.querySelector('dialog[open]')) return;
			item = found;
			try {
				await saveSkipKey(skipKey(found));
			} catch {
				// A failed key save still opens the question.
			}
			open = true;
		} catch {
			// A failed read asks nothing and shows no error.
		}
	}

</script>

{#if item && prompt}
	<div class="prompt-root">
		{#if Variant}
			<Host kind={item.kind} tmdb={item.tmdb_id} season={item.season} name={item.name} poster={item.poster || null} finished={prompt.finished} question={prompt.question} form={Variant} onclose={() => (item = null)} />
		{:else}
			<RatingSheet bind:open {kind} {tmdb} season={item.season} {prompt} onclose={() => (item = null)} />
		{/if}
	</div>
{/if}

<style>
	/* The title page gives the first block after its hero a negative top margin to pull it into the hero's gap.
		A box-less wrapper keeps that rule off the dialog, so the sheet keeps its own centred placement. */
	.prompt-root { display: contents; }
</style>
