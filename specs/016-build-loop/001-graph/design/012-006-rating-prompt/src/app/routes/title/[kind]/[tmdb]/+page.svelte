<script lang="ts">
	import { TitlePage } from '#lib/discover/index.ts';
	import { RatingPrompt, YourScore } from '#lib/requests/index.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { page } from '$app/state';

	// Every movie and show opens the one title page (lib/discover TitlePage), whether it is in the Library or not; /library/<id> renders it too.
	const kind = $derived(page.params.kind ?? '');
	const tmdb = $derived(page.params.tmdb ?? '');
	// Signed out, no place is filled, so the page keeps its current output.
	const signedIn = $derived(session.s.state === 'signed_in');
</script>

{#snippet firstScore(variant: 'chips' | 'tiles' | 'list' | 'mono')}
	<YourScore kind={kind === 'show' ? 'show' : 'movie'} {tmdb} {variant} />
{/snippet}

{#snippet titleExtras()}
	{#if kind === 'movie' || kind === 'show'}<RatingPrompt kind={kind === 'show' ? 'show' : 'movie'} {tmdb} />{/if}
{/snippet}

{#key `${kind}/${tmdb}`}<TitlePage {kind} {tmdb} firstScore={signedIn ? firstScore : undefined} {titleExtras} />{/key}
