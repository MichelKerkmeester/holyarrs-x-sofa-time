<script lang="ts">
	// Form C, big tiles. The what becomes three large tiles in a row, the
	// picked one carrying a check and an accent edge; the when becomes a row
	// of three large icon tiles, icon above the word and the date under it,
	// and a press on a when tile saves. Made for a phone held in one hand.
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
			<p class="question" id="c-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="slabs" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="slab skel"></span>{/each}
				</div>
			{:else}
				<div class="slabs" role="radiogroup" aria-labelledby="c-what">
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="slab pick"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							{#if current?.id === c.id}<span class="tick"><Icon name="check" size={12} stroke={2.4} /></span>{/if}
							<span class="slab-title">{c.title}</span>
							<span class="slab-sub">{c.sub}</span>
						</button>
					{/each}
				</div>
			{/if}
		{/if}
		<p class="question">{p.whenLabel}</p>
	{:else}
		<p class="question">{p.whenLabel}</p>
	{/if}

	<div class="slabs when">
		<button type="button" class="slab press" onclick={() => p.onsave('now')} disabled={!!p.busy} aria-busy={p.busy === 'now'} data-testid="when-now">
			<span class="slab-icon">{#if p.busy === 'now'}<Spin />{:else}<Icon name="check" size={20} />{/if}</span>
			<span class="slab-title">{p.nowWord}</span>
			<span class="slab-sub">{p.todayWord}</span>
		</button>
		<button type="button" class="slab press" onclick={() => p.onsave('release')} disabled={!!p.busy || !p.releaseWord} aria-busy={p.busy === 'release'} data-testid="when-release">
			<span class="slab-icon">{#if p.busy === 'release'}<Spin />{:else}<Icon name="calendar" size={20} />{/if}</span>
			<span class="slab-title">{p.releaseAnswerWord}</span>
			<span class="slab-sub">{p.releaseWord ?? p.noDateWord}</span>
		</button>
		<button type="button" class="slab press" onclick={() => p.onpick()} disabled={!!p.busy} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			<span class="slab-icon">{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={20} />{/if}</span>
			<span class="slab-title">{p.pickWord}</span>
			<span class="slab-sub"><Icon name="chevronRight" size={14} /></span>
		</button>
	</div>
	{#if p.savingLine}<p class="saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.pane { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.question { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.scope { margin: 0; font: var(--t-headline); }
	.slabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-2); }
	.slab {
		position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1);
		min-height: calc(var(--tap) + var(--s-4)); padding: var(--s-3) var(--s-2);
		border: var(--border-w) solid var(--line); border-radius: var(--r-card);
		background: var(--surface-2); color: var(--text);
		font: inherit; cursor: pointer; text-align: center;
	}
	.slab:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.slab-title { font: var(--t-headline); overflow-wrap: anywhere; }
	.slab-sub { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; }
	.slab-icon { display: inline-flex; color: var(--text-muted); }
	/* The picked what tile keeps a quiet fill and carries a small check. */
	.pick.on { background: var(--accent-soft); border-color: var(--accent); }
	.pick.on .slab-sub { color: var(--accent-text); }
	.tick {
		position: absolute; inset-block-start: var(--s-2); inset-inline-end: var(--s-2);
		display: grid; place-items: center; width: var(--s-4); height: var(--s-4);
		border-radius: 50%; background: var(--accent-fill); color: var(--text-on-red);
	}
	.pick:hover:not(:disabled):not(.on) { background: var(--surface-3); }
	.when .slab { min-height: calc(var(--tap) + var(--s-8)); background: var(--surface-1); }
	.press:hover:not(:disabled) { background: var(--surface-2); border-color: var(--line-strong); }
	.press:hover:not(:disabled) .slab-icon { color: var(--text); }
	.skel { min-height: calc(var(--tap) + var(--s-8)); }
	.saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
