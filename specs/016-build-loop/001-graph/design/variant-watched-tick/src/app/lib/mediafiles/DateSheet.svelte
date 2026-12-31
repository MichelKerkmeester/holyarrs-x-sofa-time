<!--
	The date sheet of picture k-date. Three choices, Just now, On release date
	and Pick a date with the month grid under it, then Watched again when the
	caller offers it, and Save date. A bottom sheet on a phone, a dialog on a
	wide screen.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import DayGrid from './DayGrid.svelte';
	import MonthPicker from './MonthPicker.svelte';
	import { EARLIEST_PLAY_DAY, monthOf, todayDay } from './month-picker.ts';
	import { dateChoiceToIso, defaultDateChoice, type DateChoice } from './plays.ts';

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
		onclose
	}: {
		open?: boolean;
		name: string;
		line?: string;
		poster?: string | null;
		releaseDate?: string | null;
		value?: string | null;
		keptDate?: string;
		confirmLabel?: string;
		onpick: (iso: string, choice: DateChoice) => void | Promise<void>;
		onrewatch?: (iso: string) => void;
		onclose?: () => void;
	} = $props();

	const locale = $derived(appLocale());
	const title = t('mediafiles.date.title');
	const sub = $derived(line ?? name);

	let choice = $state<DateChoice>('now');
	let day = $state('');
	let shown = $state(monthOf(todayDay()));
	let picker = $state(false);
	let busy = $state(false);

	// Each open starts from the value the caller hands over. The effect reads
	// only open and value, never the state it writes, so a pick stays put.
	$effect(() => {
		if (!open) return;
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

	function choose(c: DateChoice) {
		choice = c;
		if (c === 'earlier' && !day) shown = monthOf(today);
	}

	function pick(d: string) {
		day = d;
		choice = 'earlier';
	}

	// The sheet closes only after the save answered. A failure keeps it open
	// with the choice, and the caller shows the failure toast.
	async function save() {
		if (!canSave || busy) return;
		busy = true;
		try {
			const iso = choice === 'release' ? dateChoiceToIso('release', releaseDay) : dateChoiceToIso(choice, day || today);
			await onpick(iso, choice);
			open = false;
		} catch {
			// The caller has shown the message.
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open {title} size="sm" hideTitle {onclose}>
	<div class="head">
		{#if poster}
			<span class="art"><img src={sized(poster, 'poster', 88)} alt="" onerror={(e) => (e.currentTarget.style.display = 'none')} /></span>
		{/if}
		<div class="titles">
			<h3 aria-hidden="true">{title}</h3>
			<p>{sub}</p>
		</div>
		<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} />
	</div>

	<div class="rows" role="radiogroup" aria-label={title}>
		<button type="button" class="row" role="radio" aria-checked={choice === 'now'} data-choice="now" onclick={() => choose('now')}>
			<span class="radio" class:on={choice === 'now'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.now')}</span>
			<span class="end">
				<span class="phone">{t('mediafiles.date.nowToday', { date: short(today) })}</span>
				<span class="wide">{full(today)}</span>
			</span>
		</button>
		<button type="button" class="row" role="radio" aria-checked={choice === 'release'} data-choice="release" disabled={!releaseDay} onclick={() => choose('release')}>
			<span class="radio" class:on={choice === 'release'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.release')}</span>
			<span class="end">{releaseDay ? full(releaseDay) : t('mediafiles.date.unknown')}</span>
		</button>
		<button type="button" class="row" role="radio" aria-checked={choice === 'earlier'} data-choice="earlier" onclick={() => choose('earlier')}>
			<span class="radio" class:on={choice === 'earlier'} aria-hidden="true"></span>
			<span class="label">{t('mediafiles.date.pick')}</span>
			<span class="end" class:accent={choice === 'earlier'}>{day ? full(day) : ''}</span>
		</button>
	</div>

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

	{#snippet footer()}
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
			<Button variant="primary" size="lg" full busy={busy} disabled={!canSave} onclick={save}>{confirmLabel ?? t('mediafiles.date.save')}</Button>
		</div>
	{/snippet}
</Sheet>

<style>
	.head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 4px 0 14px;
	}
	.art {
		flex: none;
		width: 44px;
		aspect-ratio: 2 / 3;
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
	/* The title keeps the real sheet title style on every page, also under
	   the settings content rules that recolour a bare h3 in a sheet. */
	.head .titles h3 {
		margin: 0;
		padding: 0;
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.titles p {
		margin: 2px 0 0;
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
		gap: 12px;
		width: 100%;
		padding: 14px;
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
		gap: 8px;
		width: 100%;
	}
	.again {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: 1;
		padding: 10px 14px;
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
		gap: 2px;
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
	@media (max-width: 767px) {
		.foot {
			flex-direction: column;
		}
	}
</style>
