<script lang="ts">
	// About your file: one line per note that has something to say. Names show five at most, then and n more.
	import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import type { SofaNotes } from './historyimport.ts';

	let { notes }: { notes: SofaNotes } = $props();

	const num = (n: number) => n.toLocaleString(appLocale());
	const counted = (base: string, n: number) => t(pluralKey(base, n), { n: num(n) });

	// The first five names, then and n more.
	function nameList(names: string[]): string {
		const shown = names.slice(0, 5).join(', ');
		const rest = names.length - 5;
		return rest > 0 ? `${shown} ${t('historyimport.file.more', { n: num(rest) })}` : shown;
	}

	const undated = $derived(notes.undated_movies + notes.undated_episodes);
	const lines = $derived(
		[
			undated > 0 ? counted('historyimport.file.undated', undated) : '',
			notes.extra_plays > 0 ? counted('historyimport.file.extraPlays', notes.extra_plays) : '',
			notes.bad_scores > 0 ? counted('historyimport.file.badScores', notes.bad_scores) : '',
			notes.unreadable_entries > 0 ? counted('historyimport.file.unreadable', notes.unreadable_entries) : '',
			notes.skipped_files.length ? t('historyimport.file.skippedFiles', { names: nameList(notes.skipped_files) }) : '',
			notes.unknown_fields.length ? t('historyimport.file.unknownFields', { names: nameList(notes.unknown_fields) }) : ''
		].filter(Boolean)
	);
</script>

{#if lines.length}
	<section class="notes card" data-testid="import-file-notes">
		<h2>{t('historyimport.file.about')}</h2>
		<ul>
			{#each lines as line (line)}<li>{line}</li>{/each}
		</ul>
	</section>
{/if}

<style>
	.notes { margin: var(--s-4) 0 0; padding: var(--s-4); background: var(--surface-2); }
	h2 { margin: 0 0 var(--s-2); font: var(--t-headline); }
	ul { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--s-1); }
	li { color: var(--text-muted); font: var(--t-callout); }
</style>
