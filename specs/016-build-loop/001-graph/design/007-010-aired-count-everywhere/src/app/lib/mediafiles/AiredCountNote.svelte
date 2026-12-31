<!-- The one-time note on the Library page: show counts use aired episodes now. It closes per browser, and when storage refuses it closes for the visit only. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';

	const KEY = 'holyarrs.aired-count-note';
	let open = $state(false);

	onMount(() => {
		try {
			open = !localStorage.getItem(KEY);
		} catch {
			// Storage refused: the note shows and closes for this visit.
			open = true;
		}
	});

	function close() {
		open = false;
		try {
			localStorage.setItem(KEY, '1');
		} catch {
			// Storage refused: closed for this visit only.
		}
	}
</script>

{#if open}
	<div class="aired-note" role="note" data-testid="aired-count-note">
		<span class="ic"><Icon name="info" size={20} /></span>
		<p>{t('mediafiles.airedNote.text')}</p>
		<Button variant="secondary" size="sm" onclick={close} data-testid="aired-count-note-ok">{t('mediafiles.airedNote.gotIt')}</Button>
	</div>
{/if}

<style>
	.aired-note { display: flex; align-items: center; gap: 12px; margin-block: 4px 12px; padding: 12px 16px; border-radius: var(--r-btn); background: var(--surface-2); }
	.ic { display: grid; place-items: center; color: var(--text-muted); flex-shrink: 0; }
	p { flex: 1; margin: 0; font: var(--t-body); color: var(--text-muted); }
	/* On a phone the words take the full width and the button wraps below, at the end edge, with a 44 pixel target. */
	@media (max-width: 767px) {
		.aired-note { flex-wrap: wrap; row-gap: 10px; }
		p { flex: 1 1 calc(100% - 44px); }
		.aired-note :global(.ui-btn) { margin-inline-start: auto; min-height: 44px; }
	}
</style>
