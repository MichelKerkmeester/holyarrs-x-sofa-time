<script lang="ts">
	// The head four forms share: the poster, the green finished line, the
	// question and the close button. The name wraps instead of cutting off,
	// so a long title never ends beside free room. quiet is true inside a
	// sheet that already announces the same lines to screen readers.
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		poster,
		name,
		finished,
		question,
		quiet = false,
		onclose
	}: {
		poster: string | null;
		name: string;
		finished: string;
		question: string;
		quiet?: boolean;
		onclose: () => void;
	} = $props();
</script>

<div class="head">
	<span class="poster"><Poster src={poster} {name} /></span>
	<div class="lines" aria-hidden={quiet ? 'true' : undefined}>
		<span class="done"><Icon name="check" size={16} />{finished}</span>
		<h2 class="question">{question}</h2>
	</div>
	<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={onclose} data-testid="prompt-close" />
</div>

<style>
	.head { display: flex; align-items: flex-start; gap: var(--s-3); }
	.poster { flex: none; width: var(--s-12); }
	.lines { display: grid; gap: var(--s-1); flex: 1; min-width: 0; }
	.done { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-text); font: var(--t-callout); }
	.question { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); overflow-wrap: anywhere; }
</style>
