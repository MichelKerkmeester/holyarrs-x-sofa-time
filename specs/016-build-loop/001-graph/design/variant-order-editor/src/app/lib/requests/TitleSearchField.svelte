<script lang="ts">
	// The one search field of the Add titles page. It filters this page as the person types,
	// so it is not the top bar field (that one opens the Search page). Built like the
	// Downloads filter field, from the same tokens.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		term = $bindable(''),
		label,
		placeholder,
		note = '',
		oninput,
		testid = 'title-search'
	}: { term?: string; label: string; placeholder: string; note?: string; oninput?: () => void; testid?: string } = $props();

	let el = $state<HTMLInputElement>();
	const has = $derived(!!term.trim());

	function key(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		e.preventDefault();
		if (term) term = '';
		else el?.blur();
	}
</script>

<div class="find" data-testid={testid}>
	<span class="well">
		<span class="mag" aria-hidden="true"><Icon name="search" size={16} /></span>
		<input bind:this={el} bind:value={term} type="text" inputmode="search" {placeholder} aria-label={label} autocomplete="off" spellcheck="false" oninput={() => oninput?.()} onkeydown={key} data-testid="{testid}-input" />
		{#if note}<span class="note" aria-live="polite">{note}</span>{/if}
		{#if has}
			<button type="button" class="clr" aria-label={t('requests.personalLists.clearSearch')} onclick={() => { term = ''; el?.focus(); }} data-testid="{testid}-clear"><Icon name="x" size={14} /></button>
		{/if}
	</span>
</div>

<style>
	.find {
		display: flex;
		flex: none;
		width: 100%;
		min-width: 220px;
		height: var(--topbar-ctl);
		box-sizing: border-box;
		padding: 3px;
		border: 1px solid var(--line);
		border-radius: calc(14px * var(--radius-scale, 1));
		background: color-mix(in srgb, var(--surface-1) 72%, transparent);
		box-shadow: inset 0 1px 0 color-mix(in srgb, var(--text) 6%, transparent);
		transition: border-color var(--dur-fast);
	}
	.find:hover {
		border-color: color-mix(in srgb, var(--line-strong) 60%, var(--line));
	}
	.find:focus-within {
		border-color: var(--line-strong);
		background: color-mix(in srgb, var(--surface-1) 86%, transparent);
		box-shadow: var(--focus-ring);
	}
	.well {
		position: relative;
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
		height: var(--topbar-in);
		padding: 0 var(--s-2) 0 var(--s-3);
		border-radius: var(--r-btn);
	}
	.mag {
		display: grid;
		place-items: center;
		flex: none;
		color: var(--text-muted);
	}
	.find:focus-within .mag {
		color: var(--text);
	}
	input {
		flex: 1;
		min-width: 0;
		height: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-callout);
		outline: none;
	}
	input::placeholder {
		color: var(--text-muted);
		text-overflow: ellipsis;
	}
	.note {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.clr {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
		padding: 0;
		border: 0;
		border-radius: var(--r-sm);
		background: color-mix(in srgb, var(--text) 8%, transparent);
		color: var(--text);
		cursor: pointer;
	}
	.clr:hover {
		background: color-mix(in srgb, var(--text) 14%, transparent);
	}
	.clr:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
</style>
