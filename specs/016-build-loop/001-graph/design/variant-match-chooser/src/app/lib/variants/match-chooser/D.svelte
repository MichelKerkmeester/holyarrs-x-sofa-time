<script lang="ts">
	// Variant D, side by side: the candidates of one title share a single strip
	// divided by hairlines, the label above a small mark, so the answers stand
	// next to each other and compare in one glance. No separate boxes.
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
					<div class="strip" style="grid-template-columns: repeat({m.candidates.length}, minmax(0, 1fr))">
						{#each m.candidates as c (c.tmdb_id)}
							<label class="cell" class:on={picks[m.match_id] === c.tmdb_id}>
								<input type="radio" name="hi-match-{uid}-{m.match_id}" value={c.tmdb_id} checked={picks[m.match_id] === c.tmdb_id} onchange={() => onpick(m.match_id, c.tmdb_id)} />
								<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
								<span class="dot" aria-hidden="true"></span>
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
	.group { min-width: 0; margin: 0 0 var(--s-6); padding: 0; border: 0; }
	.group:last-child { margin-bottom: 0; }
	.ghead { float: inline-start; width: 100%; padding: 0; margin: 0; }
	.name { display: block; font: var(--t-headline); overflow-wrap: anywhere; }
	.count { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.strip { clear: both; display: grid; margin-top: var(--s-3); border: var(--border-w) solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); overflow: hidden; }
	.cell { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-2); min-height: calc(var(--tap) + var(--s-4)); padding: var(--s-3) var(--s-2); text-align: center; cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.cell + .cell { border-inline-start: var(--border-w) solid var(--line); }
	.cell:hover { background: var(--surface-2); }
	.cell.on { background: var(--accent-soft); }
	.cell input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	/* The strip clips an outer ring, so the focus ring draws inset, same colours. */
	.cell:has(input:focus-visible) { box-shadow: inset 0 0 0 2px var(--bg), inset 0 0 0 4px color-mix(in srgb, var(--text) 35%, transparent); }
	.lbl { min-width: 0; font: var(--t-callout); overflow-wrap: anywhere; }
	.sub { display: block; color: var(--text-muted); font: var(--t-caption); }
	.dot { flex: none; width: 20px; height: 20px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.cell.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
</style>
