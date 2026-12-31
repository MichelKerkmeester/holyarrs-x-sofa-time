<script lang="ts">
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Facts from './Facts.svelte';
	import { artwork, progress } from './card.ts';
	import type { ListCardProps } from './types.ts';
	import './card.css';

	let props: ListCardProps = $props();
	const src = $derived(props.display?.backdrop || artwork(props)[0]);
	const value = $derived(progress(props));
</script>

<a class="list-choice row" href={to(`/lists/${props.list.id}`)}>
	<div class="dial" aria-hidden="true">
		{#if value !== null}
			<svg viewBox="0 0 64 64" class:done={value === 100}>
				<circle cx="32" cy="32" r="30" />
				{#if value > 0}
					<circle class="arc" cx="32" cy="32" r="30" pathLength="100" stroke-dasharray="{value} 100" transform="rotate(-90 32 32)" />
				{/if}
			</svg>
		{/if}
		<div class="portrait" class:missing={!src}>
			{#if src}
				<img {src} alt="" loading="lazy" decoding="async" />
			{:else}
				<Icon name={value === null ? 'wish' : 'list'} size={20} />
			{/if}
		</div>
	</div>
	<Facts list={props.list} layout="ring" />
	<Icon name="chevronRight" size={16} />
</a>

<style>
	a.row {
		padding: var(--s-2);
		background: transparent;
		border-color: transparent;
		color: var(--text-muted);
		gap: var(--s-3);
	}
	a.row:hover { background: var(--surface-2); box-shadow: none; border-color: transparent; }
	.dial { position: relative; flex: none; inline-size: var(--s-16); aspect-ratio: 1; }
	svg { position: absolute; inset: 0; inline-size: 100%; fill: none; stroke: var(--surface-3); stroke-width: 3; }
	svg:dir(rtl) { transform: scaleX(-1); }
	.arc { stroke: var(--accent); stroke-linecap: round; }
	.done .arc { stroke: var(--ok); }
	.portrait { position: absolute; inset: calc(var(--s-3) / 2); overflow: hidden; border-radius: 50%; }
</style>
