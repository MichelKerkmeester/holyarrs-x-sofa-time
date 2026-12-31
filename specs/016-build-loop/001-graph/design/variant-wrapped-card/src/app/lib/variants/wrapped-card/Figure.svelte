<script lang="ts">
	// One count as a figure, shared by the forms that draw the counts as numbers:
	// the number large, its word quiet under it. The words are the ones of the
	// counts line, so every form says the same thing.
	import { tn } from '#lib/core/i18n/i18n.svelte.ts';

	let { n, kind, size = 'md' }: { n: number; kind: 'episodes' | 'movies'; size?: 'md' | 'lg' } = $props();
</script>

<span class="fig" class:lg={size === 'lg'}>
	<span class="n">{n}</span>
	<span class="w">{tn(kind === 'episodes' ? 'mediaservers.month.wrapped.episodes' : 'mediaservers.month.wrapped.movies', n)}</span>
</span>

<style>
	.fig {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.n {
		font: var(--t-title2);
		font-variant-numeric: tabular-nums;
	}
	.lg .n {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.w {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
