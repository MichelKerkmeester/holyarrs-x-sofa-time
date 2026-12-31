<script lang="ts">
	// The head of the check step, the same words in every form: the step, the
	// found title, the switch-off line, the server note and the state lines.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import type { Check } from './check.svelte.ts';

	let { c }: { c: Check } = $props();
</script>

<header class="head">
	<p class="step">{t('historyimport.step2')}</p>
	<h1 tabindex="-1" data-step-heading>{c.isFile ? t('historyimport.file.found') : t('historyimport.foundOn', { source: c.name })}</h1>
	<p class="note">{t('historyimport.switchOffLine')}</p>
	<p class="info"><Icon name="info" size={18} />{t('historyimport.notOnServer')}</p>
	{#if c.switchedOn}<p class="on" role="status"><Icon name="check" size={16} />{t('historyimport.switchedOn')}</p>{/if}
	{#if c.partial}<p class="note">{t('historyimport.partial')}</p>{/if}
</header>

<style>
	.head { margin: 0 0 var(--s-4); }
	.step { margin: 0 0 var(--s-2); color: var(--accent-text); font: var(--t-caption); letter-spacing: 0.08em; text-transform: uppercase; }
	h1 { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	h1:focus { outline: none; }
	.note { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.info { display: flex; align-items: flex-start; gap: var(--s-2); margin: var(--s-4) 0 0; padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
	.info :global(.icon) { flex: none; margin-top: calc(var(--s-1) / 2); }
	.on { display: flex; align-items: center; gap: var(--s-2); margin: var(--s-3) 0 0; color: var(--ok-text); font: var(--t-callout); }
</style>
