<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Facts from './Facts.svelte';
	import { artwork } from './card.ts';
	import type { ListCardProps } from './types.ts';
	import './card.css';

	let props: ListCardProps = $props();
	const covers = $derived(artwork(props).slice(0, 3));
</script>

<a class="list-choice collection" href={to(`/lists/${props.list.id}`)}>
	<div class="deck" aria-hidden="true">
		{#each covers as src, i (src)}
			<div class="poster" style:z-index={covers.length - i}>
				<img {src} alt="" loading="lazy" decoding="async" />
			</div>
		{:else}
			<div class="poster missing"><Icon name="list" size={20} /></div>
		{/each}
	</div>
	<Facts list={props.list} layout="deck" />
</a>

<style>
	a.collection { gap: var(--s-3); }
	.deck { display: flex; align-items: center; flex: none; isolation: isolate; }
	.poster {
		position: relative;
		inline-size: calc(var(--s-12) + var(--s-2));
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		box-shadow: 0 0 0 1px var(--surface-1), var(--shadow-card);
	}
	.poster + .poster { margin-inline-start: calc(-1 * var(--s-6)); inline-size: calc(var(--s-12) + var(--s-1)); }
	.poster:nth-child(3) { inline-size: var(--s-12); }
	img { position: absolute; inset: 0; }
</style>
