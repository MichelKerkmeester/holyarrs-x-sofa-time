<script lang="ts">
	// Nothing waiting: one calm line, drawn the same way in every variant.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
</script>

<p class="empty"><Icon name="info" size={18} />{t('historyimport.match.empty')}</p>

<style>
	.empty { display: flex; align-items: flex-start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
</style>
