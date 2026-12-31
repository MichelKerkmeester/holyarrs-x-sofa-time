<script lang="ts">
	// The facts of one row every form shows under the name: the finished line
	// with its date (wide words on a wide list, short words on a narrow one)
	// and the Not on the server mark.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { StillItem } from '#lib/requests/ratings.ts';
	import { lineOf } from './types.ts';

	let { item }: { item: StillItem } = $props();
</script>

<span class="facts">
	<span class="date only-wide">{lineOf(item, true)}</span>
	<span class="date only-narrow">{lineOf(item, false)}</span>
	{#if !item.on_server}<span class="off">{t('requests.ratings.notOnServer')}</span>{/if}
</span>

<style>
	.facts {
		display: grid;
		gap: var(--s-1);
		min-width: 0;
	}
	.date {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.off {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.only-narrow {
		display: none;
	}
	@container (max-width: 819px) {
		.only-wide {
			display: none;
		}
		.only-narrow {
			display: inline;
		}
	}
</style>
