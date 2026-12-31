<script lang="ts">
	// The weekday heads above a grid: the short name on wide screens, the narrow
	// letter on phones. January 1 2024 was a Monday, so the heads run Mon to Sun.
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';

	const locale = $derived(appLocale());
	const heads = $derived(Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i)));
	const short = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short' });
	const narrow = (d: Date) => d.toLocaleDateString(locale, { weekday: 'narrow' });
</script>

<div class="heads" aria-hidden="true">
	{#each heads as h, i (i)}
		<span class="hd"><span class="wide">{short(h)}</span><span class="phone">{narrow(h)}</span></span>
	{/each}
</div>

<style>
	.heads { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--s-1); }
	.hd { font: var(--t-caption); color: var(--text-muted); text-align: center; text-transform: uppercase; padding-bottom: var(--s-1); }
	.phone { display: none; }
	@container (max-width: 640px) {
		.wide { display: none; }
		.phone { display: inline; }
	}
</style>
