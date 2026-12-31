<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Facts from './Facts.svelte';
	import { artwork } from './card.ts';
	import type { ListCardProps } from './types.ts';
	import './card.css';

	let props: ListCardProps = $props();
	const covers = $derived(artwork(props).slice(0, 4));
</script>

<a class="list-choice reel" href={to(`/lists/${props.list.id}`)}>
	<div class="frames" class:missing={!covers.length} aria-hidden="true">
		{#each covers as poster (poster)}
			<div class="frame">
				<img src={covers.length === 1 && props.display?.backdrop || poster} alt="" loading="lazy" decoding="async" />
			</div>
		{:else}
			<Icon name="list" size={32} />
		{/each}
	</div>
	<Facts list={props.list} layout="strip" />
</a>

<style>
	a.reel {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		padding: var(--s-2) var(--s-2) var(--s-4);
		gap: var(--s-3);
	}
	.frames {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 1fr;
		aspect-ratio: 8 / 3;
		inline-size: 100%;
		gap: calc(var(--s-1) / 2);
		border-radius: var(--r-btn);
		overflow: hidden;
	}
	.frame { position: relative; }
	img { position: absolute; inset: 0; object-position: center 32%; }
	a.reel :global(.facts) { margin-inline: var(--s-2); }
</style>
