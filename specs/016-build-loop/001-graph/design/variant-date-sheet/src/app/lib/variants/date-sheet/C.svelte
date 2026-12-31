<!--
	Form C: two shortcut buttons under the head, then a scrolling column of
	month grids under a Pick a date label, and the answer in words directly
	above the Save button, so the calendar confirms what the save will do.
	The chevrons move the window of months and the heading opens the year and
	month choice for far jumps.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import SheetHead from './sheet-head.svelte';
	import MonthGrid from './month-grid.svelte';
	import YearMonth from './year-month.svelte';
	import Frame from './frame.svelte';
	import Rewatch from './rewatch.svelte';
	import { SheetState } from './sheet-state.svelte.ts';
	import { words } from './words.ts';
	import { EARLIEST_PLAY_DAY, monthOf, shiftMonth, todayDay } from '#lib/mediafiles/month-picker.ts';
	import { dateChoiceToIso, type DateChoice } from '#lib/mediafiles/plays.ts';
	import type { DateSheetProps } from './types.ts';

	let {
		open = $bindable(false),
		name,
		line,
		poster,
		releaseDate,
		value,
		keptDate,
		confirmLabel,
		onpick,
		onrewatch,
		onclose,
		inline = false,
		section = 'all',
		busy: forceBusy = false
	}: DateSheetProps = $props();

	const locale = $derived(appLocale());
	const w = $derived(words(locale));
	const title = t('mediafiles.date.title');
	const sub = $derived(line ?? name);
	const today = todayDay();
	const releaseDay = $derived(releaseDate ? releaseDate.slice(0, 10) : '');
	const state = new SheetState(() => ({ open: open || inline, value }));
	const working = $derived(forceBusy || state.busy);
	const close = () => {
		if (inline) onclose?.();
		else open = false;
	};

	// The window of months the scroller holds: six months ending at the shown
	// month, never before the floor.
	const floor = monthOf(EARLIEST_PLAY_DAY);
	const ceiling = monthOf(today);
	const months = $derived.by(() => {
		const out: string[] = [];
		let m = state.shown;
		while (out.length < 6 && m >= floor) {
			out.push(m);
			m = shiftMonth(m, -1);
		}
		return out;
	});

	// The grid mirrors the answer: the filled day follows the choice.
	const filled = $derived(state.choice === 'now' ? today : state.choice === 'release' ? releaseDay : state.day);
	const noDay = $derived(state.choice === 'earlier' && !state.day);
	const answerWords = $derived(
		state.choice === 'now'
			? t('mediafiles.date.nowToday', { date: w.tiny(today) })
			: state.choice === 'release'
				? w.full(releaseDay)
				: state.day
					? w.full(state.day)
					: t('mediafiles.date.unknown')
	);

	function answer(c: DateChoice) {
		state.choose(c, today);
		if (c === 'now') state.shown = monthOf(today);
		else if (c === 'release' && releaseDay) state.shown = monthOf(releaseDay);
	}

	function move(delta: number) {
		const next = shiftMonth(state.shown, delta);
		if (next < floor || next > ceiling) return;
		state.shown = next;
	}

	const rewatchSub = $derived(keptDate ? t('mediafiles.rewatch.keeps', { date: w.tiny(keptDate.slice(0, 10)) }) : t('mediafiles.rewatch.adds'));
</script>

