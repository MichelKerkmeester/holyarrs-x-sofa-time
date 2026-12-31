<script lang="ts">
	// The note every form shares: the label, the line that says only the person
	// sees it, and the field. The field grows with a long note up to a cap,
	// then scrolls inside.
	import Icon from '#lib/ui/Icon.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { RATING_NOTE_MAX } from '#lib/requests/ratings.ts';

	let { id, note, onnote }: { id: string; note: string; onnote: (v: string) => void } = $props();
</script>

<div class="noteline">
	<label class="lbl" for={id}>{t('requests.ratingSheet.note')}</label>
	<span class="private"><Icon name="lock" size={14} />{t('requests.ratingSheet.private')}</span>
</div>
<textarea {id} class="input note" rows={2} maxlength={RATING_NOTE_MAX} placeholder={t('requests.ratingSheet.notePlaceholder')} value={note} oninput={(e) => onnote(e.currentTarget.value)}></textarea>

<style>
	.noteline { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); margin-block-end: var(--s-2); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: 600; }
	.private { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); font: var(--t-footnote); font-weight: 500; }
	textarea.note { line-height: 1.45; field-sizing: content; max-height: calc(var(--s-16) * 4); }
</style>
