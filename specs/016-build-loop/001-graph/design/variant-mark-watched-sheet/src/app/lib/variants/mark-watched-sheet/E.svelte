<script lang="ts">
	// Form E, episode dots. The what becomes three scope cards, each with a
	// small dot grid of the episodes it covers: filled accent for the ones a
	// press would mark, quiet fill for the ones already watched, a faint
	// ring for the ones not out yet. The name and the count word stay under
	// the dots, so the grid shows how much and the word says how many. The
	// when stays three rows with the date at the row end; a press saves.
	import Icon from '#lib/ui/Icon.svelte';
	import SheetHead from './SheetHead.svelte';
	import Spin from './Spin.svelte';
	import type { MarkSheetProps } from './types.ts';

	let p: MarkSheetProps = $props();

	const current = $derived(p.choices.find((c) => c.id === p.selectedId) ?? p.choices[0]);
</script>

<div class="pane">
	<SheetHead title={p.title} name={p.name} poster={p.poster} closable={p.closable} onclose={p.onclose} />

	{#if p.kind === 'show'}
		{#if p.scopeLine}
			<p class="scope">{p.scopeLine}</p>
		{:else}
			<p class="question" id="e-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="boards" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="board skel"></span>{/each}
				</div>
			{:else}
				<div class="boards" role="radiogroup" aria-labelledby="e-what">
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="board"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							<span class="board-title">{c.title}</span>
							{#if c.dots?.length}
								<span class="dots" aria-hidden="true">
									{#each c.dots as d, i (i)}
										<span class="dot" class:mark={!d.watched && d.aired} class:seen={d.watched} class:wait={!d.aired}></span>
									{/each}
								</span>
							{/if}
							<span class="board-sub">{c.sub}</span>
						</button>
					{/each}
				</div>
			{/if}
		{/if}
		<p class="question">{p.whenLabel}</p>
	{:else}
		<p class="question">{p.whenLabel}</p>
	{/if}

	<div class="lines">
		<button type="button" class="line" onclick={() => p.onsave('now')} disabled={!!p.busy} aria-busy={p.busy === 'now'} data-testid="when-now">
			{#if p.busy === 'now'}<Spin />{:else}<Icon name="check" size={16} />{/if}
			<span class="line-word">{p.nowWord}</span>
			<span class="line-date">{p.todayWord}</span>
		</button>
		<button type="button" class="line" onclick={() => p.onsave('release')} disabled={!!p.busy || !p.releaseWord} aria-busy={p.busy === 'release'} data-testid="when-release">
			{#if p.busy === 'release'}<Spin />{:else}<Icon name="calendar" size={16} />{/if}
			<span class="line-word">{p.releaseAnswerWord}</span>
			<span class="line-date">{p.releaseWord ?? p.noDateWord}</span>
		</button>
		<button type="button" class="line" onclick={() => p.onpick()} disabled={!!p.busy} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={16} />{/if}
			<span class="line-word">{p.pickWord}</span>
			<Icon name="chevronRight" size={16} />
		</button>
	</div>
	{#if p.savingLine}<p class="saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.pane { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.question { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.scope { margin: 0; font: var(--t-headline); }
	.boards { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-2); align-items: stretch; }
	.board {
		display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-2);
		min-height: calc(var(--tap) + var(--s-6)); padding: var(--s-3) var(--s-2);
		border: var(--border-w) solid var(--line); border-radius: var(--r-card);
		background: var(--surface-1); color: var(--text);
		font: inherit; cursor: pointer; text-align: center;
	}
	.board:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.board.on { border-color: var(--accent); background: var(--accent-soft); }
	.board:hover:not(:disabled):not(.on) { background: var(--surface-2); }
	.board-title { font: var(--t-headline); overflow-wrap: anywhere; }
	.board-sub { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.board.on .board-sub { color: var(--accent-text); }
	/* The grid fills the card, so a long show draws few rows of dots. */
	.dots { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--s-1); width: 100%; }
	.dot { width: var(--s-2); height: var(--s-2); border-radius: 50%; border: var(--border-w) solid var(--line); background: transparent; }
	.dot.seen { background: var(--line-strong); border-color: var(--line-strong); }
	.dot.mark { background: var(--accent-fill); border-color: var(--accent-fill); }
	.board.on .dot.mark { background: var(--accent-text); border-color: var(--accent-text); }
	/* Not out yet stays an empty ring, visible in both themes. */
	.dot.wait { border-color: var(--line-strong); background: transparent; }
	.skel { min-height: calc(var(--tap) + var(--s-10)); background: var(--surface-2); }
	.lines { display: flex; flex-direction: column; border: var(--border-w) solid var(--line); border-radius: var(--r-btn); overflow: hidden; }
	.line {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: 0 var(--s-4);
		background: var(--surface-1); color: var(--text);
		border: 0; border-top: var(--border-w) solid var(--line);
		font: var(--t-headline); cursor: pointer; text-align: start;
	}
	.line:first-child { border-top: 0; }
	.line:hover:not(:disabled) { background: var(--surface-2); }
	.line:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.line-word { flex: 1; min-width: 0; }
	.line-date { color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
