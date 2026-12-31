<!--
	Form D: on a wide screen the dialog spends its width on two columns, the
	answers on the left and the open calendar on the right, instead of
	stretching the phone sheet. On a phone the same parts stack in reading
	order. The grid mirrors the answer, and the words line above it says the
	answer in words.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import SheetHead from './sheet-head.svelte';
	import MonthGrid from './month-grid.svelte';
	import YearMonth from './year-month.svelte';
	import Frame from './frame.svelte';
	import Rewatch from './rewatch.svelte';
	import { SheetState } from './sheet-state.svelte.ts';
	import { words } from './words.ts';
	import { EARLIEST_PLAY_DAY, monthOf, todayDay } from '#lib/mediafiles/month-picker.ts';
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
		else if (c === 'earlier' && state.day) state.shown = monthOf(state.day);
	}

	const rewatchSub = $derived(keptDate ? t('mediafiles.rewatch.keeps', { date: w.tiny(keptDate.slice(0, 10)) }) : t('mediafiles.rewatch.adds'));
</script>

{#snippet head()}
	<SheetHead {poster} {title} {sub} onclose={close} closeLabel={t('ui.sheet.close')} heading={inline ? 'h2' : 'h3'} hidden={!inline} />
{/snippet}

{#snippet rows()}
	<div class="rows" role="radiogroup" aria-label={title}>
		<button type="button" class="row" class:on={state.choice === 'now'} role="radio" aria-checked={state.choice === 'now'} onclick={() => answer('now')}>
			<span class="text">
				<span class="label">{t('mediafiles.date.now')}</span>
				<span class="date">{t('mediafiles.date.nowToday', { date: w.tiny(today) })}</span>
			</span>
			{#if state.choice === 'now'}<Icon name="check" size={18} />{/if}
		</button>
		<button type="button" class="row" class:on={state.choice === 'release'} role="radio" aria-checked={state.choice === 'release'} disabled={!releaseDay} onclick={() => answer('release')}>
			<span class="text">
				<span class="label">{t('mediafiles.date.release')}</span>
				<span class="date">{releaseDay ? w.short(releaseDay) : t('mediafiles.date.unknown')}</span>
			</span>
			{#if state.choice === 'release'}<Icon name="check" size={18} />{/if}
		</button>
		<button type="button" class="row" class:on={state.choice === 'earlier'} role="radio" aria-checked={state.choice === 'earlier'} onclick={() => answer('earlier')}>
			<span class="text">
				<span class="label">{t('mediafiles.date.pick')}</span>
				<span class="date">{state.day ? w.short(state.day) : t('mediafiles.date.unknown')}</span>
			</span>
			{#if state.choice === 'earlier'}<Icon name="check" size={18} />{/if}
		</button>
	</div>
{/snippet}

{#snippet side()}
	<p class="words" class:muted={noDay} aria-live="polite">{answerWords}</p>
	{#if state.picker}
		<YearMonth month={state.shown} min={EARLIEST_PLAY_DAY} max={today} onpick={(m) => { state.shown = m; state.picker = false; }} onclose={() => (state.picker = false)} />
	{:else}
		<div class="panel">
			<MonthGrid month={state.shown} value={filled} min={EARLIEST_PLAY_DAY} max={today} onpick={(d) => state.pick(d)} onheading={() => (state.picker = true)} onmonth={(m) => (state.shown = m)} />
		</div>
	{/if}
{/snippet}

{#snippet body()}
	<div class="cols">
		<div class="chead">{@render head()}</div>
		<div class="crows">{@render rows()}</div>
		<div class="cside">{@render side()}</div>
	</div>
{/snippet}

{#snippet foot()}
	<div class="footrow">
		{#if onrewatch}
			<Rewatch cls="grow" label={t('mediafiles.rewatch.button')} sub={rewatchSub} disabled={working} onclick={() => onrewatch(dateChoiceToIso(state.choice, state.day || today))} />
		{/if}
		<Button variant="primary" size="lg" busy={working} disabled={!state.canSave} onclick={() => state.save(onpick, close, releaseDay, today)}>
			{confirmLabel ?? t('mediafiles.date.save')}
		</Button>
	</div>
{/snippet}

{#if inline}
	{#if section === 'answers'}
		<Frame>{@render rows()}</Frame>
	{:else if section === 'footer'}
		<Frame foot={foot} />
	{:else}
		<Frame foot={foot}>{@render body()}</Frame>
	{/if}
{:else}
	<Sheet bind:open {title} size="md" hideTitle {onclose}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.cols {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.cside {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	/* Wide screens put the answers beside the calendar instead of above it. */
	@media (min-width: 768px) {
		.cols {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			grid-template-areas:
				'head head'
				'rows side';
			align-items: start;
			gap: var(--s-4);
		}
		.chead {
			grid-area: head;
		}
		.crows {
			grid-area: rows;
		}
		.cside {
			grid-area: side;
		}
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		padding: var(--s-2) var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.row:hover:not(:disabled):not(.on) {
		background: var(--surface-2);
	}
	.row.on {
		background: var(--accent-soft);
		border-color: var(--accent-fill);
		color: var(--accent-text);
	}
	.row:disabled {
		opacity: var(--disabled-opacity);
		cursor: not-allowed;
	}
	.row:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.label {
		font: var(--t-headline);
	}
	.date {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.row.on .date {
		color: var(--accent-text);
	}
	.words {
		margin: 0;
		font: var(--t-callout);
		font-weight: 600;
		color: var(--accent-text);
	}
	.words.muted {
		color: var(--text-muted);
		font-weight: 400;
	}
	.panel {
		padding: var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.footrow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
	}
	.footrow :global(.grow) {
		flex: 1;
		min-width: 0;
	}
</style>
