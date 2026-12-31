<script lang="ts">
	// Variant B, in the sentence: no rows. Each title is a short text block and
	// its candidates are pill radios that wrap like words, the mark inside each
	// pill. Nothing on the page reads as a form to fill in.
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
	<div class="measure">
		<Head {onback} />
		{#if !matches.length}
			<Empty />
		{:else}
			<div class="blocks" class:locked={saving} aria-busy={saving || undefined}>
				{#each matches as m (m.match_id)}
					<fieldset class="block" disabled={saving}>
						<legend class="ghead">
							<span class="name">{m.source_title}</span>
							<span class="count">{countLine(m)}</span>
						</legend>
						<div class="pills">
							{#each m.candidates as c (c.tmdb_id)}
								<label class="pill" class:on={picks[m.match_id] === c.tmdb_id}>
									<input type="radio" name="hi-match-{uid}-{m.match_id}" value={c.tmdb_id} checked={picks[m.match_id] === c.tmdb_id} onchange={() => onpick(m.match_id, c.tmdb_id)} />
									<span class="dot" aria-hidden="true"></span>
									<span class="lbl">{candidateLabel(m, c)}{#if sharedLabel(m, c)}<span class="sub">{c.title}</span>{/if}</span>
								</label>
							{/each}
						</div>
					</fieldset>
				{/each}
			</div>
			<SaveBar {matches} {picks} {saving} {saveError} {onsave} />
		{/if}
	</div>
{/if}

<style>
	/* One reading column, so the head, the pills and the save bar share their edges. */
	.measure { max-width: 62ch; }
	.blocks.locked { opacity: var(--disabled-opacity); }
	.block { min-width: 0; margin: 0 0 var(--s-6); padding: 0; border: 0; }
	.block:last-child { margin-bottom: 0; }
	.ghead { float: inline-start; width: 100%; padding: 0; margin: 0; }
	.name { display: block; font: var(--t-headline); overflow-wrap: anywhere; }
	.count { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.pills { clear: both; display: flex; flex-wrap: wrap; gap: var(--s-2); padding-top: var(--s-3); }
	.pill { position: relative; display: inline-flex; align-items: center; gap: var(--s-2); min-height: var(--tap); padding: var(--s-2) var(--s-4); border: var(--border-w) solid var(--line-strong); border-radius: var(--r-pill); cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.pill:hover { background: var(--surface-2); }
	.pill.on { border-color: var(--accent); background: var(--accent-soft); }
	.pill input { position: absolute; inset: 0; opacity: 0; cursor: pointer; margin: 0; }
	.pill:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.dot { flex: none; width: 20px; height: 20px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.pill.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
	.lbl { min-width: 0; font: var(--t-callout); overflow-wrap: anywhere; }
	.sub { display: block; color: var(--text-muted); font: var(--t-caption); }
</style>
