<script lang="ts">
	// The heading every variant draws the same way: the way back on a phone,
	// the question and the hint. The save action does not stand here.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let { onback }: { onback: () => void } = $props();
</script>

<div class="mtop">
	<button class="mback" aria-label={t('historyimport.match.back')} onclick={onback}><Icon name="chevronLeft" size={20} /></button>
	<span class="mtitle">{t('historyimport.chooseMatches')}</span>
</div>
<div class="head">
	<h1 data-step-heading tabindex="-1">{t('historyimport.match.title')}</h1>
	<p class="hint">{t('historyimport.match.hint')}</p>
</div>

<style>
	.mtop { display: none; }
	.head { margin: var(--s-4) 0 var(--s-5); }
	.head h1 { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.head h1:focus { outline: none; }
	.hint { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	@media (max-width: 767px) {
		.mtop { display: grid; grid-template-columns: var(--tap) 1fr var(--tap); align-items: center; margin: 0 0 var(--s-2); }
		.mback { width: var(--tap); height: var(--tap); display: grid; place-items: center; padding: 0; border: var(--border-w) solid var(--line); border-radius: 50%; background: var(--surface-1); color: var(--text); cursor: pointer; }
		.mback:hover { background: var(--surface-2); }
		.mback:focus-visible { outline: none; box-shadow: var(--focus-ring); }
		.mtitle { text-align: center; font: var(--t-headline); }
	}
</style>