{#snippet head()}
	<SheetHead {poster} {title} {sub} onclose={close} closeLabel={t('ui.sheet.close')} heading={inline ? 'h2' : 'h3'} hidden={!inline} />
{/snippet}

{#snippet shortcuts()}
	<div class="shortcuts" role="radiogroup" aria-label={title}>
		<button type="button" class="cut" class:on={state.choice === 'now'} role="radio" aria-checked={state.choice === 'now'} onclick={() => answer('now')}>
			<span class="clabel">{t('mediafiles.date.now')}</span>
			<span class="cdate">{w.tiny(today)}</span>
		</button>
		<button type="button" class="cut" class:on={state.choice === 'release'} role="radio" aria-checked={state.choice === 'release'} disabled={!releaseDay} onclick={() => answer('release')}>
			<span class="clabel">{t('mediafiles.date.release')}</span>
			<span class="cdate">{releaseDay ? w.tiny(releaseDay) : t('mediafiles.date.unknown')}</span>
		</button>
	</div>
{/snippet}

{#snippet calendar()}
	<p class="picklabel">{t('mediafiles.date.pick')}</p>
	{#if state.picker}
		<YearMonth month={state.shown} min={EARLIEST_PLAY_DAY} max={today} onpick={(m) => { state.shown = m; state.picker = false; }} onclose={() => (state.picker = false)} />
	{:else}
		<div class="panel">
			<div class="phead">
				<button type="button" class="heading" onclick={() => (state.picker = true)} aria-label={t('mediafiles.date.chooseMonth', { month: w.month(state.shown) })}>
					{w.month(state.shown)}
					<Icon name="chevronDown" size={16} />
				</button>
				<span class="nav">
					<IconButton icon="chevronLeft" label={t('mediafiles.date.previousMonth')} variant="plain" size="sm" tooltip={false} onclick={() => move(-1)} disabled={shiftMonth(state.shown, -1) < floor} />
					<IconButton icon="chevronRight" label={t('mediafiles.date.nextMonth')} variant="plain" size="sm" tooltip={false} onclick={() => move(1)} disabled={shiftMonth(state.shown, 1) > ceiling} />
				</span>
			</div>
			<div class="scroller">
				{#each months as m, i (m)}
					<div class="mgrid">
						{#if i > 0}<p class="mlabel">{w.month(m)}</p>{/if}
						<MonthGrid headless month={m} value={filled} min={EARLIEST_PLAY_DAY} max={today} onpick={(d) => state.pick(d)} onheading={() => (state.picker = true)} onmonth={(next) => (state.shown = next)} />
					</div>
				{/each}
			</div>
		</div>
	{/if}
{/snippet}

{#snippet body()}
	<div class="stack">
		{@render head()}
		{@render shortcuts()}
		{@render calendar()}
	</div>
{/snippet}

{#snippet foot()}
	<div class="footcol">
		<p class="words" class:muted={noDay} aria-live="polite">{answerWords}</p>
		<Button variant="primary" size="lg" full busy={working} disabled={!state.canSave} onclick={() => state.save(onpick, close, releaseDay, today)}>
			{confirmLabel ?? t('mediafiles.date.save')}
		</Button>
		{#if onrewatch}
			<Rewatch cls="center" label={t('mediafiles.rewatch.button')} sub={rewatchSub} disabled={working} tone="plain" onclick={() => onrewatch(dateChoiceToIso(state.choice, state.day || today))} />
		{/if}
	</div>
{/snippet}

{#if inline}
	{#if section === 'answers'}
		<Frame>{@render shortcuts()}</Frame>
	{:else if section === 'footer'}
		<Frame foot={foot} />
	{:else}
		<Frame foot={foot}>{@render body()}</Frame>
	{/if}
{:else}
	<Sheet bind:open {title} size="sm" hideTitle {onclose}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.shortcuts {
		display: flex;
		gap: var(--s-2);
	}
	.cut {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		padding: var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		cursor: pointer;
	}
	.cut:hover:not(:disabled):not(.on) {
		background: var(--surface-3);
	}
	.cut.on {
		background: var(--accent-soft);
		box-shadow: inset 0 0 0 2px var(--accent-fill);
		color: var(--accent-text);
	}
	.cut:disabled {
		opacity: var(--disabled-opacity);
		cursor: not-allowed;
	}
	.cut:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.clabel {
		font: var(--t-subhead);
		font-weight: 600;
		text-align: center;
	}
	.cdate {
		font: var(--t-footnote);
		color: var(--text-muted);
		text-align: center;
	}
	.cut.on .cdate {
		color: var(--accent-text);
	}
	.picklabel {
		margin: 0;
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text-muted);
	}
	.panel {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding: var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.phead {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
	}
	.heading {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 700;
		cursor: pointer;
		padding: var(--s-1);
		border-radius: var(--r-sm);
	}
	.nav {
		display: inline-flex;
		gap: var(--s-1);
	}
	:global([dir='rtl']) .nav :global(svg) {
		transform: scaleX(-1);
	}
	.heading:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.scroller {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		overflow-y: auto;
		overscroll-behavior: contain;
		/* A fixed window, not a share of the screen: the sheet stays the same
		   height on a phone and in a dialog, and a picture of it cannot grow. */
		max-block-size: calc(var(--s-16) * 6);
	}
	.mgrid {
		padding-bottom: var(--s-2);
		border-bottom: 1px solid var(--line);
	}
	.mgrid:last-child {
		border-bottom: 0;
		padding-bottom: 0;
	}
	.mlabel {
		margin: 0 0 var(--s-1);
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text-muted);
	}
	.footcol {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
	}
	.words {
		margin: 0;
		font: var(--t-callout);
		font-weight: 600;
		color: var(--accent-text);
		text-align: center;
	}
	.words.muted {
		color: var(--text-muted);
		font-weight: 400;
	}
	.footcol :global(.center) {
		align-self: center;
	}
</style>
