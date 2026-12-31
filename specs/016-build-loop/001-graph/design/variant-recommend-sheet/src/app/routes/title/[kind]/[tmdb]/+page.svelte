<script lang="ts">
	import { TitlePage } from '#lib/discover/index.ts';
	import HideTitleButton from '#lib/profiles/HideTitleButton.svelte';
	import PeopleOnTitle from '#lib/profiles/PeopleOnTitle.svelte';
	import RecommendButton from '#lib/profiles/RecommendButton.svelte';
	import { page } from '$app/state';

	// Every movie and show opens the one title page (lib/discover TitlePage), whether it is in the Library or not; /library/<id> renders it too.
	const kind = $derived(page.params.kind ?? '');
	const tmdb = $derived(page.params.tmdb ?? '');
</script>

{#key `${kind}/${tmdb}`}
	<TitlePage {kind} {tmdb}>
		{#snippet titleActions()}
			<RecommendButton {kind} {tmdb} />
			<HideTitleButton {kind} {tmdb} />
		{/snippet}
		{#snippet titleExtras()}
			<PeopleOnTitle {kind} {tmdb} />
		{/snippet}
	</TitlePage>
{/key}
