<script lang="ts">
	// Variant C, large print: the title heads are quiet and small, and the
	// candidate labels are set large with the mark at the far end, so the words
	// that tell two candidates apart read as big shapes. One wide button waits.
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
						<span class="gline">
							<span class="name">{m.source_title}</span>
							<span class="count">{countLine(m)}</span>
						</span>
					</legend>
					{#each m.candidates as c (c.tmdb_id)}
						<label class="row" class:on={picks[m.match_id] === c.tmdb_id}>
							<input type="radio" name="hi-match-{uid}-{m.match_id}" value={c.tmdb_id} checked={picks[m.match_id] === c.tmdb_id} onchange={() => onpick(m.match_id, c.tmdb_id)} />
							<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
							<span class="dot" aria-hidden="true"></span>
						</label>
					{/each}
				</fieldset>
			{/each}
		</div>
		<SaveBar {matches} {picks} {saving} {saveError} {onsave} wide />
	{/if}
{/if}

<style>
	.groups.locked { opacity: var(--disabled-opacity); }
	.group { min-width: 0; margin: 0 0 var(--s-6); padding: 0; border: 0; }
	.group:last-child { margin-bottom: 0; }
	.ghead { float: inline-start; width: 100%; padding: 0; margin: 0; }
	.gline { display: flex; align-items: baseline; gap: var(--s-2); padding: 0 var(--s-3) var(--s-2); }
	.name { min-width: 0; font: var(--t-subhead); overflow-wrap: anywhere; }
	.count { flex: none; color: var(--text-muted); font: var(--t-footnote); }
	.row { position: relative; clear: both; display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); min-height: calc(var(--tap) + var(--s-3)); padding: var(--s-3); border-top: var(--border-w) solid var(--line); cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.row:last-child { border-bottom: var(--border-w) solid var(--line); }
	.row:hover { background: var(--surface-2); }
	.row.on { background: var(--accent-soft); }
	.row input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	.row:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.lbl { min-width: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); overflow-wrap: anywhere; }
	.sub { display: block; color: var(--text-muted); font: var(--t-callout); letter-spacing: normal; }
	.dot { flex: none; width: 20px; height: 20px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.row.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
</style>
