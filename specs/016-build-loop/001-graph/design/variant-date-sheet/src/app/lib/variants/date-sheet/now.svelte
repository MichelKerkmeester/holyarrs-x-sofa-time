<!--
	The present date sheet, drawn inline for the part page so the owner can lay
	it beside the five new forms. The script and the parts are the present
	ones; only the wrapper changes, from the modal sheet to the page flow.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import DayGrid from '#lib/mediafiles/DayGrid.svelte';
	import MonthPicker from '#lib/mediafiles/MonthPicker.svelte';
	import Frame from './frame.svelte';
	import { EARLIEST_PLAY_DAY, monthOf, todayDay } from '#lib/mediafiles/month-picker.ts';
	import { dateChoiceToIso, defaultDateChoice, type DateChoice } from '#lib/mediafiles/plays.ts';
	import type { DateSheetProps } from './types.ts';

	let {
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
		section = 'all',
		busy: forceBusy = false
	}: DateSheetProps = $props();

	const locale = $derived(appLocale());
	const title = t('mediafiles.date.title');
	const sub = $derived(line ?? name);

	let choice = $state<DateChoice>('now');
	let day = $state('');
	let shown = $state(monthOf(todayDay()));
	let picker = $state(false);
	let busy = $state(false);

	// Each draw starts from the value the caller hands over.
	$effect(() => {
		const initial = value ? value.slice(0, 10) : '';
		choice = defaultDateChoice(value);
		day = initial;
		shown = monthOf(initial || todayDay());
		picker = false;
		busy = false;
	});

	const short = (d: string) =>
		new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));
	const full = (d: string) =>
		new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${d}T00:00:00Z`));

	const today = todayDay();
	const releaseDay = $derived(releaseDate ? releaseDate.slice(0, 10) : '');
	const canSave = $derived(choice !== 'earlier' || !!day);
	const working = $derived(forceBusy || busy);

	function choose(c: DateChoice) {
		choice = c;
		if (c === 'earlier' && !day) shown = monthOf(today);
	}

	function pick(d: string) {
		day = d;
		choice = 'earlier';
	}

	async function save() {
		if (!canSave || working) return;
		busy = true;
		try {
			const iso = choice === 'release' ? dateChoiceToIso('release', releaseDay) : dateChoiceToIso(choice, day || today);
			await onpick(iso, choice);
			onclose?.();
		} catch {
			// The caller has shown the message.
		} finally {
			busy = false;
		}
	}
</script>

{#snippet head()}
	<div class="head">
		{#if poster}
			<span class="art"><img src={sized(poster, 'poster', 88)} alt="" onerror={(e) => (e.currentTarget.style.display = 'none')} /></span>
		{/if}
		<div class="titles">
			<h2>{title}</h2>
			<p>{sub}</p>
		</div>
		<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => onclose?.()} />
	</div>
{/snippet}

{#snippet rows()}
	<div class="rows" role="radiogroup" aria-label={title}>
		<button type="button" class="row" role="radio" aria-checked={choice === 'now'} onclick={() => choose('now')}>
			<span class="radio" class:on={choice === 'now'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.now')}</span>
			<span class="end">
				<span class="phone">{t('mediafiles.date.nowToday', { date: short(today) })}</span>
				<span class="wide">{full(today)}</span>
			</span>
		</button>
		<button type="button" class="row" role="radio" aria-checked={choice === 'release'} disabled={!releaseDay} onclick={() => choose('release')}>
			<span class="radio" class:on={choice === 'release'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.release')}</span>
			<span class="end">{releaseDay ? full(releaseDay) : t('mediafiles.date.unknown')}</span>
		</button>
		<button type="button" class="row" role="radio" aria-checked={choice === 'earlier'} onclick={() => choose('earlier')}>
			<span class="radio" class:on={choice === 'earlier'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.pick')}</span>
			<span class="end" class:accent={choice === 'earlier'}>{day ? full(day) : ''}</span>
		</button>
	</div>
{/snippet}

{#snippet grid()}
	{#if choice === 'earlier'}
		{#if picker}
			<MonthPicker
				month={shown}
				min={EARLIEST_PLAY_DAY}
				max={today}
				onpick={(m) => {
					shown = m;
					picker = false;
				}}
				onclose={() => (picker = false)}
			/>
		{:else}
			<DayGrid month={shown} value={day} min={EARLIEST_PLAY_DAY} max={today} onpick={pick} onheading={() => (picker = true)} onmonth={(m) => (shown = m)} />
		{/if}
	{/if}
{/snippet}

{#snippet foot()}
	<div class="foot">
		{#if onrewatch}
			<button type="button" class="again" onclick={() => onrewatch(dateChoiceToIso(choice, day || today))}>
				<Icon name="replay" size={20} />
				<span class="again-text">
					<span class="again-label">{t('mediafiles.rewatch.button')}</span>
					<span class="again-sub">{keptDate ? t('mediafiles.rewatch.keeps', { date: short(keptDate.slice(0, 10)) }) : t('mediafiles.rewatch.adds')}</span>
				</span>
			</button>
		{/if}
		<Button variant="primary" size="lg" full busy={working} disabled={!canSave} onclick={save}>{confirmLabel ?? t('mediafiles.date.save')}</Button>
	</div>
{/snippet}

{#if section === 'answers'}
	<Frame>{@render rows()}</Frame>
{:else if section === 'footer'}
	<Frame foot={foot} />
{:else}
	<Frame foot={foot}>
		<div class="stack">
			{@render head()}
			{@render rows()}
			{@render grid()}
		</div>
	</Frame>
{/if}

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.art {
		flex: none;
		width: var(--tap);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	.titles h2 {
		margin: 0;
		padding: 0;
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.titles p {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.rows {
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		padding: var(--s-3);
		border: 0;
		border-bottom: 1px solid var(--line);
		background: none;
		color: var(--text);
		font: var(--t-headline);
		text-align: start;
		cursor: pointer;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row:disabled {
		color: var(--text-faint);
		cursor: default;
	}
	.radio {
		flex: none;
		width: 22px;
		height: 22px;
		border: 2px solid var(--text-muted);
		border-radius: var(--r-pill);
	}
	.radio.on {
		border-color: var(--accent-fill);
		background: radial-gradient(circle, var(--accent-fill) 0 45%, transparent 50%);
	}
	.label {
		flex: 1;
		min-width: 0;
	}
	.end {
		color: var(--text-muted);
		font: var(--t-callout);
		white-space: nowrap;
	}
	.end.accent {
		color: var(--accent-text);
		font-weight: 600;
	}
	.wide {
		display: none;
	}
	@media (min-width: 768px) {
		.phone {
			display: none;
		}
		.wide {
			display: inline;
		}
	}
	.foot {
		display: flex;
		align-items: stretch;
		gap: var(--s-2);
		width: 100%;
		flex-direction: column;
	}
	@media (min-width: 768px) {
		.foot {
			flex-direction: row;
		}
	}
	.again {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		flex: 1;
		padding: var(--s-2) var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.again-text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.again-label {
		font: var(--t-headline);
		font-weight: 600;
	}
	.again-sub {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
