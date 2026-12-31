<script lang="ts">
	// Variant A, quiet list: the whole page is one borderless-feeling panel of
	// hairline rows. Every label starts at the same edge, so the words that
	// tell two candidates apart line up down the page. One save bar below.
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
		<div class="list" class:locked={saving} aria-busy={saving || undefined}>
			{#each matches as m (m.match_id)}
				<fieldset class="group" disabled={saving}>
					<legend class="ghead">
						<span class="gline">
							<span class="name">{m.source_title}</span>
							<span class="count">{countLine(m)}</span>
						</span>
					</legend>
					{#each m.candidates as c (c.tmdb_id)}
						<label class="row" class:on={picks[m.match_id] === c.tmdb_id}>
							<input type="radio" name="hi-match-{uid}-{m.match_id}" value={c.tmdb_id} checked={picks[m.match_id] === c.tmdb_id} onchange={() => onpick(m.match_id, c.tmdb_id)} />
							<span class="dot" aria-hidden="true"></span>
							<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
						</label>
					{/each}
				</fieldset>
			{/each}
		</div>
		<SaveBar {matches} {picks} {saving} {saveError} {onsave} />
	{/if}
{/if}

<style>
	.list { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); overflow: hidden; }
	.list.locked { opacity: var(--disabled-opacity); }
	.group { min-width: 0; margin: 0; padding: 0; border: 0; }
	.group + .group { border-top: var(--border-w) solid var(--line); }
	.ghead { float: inline-start; width: 100%; padding: 0; margin: 0; }
	.gline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); padding: var(--s-3) var(--s-4) var(--s-2); }
	.name { min-width: 0; font: var(--t-headline); overflow-wrap: anywhere; }
	.count { flex: none; color: var(--text-muted); font: var(--t-callout); }
	.row { position: relative; clear: both; display: flex; align-items: center; gap: var(--s-3); min-height: var(--tap); padding: var(--s-2) var(--s-4); border-top: var(--border-w) solid var(--line); cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.row:hover { background: var(--surface-2); }
	.row.on { background: var(--accent-soft); }
	.row input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	.row:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.dot { flex: none; width: 20px; height: 20px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.row.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
	.lbl { min-width: 0; font: var(--t-body); overflow-wrap: anywhere; }
	.sub { display: block; color: var(--text-muted); font: var(--t-caption); }
</style>
