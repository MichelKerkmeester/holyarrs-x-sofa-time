<!-- A small spinner and the word beside the list name while a save is on its
     way. The word carries the meaning when motion is reduced. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
</script>

<span class="mark" role="status">
	<span class="spin" aria-hidden="true"></span>
	<span class="word">{t('requests.personalLists.saving')}</span>
</span>

<style>
	.mark {
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
	}
	.word {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* The same spinner the Button part draws while it is busy. */
	.spin {
		flex: none;
		display: inline-block;
		width: var(--s-4);
		height: var(--s-4);
		border-radius: 50%;
		border: 2px solid currentColor;
		border-right-color: transparent;
		color: var(--text-muted);
		animation: spin 0.8s linear infinite;
	}
	@keyframes spin {
		to {
			transform: rotate(1turn);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.spin {
			animation: none;
			border-right-color: currentColor;
			opacity: var(--disabled-opacity);
		}
	}
</style>
