<script lang="ts">
	import { TitlePage } from '#lib/discover/index.ts';
	import YourScore from '#lib/requests/YourScore.svelte';
	import TileHost from '#lib/variants/score-tile/TileHost.svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { page } from '$app/state';

	// Every movie and show opens the one title page (lib/discover TitlePage), whether it is in the Library or not; /library/<id> renders it too.
	const kind = $derived(page.params.kind ?? '');
	const tmdb = $derived(page.params.tmdb ?? '');
	// Signed out, no place is filled, so the page keeps its current output.
	const signedIn = $derived(session.s.state === 'signed_in');
	// The mockup switch: ?variant=A to E puts that form of the score tile in the facts score row.
	const tileVariant = $derived(page.url.searchParams.get('variant') ?? undefined);
</script>

{#snippet firstScore(variant: 'chips' | 'tiles' | 'list' | 'mono')}
	{#if variant === 'tiles' && tileVariant}
		<TileHost kind={kind === 'show' ? 'show' : 'movie'} {tmdb} variant={tileVariant} />
	{:else}
		<YourScore kind={kind === 'show' ? 'show' : 'movie'} {tmdb} {variant} />
	{/if}
{/snippet}

{#key `${kind}/${tmdb}`}<TitlePage {kind} {tmdb} firstScore={signedIn ? firstScore : undefined} />{/key}
