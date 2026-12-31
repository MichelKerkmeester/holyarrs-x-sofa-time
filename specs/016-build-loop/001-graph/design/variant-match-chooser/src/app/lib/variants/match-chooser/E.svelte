<script lang="ts">
	// Variant E, plain words: no circles and no dividers. The candidates read as
	// plain lines of text with air around them, and only the chosen line carries
	// a small tick at its far end, in the space every line keeps free.
	import Icon from '#lib/ui/Icon.svelte';
	import Head from './Head.svelte';
	import SaveBar from './SaveBar.svelte';
	import States from './States.svelte';
	import Empty from './Empty.svelte';
	import { candidateLabel, countLine, sharedLabel } from './shared.ts';
	import type { MatchChooserProps } from './types.ts';

	let { matches, loadError, gone, picks, saving, saveError, onpick, onsave, onback, onretry }: MatchChooserProps = $props();
	const uid = $props.id();
</script>

{#if gone || loadError || !matches}
	<States {gone} {loadError} loading={!gone && !loadError && !matches} {onback} {onretry} />
{:else}
	<Head {onback} />
	{#if !matches.length}
		<Empty />
	{:else}
		<div class="groups" class:locked={saving} aria-busy={saving || undefined}>
			{#each matches as m (m.match_id)}
				<fieldset class="group" disabled={saving}>
					<legend class="ghead">
						<span class="name">{m.source_title}</span>
						<span class="count">{countLine(m)}</span>
					</legend>
					<div class="rows">
						{#each m.candidates as c (c.tmdb_id)}
							<label class="row" class:on={picks[m.match_id] === c.tmdb_id}>
								<input type="radio" name="hi-match-{uid}-{m.match_id}" value={c.tmdb_id} checked={picks[m.match_id] === c.tmdb_id} onchange={() => onpick(m.match_id, c.tmdb_id)} />
								<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
								<span class="mark" aria-hidden="true">{#if picks[m.match_id] === c.tmdb_id}<Icon name="check" size={18} />{/if}</span>
							</label>
						{/each}
					</div>
				</fieldset>
			{/each}
		</div>
		<SaveBar {matches} {picks} {saving} {saveError} {onsave} />
	{/if}
{/if}

<style>
	.groups.locked { opacity: var(--disabled-opacity); }
	.group { min-width: 0; margin: 0 0 var(--s-5); padding: 0; border: 0; }
	.group:last-child { margin-bottom: 0; }
	.ghead { float: inline-start; width: 100%; padding: 0; margin: 0; }
	.name { display: block; font: var(--t-headline); overflow-wrap: anywhere; }
	.count { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.rows { clear: both; padding-top: var(--s-2); }
	.row { position: relative; display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); min-height: var(--tap); padding: var(--s-2) var(--s-3); border-radius: var(--r-btn); cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.row:hover { background: var(--surface-2); }
	.row input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	.row:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.lbl { min-width: 0; font: var(--t-body); overflow-wrap: anywhere; }
	.row.on .lbl { color: var(--accent-text); }
	.sub { display: block; color: var(--text-muted); font: var(--t-caption); }
	/* Every line keeps the mark's place free at its end, so a tick never moves the words. */
	.mark { flex: none; width: 20px; height: 20px; display: grid; place-items: center; color: var(--accent-text); }
</style>
