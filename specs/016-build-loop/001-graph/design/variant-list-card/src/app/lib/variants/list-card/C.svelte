<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Facts from './Facts.svelte';
	import { artwork } from './card.ts';
	import type { ListCardProps } from './types.ts';
	import './card.css';

	let props: ListCardProps = $props();
	const src = $derived(artwork(props)[0]);
</script>

<a class="list-choice ticket" href={to(`/lists/${props.list.id}`)}>
	<Facts list={props.list} layout="ticket" />
	<div class="stub" aria-hidden="true">
		<div class="print" class:missing={!src}>
			{#if src}
				<img {src} alt="" loading="lazy" decoding="async" />
			{:else}
				<Icon name="list" size={24} />
			{/if}
		</div>
	</div>
</a>

<style>
	a.ticket {
		padding: 0;
		padding-inline-start: var(--s-4);
		overflow: hidden;
	}
	.stub {
		display: grid;
		align-items: center;
		align-self: stretch;
		flex: none;
		padding: var(--s-3);
		background: var(--surface-2);
		border-inline-start: 1px dashed var(--line-strong);
	}
	.print {
		position: relative;
		inline-size: calc(var(--s-12) + var(--s-2));
		aspect-ratio: var(--poster-ratio);
		overflow: hidden;
		border-radius: var(--r-sm);
		box-shadow: var(--shadow-card);
	}
	img { position: absolute; inset: 0; }
	a.ticket :global(.facts) { padding-block: var(--s-3); }
</style>
