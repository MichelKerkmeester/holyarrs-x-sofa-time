<!--
	The present component behind the same props type, for the ?v=now picture.
	It forwards to PlayTick for an episode tick and SeasonTick for a season
	tick, so the present form shows next to the variants with the same data.
-->
<script lang="ts">
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import SeasonTick from '#lib/mediafiles/SeasonTick.svelte';
	import type { WatchedTickProps } from './types.ts';

	let props: WatchedTickProps = $props();
</script>

{#if props.episode === undefined}
	<SeasonTick
		target={props.target}
		season={props.season}
		episodes={props.episodes ?? []}
		seasonWord={props.seasonWord ?? String(props.season)}
		name={props.name ?? ''}
		poster={props.poster}
		watched={props.watched}
	/>
{:else}
	<PlayTick
		kind={props.kind}
		target={props.target}
		season={props.season}
		episode={props.episode}
		name={props.name ?? ''}
		pending={props.pending ?? false}
		episodes={props.episodes}
		ontick={props.ontick}
		pressed={props.pressed}
		readonly={props.readonly ?? false}
		inlineQuestion={props.inlineQuestion ?? false}
		inrow={props.inrow ?? false}
		poster={props.poster}
	/>
{/if}
