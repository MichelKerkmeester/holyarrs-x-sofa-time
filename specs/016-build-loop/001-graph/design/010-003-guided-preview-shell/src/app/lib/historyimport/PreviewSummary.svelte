<script lang="ts">
	// Step 2 of the first version: what the source answered, read only.
	import { t, tn, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import { countRows, partKey, type ImportPreview, type ImportSource } from './historyimport.ts';

	let { preview, source, switchedOn = false }: { preview: ImportPreview; source: ImportSource; switchedOn?: boolean } = $props();

	const name = $derived(t(source === 'simkl' ? 'historyimport.simkl' : 'historyimport.trakt'));
	const rows = $derived(countRows(preview));
	const icon = (part: string): IconName => (part === 'episodes' ? 'tv' : part === 'movies' ? 'film' : part === 'watchlist' ? 'clock' : part === 'ratings' ? 'star' : 'list');
	const num = (n: number) => n.toLocaleString(appLocale());
</script>

<p class="step">{t('historyimport.step2')}</p>
<h1 class="found">{t('historyimport.foundOn', { source: name })}</h1>
<p class="note">{t('historyimport.notOnServer')}</p>

{#if switchedOn}<p class="on" role="status"><Icon name="check" size={16} />{t('historyimport.switchedOn')}</p>{/if}
{#if preview.partial}<p class="note">{t('historyimport.partial')}</p>{/if}

<ul class="rows card">
	{#each rows as r (r.part)}
		<li>
			<Icon name={icon(r.part)} size={20} />
			<span class="txt">
				<span class="label">{t(partKey(r.part))}</span>
				{#if r.matches > 0}<span class="matches">{tn('historyimport.onServer', r.matches)}</span>{/if}
			</span>
			<span class="count">{num(r.count)}</span>
		</li>
	{/each}
</ul>

<style>
	.step { margin: var(--s-4) 0 var(--s-2); color: var(--accent-text); font: var(--t-caption); letter-spacing: 0.08em; text-transform: uppercase; }
	.found { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.note { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.on { display: flex; align-items: center; gap: var(--s-2); margin: var(--s-3) 0 0; color: var(--ok-text); font: var(--t-callout); }
	.rows { margin: var(--s-4) 0 0; padding: var(--s-2) 0; list-style: none; }
	.rows li { display: flex; align-items: center; gap: var(--s-3); min-height: 44px; padding: var(--s-2) var(--s-4); color: var(--text-muted); }
	.rows li + li { box-shadow: inset 0 1px 0 var(--line); }
	.txt { flex: 1; min-width: 0; }
	.label { display: block; color: var(--text); font: var(--t-headline); }
	.matches { display: block; margin-top: 2px; font: var(--t-subhead); }
	.count { font: var(--t-title3); font-variant-numeric: tabular-nums; color: var(--text); }
</style>
