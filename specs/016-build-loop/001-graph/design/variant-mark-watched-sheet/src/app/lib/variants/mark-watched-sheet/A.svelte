<script lang="ts">
	// Form A, pick bars. Both questions become horizontal bars of picks: the
	// what is one joined bar whose picked segment sits raised, each segment
	// carrying its count under the name; the when is a second bar of action
	// segments with an icon and the date under the word, and a press on a
	// when segment saves. Arrow keys move inside the what bar, as in any
	// radio group, and swap in right-to-left text.
	import Icon from '#lib/ui/Icon.svelte';
	import SheetHead from './SheetHead.svelte';
	import Spin from './Spin.svelte';
	import type { MarkSheetProps } from './types.ts';

	let p: MarkSheetProps = $props();

	const current = $derived(p.choices.find((c) => c.id === p.selectedId) ?? p.choices[0]);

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
			<p class="question" id="a-what">{p.whatLabel}</p>
			{#if p.loading}
				<div class="tray" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="seg skel"></span>{/each}
				</div>
			{:else}
				<div class="tray" role="radiogroup" aria-labelledby="a-what" onkeydown={arrows}>
					{#each p.choices as c (c.id)}
						<button
							type="button"
							class="seg pick"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							tabindex={current?.id === c.id ? 0 : -1}
							onclick={() => p.onselect(c.id)}
							disabled={!!p.busy}
							data-testid="choice-{c.id}"
						>
							<span class="seg-title">{c.title}</span>
							<span class="seg-sub">{c.sub}</span>
						</button>
					{/each}
				</div>
			{/if}
		{/if}
		<p class="question">{p.whenLabel}</p>
	{:else}
		<p class="question">{p.whenLabel}</p>
	{/if}

	<div class="tray when">
		<button type="button" class="seg press" onclick={() => p.onsave('now')} disabled={!!p.busy} aria-busy={p.busy === 'now'} data-testid="when-now">
			<span class="seg-icon">{#if p.busy === 'now'}<Spin />{:else}<Icon name="check" size={18} />{/if}</span>
			<span class="seg-title">{p.nowWord}</span>
			<span class="seg-sub">{p.todayWord}</span>
		</button>
		<button type="button" class="seg press" onclick={() => p.onsave('release')} disabled={!!p.busy || !p.releaseWord} aria-busy={p.busy === 'release'} data-testid="when-release">
			<span class="seg-icon">{#if p.busy === 'release'}<Spin />{:else}<Icon name="calendar" size={18} />{/if}</span>
			<span class="seg-title">{p.releaseAnswerWord}</span>
			<span class="seg-sub">{p.releaseWord ?? p.noDateWord}</span>
		</button>
		<button type="button" class="seg press" onclick={() => p.onpick()} disabled={!!p.busy} aria-busy={p.busy === 'pick'} data-testid="when-pick">
			<span class="seg-icon">{#if p.busy === 'pick'}<Spin />{:else}<Icon name="calendarPlus" size={18} />{/if}</span>
			<span class="seg-title">{p.pickWord}</span>
			<span class="seg-sub"><Icon name="chevronRight" size={14} /></span>
		</button>
	</div>
	{#if p.savingLine}<p class="saving" role="status">{p.savingLine}</p>{/if}
</div>

<style>
	.pane { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.question { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.scope { margin: 0; font: var(--t-headline); }
	.tray {
		display: flex; align-items: stretch; gap: var(--border-w);
		border: var(--border-w) solid var(--line); border-radius: var(--r-btn);
		background: var(--line); overflow: hidden;
	}
	.seg {
		flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1);
		min-height: var(--tap); padding: var(--s-2) var(--s-2);
		border: 0; background: var(--surface-1); color: var(--text);
		font: inherit; cursor: pointer; text-align: center;
	}
	.seg:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.seg-title { font: var(--t-headline); overflow-wrap: anywhere; }
	.seg-sub { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; display: inline-flex; align-items: center; }
	/* The what bar reads as one control: the picked segment sits raised. */
	.pick { background: var(--surface-2); }
	.pick.on { background: var(--surface-1); box-shadow: inset 0 0 0 var(--border-w) var(--line-strong), var(--shadow-card); }
	.pick.on .seg-sub { color: var(--text); }
	.pick:hover:not(:disabled):not(.on) { background: var(--surface-3); }
	/* The when bar reads as actions: each segment fills on hover. */
	.press:hover:not(:disabled) { background: var(--surface-2); }
	.press .seg-icon { display: inline-flex; color: var(--text-muted); }
	.press:hover:not(:disabled) .seg-icon { color: var(--text); }
	.skel { min-height: calc(var(--tap) + var(--s-6)); background: var(--surface-2); }
	.saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
