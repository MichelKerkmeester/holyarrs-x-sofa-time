<script lang="ts">
	// The legend under the grid: what the circling arrow and the hollow ring mean.
	// The words are the present ones, with the Download offered form for a manager.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let { offered = true }: { offered?: boolean } = $props();
</script>

<ul class="legend" aria-label={t('discover.calendarMonth.legend')}>
	<li><Icon name="refresh" size={14} /><span class="wide">{t('discover.calendarMonth.legendByItself')}</span><span class="phone">{t('discover.calendarMonth.legendByItselfShort')}</span></li>
	<li><span class="ring" aria-hidden="true"></span><span class="wide">{offered ? t('discover.calendarMonth.legendNotKeptOffered') : t('discover.calendarMonth.legendNotKept')}</span><span class="phone">{t('discover.calendarMonth.legendNotKept')}</span></li>
</ul>

<style>
	.legend { display: flex; flex-wrap: wrap; gap: var(--s-1) var(--s-4); list-style: none; margin: var(--s-1) 0 0; padding: 0; }
	.legend li { display: inline-flex; align-items: center; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); }
	.legend li :global(svg) { color: var(--accent-text); }
	.ring { flex: none; width: var(--s-3); height: var(--s-3); border: var(--border-w) solid var(--text-faint); border-radius: 50%; box-sizing: border-box; }
	.phone { display: none; }
	@container (max-width: 640px) {
		.wide { display: none; }
		.phone { display: inline; }
		.legend { gap: var(--s-1) var(--s-3); }
	}
</style>
