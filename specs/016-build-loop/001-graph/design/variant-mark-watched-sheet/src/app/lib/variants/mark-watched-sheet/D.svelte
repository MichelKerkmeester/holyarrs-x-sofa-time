<script lang="ts">
	// Form D, calendar inside. The what becomes a compact row of chips with
	// their counts; the when stays three rows, but Pick a date opens the
	// month grid inline under the rows, with the picked day filled and a Save
	// date button beside it, instead of a second window. Just now and On
	// release date still save on press.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SheetHead from './SheetHead.svelte';
	import Spin from './Spin.svelte';
	import MonthGrid from './MonthGrid.svelte';
	import type { MarkSheetProps } from './types.ts';

	let p: MarkSheetProps = $props();

	const current = $derived(p.choices.find((c) => c.id === p.selectedId) ?? p.choices[0]);

	// The inline calendar and its picked day. It opens on the pick row and
	// saves through the same picked-day action the other forms use.
	let calOpen = $state(false);
	let day = $state<string | null>(null);
	const dayWord = $derived(day ? date(`${day}T12:00:00Z`) : '');
	function togglePick() {
		calOpen = !calOpen;
		if (calOpen && !day) day = p.todayDay;
	}
</script>

<div class="pane">
	<SheetHead title={p.title} name={p.name} poster={p.poster} closable={p.closable} onclose={p.onclose} />

	{#if p.kind === 'show'}
		{#if p.scopeLine}
			<p class="scope">{p.scopeLine}</p>
		{:else}
			<p class="question" id="d-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="tags" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="tag skel"></span>{/each}
				</div>
			{:else}
				<div class="tags" role="radiogroup" aria-labelledby="d-what">
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="tag"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							<span class="tag-title">{c.title}</span>
							<span class="tag-sub">{c.sub}</span>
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
		<button type="button" class="line" class:open={calOpen} onclick={togglePick} disabled={!!p.busy} aria-expanded={calOpen} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={16} />{/if}
			<span class="line-word">{p.pickWord}</span>
			{#if calOpen && dayWord}<span class="line-date accent">{dayWord}</span>{/if}
			<Icon name={calOpen ? 'chevronDown' : 'chevronRight'} size={16} />
		</button>
	</div>

	{#if calOpen}
		<MonthGrid picked={day} today={p.todayDay} onpick={(d) => (day = d)} />
		<div class="save">
			<Button variant="primary" disabled={!day || !!p.busy} onclick={() => day && p.onpickday?.(day)} data-testid="pick-save">
				{t('mediafiles.dateSheet.saveDate')}
			</Button>
		</div>
	{/if}
	{#if p.savingLine}<p class="saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.pane { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.question { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.scope { margin: 0; font: var(--t-headline); }
	.tags { display: flex; flex-wrap: wrap; gap: var(--s-2); }
	.tag {
		display: flex; flex-direction: column; align-items: center; gap: var(--s-1);
		min-height: var(--tap); padding: var(--s-2) var(--s-4);
		border: var(--border-w) solid var(--line); border-radius: var(--r-pill);
		background: var(--surface-2); color: var(--text);
		font: inherit; cursor: pointer; text-align: center;
	}
	.tag:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.tag.on { background: var(--text); border-color: var(--text); color: var(--bg); }
	.tag-title { font: var(--t-headline); }
	.tag-sub { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.tag.on .tag-sub { color: inherit; opacity: 0.75; }
	.tag:hover:not(:disabled):not(.on) { background: var(--surface-3); }
	.skel { min-width: var(--s-16); min-height: calc(var(--tap) + var(--s-2)); }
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
	.line.open { background: var(--surface-2); }
	.line-word { flex: 1; min-width: 0; }
	.line-date { color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.line-date.accent { color: var(--accent-text); font-weight: 600; }
	.save { display: flex; justify-content: flex-end; }
	.saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
