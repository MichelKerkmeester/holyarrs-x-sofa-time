<script lang="ts">
	// Form B, deed rows. The what becomes radio rows, each with a circle, the
	// name and one count line. The when stays rows, but every row carries a
	// second line that spells the whole deed a press will write, so the sheet
	// says what gets marked before it happens and the line follows the picked
	// what choice. A press on a when row saves.
	import Icon from '#lib/ui/Icon.svelte';
	import SheetHead from './SheetHead.svelte';
	import Spin from './Spin.svelte';
	import type { MarkSheetProps } from './types.ts';

	let p: MarkSheetProps = $props();

	const current = $derived(p.choices.find((c) => c.id === p.selectedId) ?? p.choices[0]);
	// The deed every when row names: the picked what choice, or the scope line.
	const deed = $derived(p.scopeLine ?? (current ? `${current.title} · ${current.sub}` : ''));

	function arrows(e: KeyboardEvent) {
		const step = ({ ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 } as Record<string, number>)[e.key];
		if (!step || !p.choices.length) return;
		e.preventDefault();
		const el = e.currentTarget as HTMLElement;
		const dir = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && getComputedStyle(el).direction === 'rtl' ? -step : step;
		const at = p.choices.findIndex((c) => c.id === p.selectedId);
		const next = p.choices[(at + dir + p.choices.length) % p.choices.length];
		p.onselect(next.id);
		requestAnimationFrame(() => el.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
	}
</script>

<div class="pane">
	<SheetHead title={p.title} name={p.name} poster={p.poster} closable={p.closable} onclose={p.onclose} />

	{#if p.kind === 'show'}
		{#if p.scopeLine}
			<p class="scope">{p.scopeLine}</p>
		{:else}
			<p class="question" id="b-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="lines" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="line skel"></span>{/each}
				</div>
			{:else}
				<div class="lines" role="radiogroup" aria-labelledby="b-what" onkeydown={arrows}>
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="line pick"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							tabindex={current?.id === c.id ? 0 : -1}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							<span class="dot" aria-hidden="true"></span>
							<span class="texts">
								<span class="word">{c.title}</span>
								<span class="note">{c.sub}</span>
							</span>
						</button>
					{/each}
				</div>
			{/if}
		{/if}
		<p class="question">{p.whenLabel}</p>
	{:else}
		<p class="question">{p.whenLabel}</p>
	{/if}

	<div class="lines when">
		<button type="button" class="line press" onclick={() => p.onsave('now')} disabled={!!p.busy} aria-busy={p.busy === 'now'} data-testid="when-now">
			<span class="lead">{#if p.busy === 'now'}<Spin />{:else}<Icon name="check" size={16} />{/if}</span>
			<span class="texts">
				<span class="word">{p.nowWord}</span>
				<span class="note">{deed ? `${deed} · ${p.todayWord}` : p.todayWord}</span>
			</span>
		</button>
		<button type="button" class="line press" onclick={() => p.onsave('release')} disabled={!!p.busy || !p.releaseWord} aria-busy={p.busy === 'release'} data-testid="when-release">
			<span class="lead">{#if p.busy === 'release'}<Spin />{:else}<Icon name="calendar" size={16} />{/if}</span>
			<span class="texts">
				<span class="word">{p.releaseAnswerWord}</span>
				<span class="note">{deed ? `${deed} · ${p.releaseWord ?? p.noDateWord}` : (p.releaseWord ?? p.noDateWord)}</span>
			</span>
		</button>
		<button type="button" class="line press" onclick={() => p.onpick()} disabled={!!p.busy} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			<span class="lead">{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={16} />{/if}</span>
			<span class="texts">
				<span class="word">{p.pickWord}</span>
				{#if deed}<span class="note">{deed}</span>{/if}
			</span>
			<Icon name="chevronRight" size={16} />
		</button>
	</div>
	{#if p.savingLine}<p class="saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.pane { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.question { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.scope { margin: 0; font: var(--t-headline); }
	.lines { display: flex; flex-direction: column; border: var(--border-w) solid var(--line); border-radius: var(--r-btn); overflow: hidden; }
	.line {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-2) var(--s-4);
		background: var(--surface-1); color: var(--text);
		border: 0; border-top: var(--border-w) solid var(--line);
		font: inherit; cursor: pointer; text-align: start;
	}
	.line:first-child { border-top: 0; }
	.line:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.texts { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.word { font: var(--t-headline); overflow-wrap: anywhere; }
	.note { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	.lead { flex: none; display: inline-flex; color: var(--text-muted); }
	/* The what rows carry a radio circle; the picked one fills. */
	.dot { flex: none; width: var(--s-4); height: var(--s-4); border: var(--border-w) solid var(--line-strong); border-radius: 50%; }
	.pick.on .dot { border-color: var(--accent-fill); background: radial-gradient(circle, var(--accent-fill) 0 45%, transparent 50%); }
	.pick:hover:not(:disabled) { background: var(--surface-2); }
	.pick.on { background: var(--surface-2); }
	.press:hover:not(:disabled) { background: var(--surface-2); }
	.press:hover:not(:disabled) .lead { color: var(--text); }
	.skel { min-height: calc(var(--tap) + var(--s-4)); background: var(--surface-2); }
	.saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
