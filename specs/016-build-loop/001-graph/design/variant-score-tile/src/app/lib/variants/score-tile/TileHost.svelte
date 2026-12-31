<script lang="ts">
	// The host that puts one design variant of the score tile in its real place on the title page.
	// It keeps the present flow: the rows come from the same store the present tile reads, a press
	// opens the present rating sheet, and signed out it draws nothing and asks nothing.
	import { session } from '#lib/core/session.svelte.ts';
	import RatingSheet from '#lib/requests/RatingSheet.svelte';
	import { newestRow, tmdbOK, type RatingKind } from '#lib/requests/ratings.ts';
	import { ratings } from '#lib/requests/ratings.svelte.ts';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { ScoreTileProps } from './types.ts';

	let { kind, tmdb, variant }: { kind: RatingKind; tmdb: string; variant: string } = $props();

	const forms = { A, B, C, D, E };
	const Comp = $derived(forms[variant as keyof typeof forms] ?? A);

	const shown = $derived(session.s.state === 'signed_in' && tmdbOK(tmdb));
	let open = $state(false);

	$effect(() => {
		if (shown) void ratings.load(kind, tmdb);
	});

	const rows = $derived(shown ? (ratings.rows(kind, tmdb) ?? []) : []);
	const newest = $derived(newestRow(rows));
	const pending = $derived(shown && ratings.rows(kind, tmdb) === undefined);

	const props = $derived<ScoreTileProps>({
		score: newest?.score,
		season: newest?.season ?? 0,
		pending,
		onopen: () => (open = true)
	});
</script>

{#if shown}
	<Comp {...props} />
	<RatingSheet bind:open {kind} {tmdb} season={newest?.season ?? 0} />
{/if}
