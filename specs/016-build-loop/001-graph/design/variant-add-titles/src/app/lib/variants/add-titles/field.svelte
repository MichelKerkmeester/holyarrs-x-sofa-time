<script lang="ts">
	// The search field of the forms that draw their own: same mechanics as the
	// present field (Escape clears or leaves, the clear button empties and keeps
	// the focus, the note counts the results), in the look each form asks for.
	// 'flush' sits tight under the header, 'card' is a bordered well over the
	// page, 'well' wears the present field's outer well and 'panel' is the first
	// row inside a bordered panel, with no edge of its own.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		term = $bindable(''),
		note = '',
		look = 'card',
		oninput
	}: { term?: string; note?: string; look?: 'flush' | 'card' | 'panel' | 'well'; oninput?: (value: string) => void } = $props();

	let el = $state<HTMLInputElement>();
	const has = $derived(!!term.trim());

	function key(e: KeyboardEvent) {
		if (e.key !== 'Escape') return;
		e.preventDefault();
		if (term) term = '';
		else el?.blur();
	}
</script>

<div class="find {look}">
	<span class="mag" aria-hidden="true"><Icon name="search" size={16} /></span>
	<input
		bind:this={el}
		bind:value={term}
		type="text"
		inputmode="search"
		placeholder={t('requests.personalLists.searchPlaceholder')}
		aria-label={t('requests.personalLists.searchLabel')}
		autocomplete="off"
		spellcheck="false"
		oninput={() => oninput?.(term)}
		onkeydown={key}
		data-testid="title-search-input"
	/>
	{#if note}<span class="note" aria-live="polite">{note}</span>{/if}
	{#if has}
		<button type="button" class="clr" aria-label={t('requests.personalLists.clearSearch')} onclick={() => { term = ''; el?.focus(); }} data-testid="title-search-clear">
			<span class="clrface"><Icon name="x" size={14} /></span>
		</button>
	{/if}
</div>

<style>
	.find {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--topbar-ctl);
		padding: 0 var(--s-2);
		padding-inline-start: var(--s-3);
		box-sizing: border-box;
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
		align-self: stretch;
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
	/* The face keeps the present clear button's look; the button around it grows
	   to the phone tap target, so the target is 44px and the face stays small.
	   28px is the present face's own size; no token holds it. The class is not
	   'chip': the app's global chip style would draw a status dot on it. */
	.clr {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
		padding: 0;
		border: 0;
		border-radius: var(--r-sm);
		background: none;
		color: var(--text);
		cursor: pointer;
	}
	.clrface {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: var(--r-sm);
		background: color-mix(in srgb, var(--text) 8%, transparent);
	}
	.clr:hover .clrface {
		background: color-mix(in srgb, var(--text) 14%, transparent);
	}
	.clr:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	/* flush: a filled row with no edge, tight under the header. */
	.flush {
		background: var(--surface-2);
		border-radius: var(--r-btn);
	}
	.flush:focus-within {
		background: var(--surface-1);
		box-shadow: var(--focus-ring);
	}
	/* card: a bordered well over the page. */
	.card {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.card:focus-within {
		border-color: var(--line-strong);
		box-shadow: var(--focus-ring);
	}
	/* panel: the first row inside a bordered panel. The rows of the panel draw
	   the hairline under the field and the pane around it wears the focus ring,
	   so this row keeps no edge and no ring of its own. */
	.panel {
		padding-inline: var(--s-4);
		border-radius: 0;
	}
	.panel:focus-within {
		box-shadow: none;
	}
	/* well: the present field's outer well, drawn with tokens. */
	.well {
		padding: var(--s-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: color-mix(in srgb, var(--surface-1) 72%, transparent);
		box-shadow: inset 0 var(--border-w) 0 color-mix(in srgb, var(--text) 6%, transparent);
	}
	.well:focus-within {
		border-color: var(--line-strong);
		background: color-mix(in srgb, var(--surface-1) 86%, transparent);
		box-shadow: var(--focus-ring);
	}
	@media (max-width: 767px) {
		.clr {
			width: var(--tap);
			height: var(--tap);
		}
	}
</style>
