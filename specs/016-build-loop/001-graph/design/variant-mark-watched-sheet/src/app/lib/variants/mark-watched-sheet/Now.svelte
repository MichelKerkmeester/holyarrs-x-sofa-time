<script lang="ts">
	// The present form of the mark sheet, drawn from the same props as the
	// five variants so ?v=now shows today's design beside them. Two labelled
	// groups: the what as small tiles in a row, the when as bordered rows
	// that save on press. On desktop the head keeps the present rule and
	// shows the poster and name only on a phone.
	import Icon from '#lib/ui/Icon.svelte';
	import SheetHead from './SheetHead.svelte';
	import Spin from './Spin.svelte';
	import type { MarkSheetProps } from './types.ts';

	let { phone = false, ...p }: MarkSheetProps = $props();

	const current = $derived(p.choices.find((c) => c.id === p.selectedId) ?? p.choices[0]);
</script>

<div class="mw-sheet">
	<SheetHead title={p.title} name={p.name} poster={p.poster} showArt={phone} closable={p.closable} onclose={p.onclose} />

	{#if p.kind === 'show'}
		{#if p.scopeLine}
			<p class="mw-scope">{p.scopeLine}</p>
			<p class="mw-label">{p.whenLabel}</p>
		{:else}
			<p class="mw-label" id="mw-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="mw-choices" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="mw-choice mw-skel"></span>{/each}
				</div>
			{:else}
				<div class="mw-choices" role="radiogroup" aria-labelledby="mw-what">
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="mw-choice"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							<span class="mw-c-title">{c.title}</span>
							<span class="mw-c-sub">{c.sub}</span>
						</button>
					{/each}
				</div>
			{/if}
			<p class="mw-label">{p.whenLabel}</p>
		{/if}
	{:else}
		<p class="mw-label">{p.whenLabel}</p>
	{/if}

	<div class="mw-when">
		<button type="button" class="mw-row" onclick={() => p.onsave('now')} disabled={!!p.busy} aria-busy={p.busy === 'now'} data-testid="when-now">
			{#if p.busy === 'now'}<Spin />{:else}<Icon name="check" size={16} />{/if}
			<span class="mw-row-word">{p.nowWord}</span>
			<span class="mw-row-date">{p.todayWord}</span>
		</button>
		<button type="button" class="mw-row" onclick={() => p.onsave('release')} disabled={!!p.busy || !p.releaseWord} aria-busy={p.busy === 'release'} data-testid="when-release">
			{#if p.busy === 'release'}<Spin />{:else}<Icon name="calendar" size={16} />{/if}
			<span class="mw-row-word">{p.releaseAnswerWord}</span>
			<span class="mw-row-date">{p.releaseWord ?? p.noDateWord}</span>
		</button>
		<button type="button" class="mw-row" onclick={() => p.onpick()} disabled={!!p.busy} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={16} />{/if}
			<span class="mw-row-word">{p.pickWord}</span>
			<Icon name="chevronRight" size={16} />
		</button>
	</div>
	{#if p.savingLine}<p class="mw-saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.mw-sheet { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.mw-label { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.mw-scope { margin: 0; font: var(--t-headline); }
	.mw-choices { display: flex; gap: var(--s-2); }
	.mw-choice {
		flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1);
		min-height: var(--tap); padding: var(--s-2);
		border: var(--border-w) solid var(--line); border-radius: var(--r-btn);
		background: var(--surface-2); color: var(--text); font: inherit; cursor: pointer; text-align: center;
	}
	.mw-choice.on { background: var(--text); border-color: var(--text); color: var(--bg); }
	.mw-choice:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.mw-c-title { font: var(--t-headline); }
	.mw-c-sub { color: var(--text-muted); font: var(--t-footnote); }
	.mw-choice.on .mw-c-sub { color: inherit; opacity: 0.75; }
	.mw-skel { min-height: calc(var(--tap) * 2); }
	.mw-when { display: flex; flex-direction: column; border: var(--border-w) solid var(--line); border-radius: var(--r-btn); overflow: hidden; }
	.mw-row {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: 0 var(--s-4);
		background: var(--surface-1); color: var(--text);
		border: 0; border-top: var(--border-w) solid var(--line);
		font: var(--t-headline); cursor: pointer; text-align: start;
	}
	.mw-row:first-child { border-top: 0; }
	.mw-row:hover:not(:disabled) { background: var(--surface-2); }
	.mw-row:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.mw-row-word { flex: 1; min-width: 0; }
	.mw-row-date { color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.mw-saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
