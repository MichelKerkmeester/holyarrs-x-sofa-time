<script lang="ts">
	// The optional private note, shared by every variant: the label with its lock
	// and the privacy line, and a field that grows with a long note up to a cap.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import type { SheetView } from './types.ts';

	const uid = $props.id();
	let { view, id = uid }: { view: SheetView; id?: string } = $props();
</script>

<div class="noteline">
	<label class="lbl" for={id}>{t('requests.ratingSheet.note')}</label>
	<span class="private"><Icon name="lock" size={14} />{t('requests.ratingSheet.private')}</span>
</div>
<textarea
	{id}
	class="input"
	rows={2}
	maxlength={view.noteMax}
	placeholder={t('requests.ratingSheet.notePlaceholder')}
	value={view.note}
	oninput={(e) => view.setNote(e.currentTarget.value)}
></textarea>

<style>
	.noteline { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); margin-bottom: var(--s-2); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: var(--weight-semibold); }
	.private { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); font-weight: var(--weight-medium); }
	/* The note field grows with a long note up to a cap, then scrolls inside. */
	textarea.input { line-height: 1.45; field-sizing: content; min-block-size: calc(var(--s-16) + var(--s-3)); max-height: calc(var(--s-16) * 3); }
</style>
