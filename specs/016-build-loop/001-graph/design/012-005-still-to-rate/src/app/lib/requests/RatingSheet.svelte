<script lang="ts">
	// The sheet that saves or clears one own score: a bottom sheet on a phone, a small dialog on desktop.
	// Save waits until the row read answered and a score is picked. Delete shows only when the picked season has a row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { message } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { to } from '#lib/core/paths.ts';
	import { RATING_NOTE_MAX, ratingAt, type Rating, type RatingKind } from './ratings.ts';
	import { ratings } from './ratings.svelte.ts';

	let {
		open = $bindable(false),
		kind,
		tmdb,
		season = 0,
		onchanged
	}: {
		open?: boolean;
		kind: RatingKind;
		tmdb: string;
		/** The season the sheet opens on. Callers pass the season of the row they show. */
		season?: number;
		onchanged?: (rating: Rating | null) => void;
	} = $props();

	let rows = $state<Rating[]>([]);
	let read = $state(false);
	let readError = $state('');
	let cur = $state(0);
	let score = $state<number | undefined>(undefined);
	let note = $state('');
	let error = $state('');
	let detail = $state('');
	let busy = $state(false);
	let phone = $state(false);

	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// The seasons with a saved row, beside the whole show. A show without a season row keeps no choice.
	const seasonRows = $derived(rows.filter((r) => r.season > 0));
	const hasChoice = $derived(kind === 'show' && seasonRows.length > 0);
	const row = $derived(ratingAt(rows, cur));

	// Each open reads the rows again and starts on the season it was given.
	// Until the read answers, the form waits behind placeholder shapes. A failed read asks to try again.
	$effect(() => {
		if (!open) return;
		void readRows();
	});

	async function readRows() {
		read = false;
		readError = '';
		error = '';
		detail = '';
		try {
			const r = await ratings.refresh(kind, tmdb);
			rows = r;
			pick(season);
			read = true;
		} catch {
			readError = t('requests.ratingSheet.loadFailed');
		}
	}

	function pick(s: number) {
		cur = s;
		const r = ratingAt(rows, s);
		score = r?.score;
		note = r?.note ?? '';
		error = '';
		detail = '';
	}

	// Undo puts the earlier row back with its import run, or deletes a row that was new.
	function undoSave(previous: Rating | undefined, wasSeason: number) {
		void (async () => {
			if (previous) await ratings.save(kind, tmdb, wasSeason, previous.score, previous.note, previous.import_run_id);
			else await ratings.remove(kind, tmdb, wasSeason);
			onchanged?.(previous ?? null);
		})();
	}

	async function save() {
		if (!score || !read || busy) return;
		busy = true;
		error = '';
		detail = '';
		const wasSeason = cur;
		try {
			const { previous, saved } = await ratings.save(kind, tmdb, wasSeason, score, note);
			open = false;
			onchanged?.(saved);
			toasts.push(t(phone ? 'requests.ratingSheet.savedPhone' : 'requests.ratingSheet.saved'), 'ok', {
				action: { label: t('requests.ratingSheet.undo'), run: () => undoSave(previous, wasSeason) }
			});
		} catch (e) {
			error = t('requests.ratingSheet.saveFailed');
			detail = message(e);
		} finally {
			busy = false;
		}
	}

	async function remove() {
		if (busy) return;
		busy = true;
		error = '';
		detail = '';
		const wasSeason = cur;
		try {
			const previous = await ratings.remove(kind, tmdb, wasSeason);
			open = false;
			onchanged?.(null);
			toasts.push(t('requests.ratingSheet.deleted'), 'ok', {
				action: {
					label: t('requests.ratingSheet.undo'),
					run: () => previous && void ratings.save(kind, tmdb, wasSeason, previous.score, previous.note, previous.import_run_id).then(({ saved }) => onchanged?.(saved))
				}
			});
		} catch (e) {
			error = t('requests.ratingSheet.deleteFailed');
			detail = message(e);
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open title={t('requests.ratingSheet.title')} size="sm" placement="auto" keepTyped>
	{#if readError}
		<p class="form-error" role="alert">{readError}</p>
	{:else if !read}
		<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
			<Skeleton shape="line" width="42%" />
			<div class="scores" aria-hidden="true">
				{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}<Skeleton shape="line" height="var(--tap)" />{/each}
			</div>
			<Skeleton shape="line" width="28%" />
			<Skeleton shape="block" height="52px" />
		</div>
	{:else}
		{#if hasChoice}
			<div class="for">
				<span class="lbl" id="score-for">{t('requests.ratingSheet.scoreFor')}</span>
				<div class="picks" role="group" aria-labelledby="score-for">
					<button type="button" class="pick" class:on={cur === 0} aria-pressed={cur === 0} onclick={() => pick(0)}>{t('requests.ratingSheet.wholeShow')}</button>
					{#each seasonRows as r (r.season)}
						<button type="button" class="pick" class:on={cur === r.season} aria-pressed={cur === r.season} onclick={() => pick(r.season)}>{t('requests.ratingSheet.season', { n: r.season })}</button>
					{/each}
				</div>
			</div>
		{/if}

		<div class="scoreline">
			<span class="lbl" id="score-label">{t('requests.ratingSheet.pickScore')}</span>
			{#if score}<span class="chosen">{t('requests.ratingSheet.chosen', { n: score, word: t(`requests.ratingSheet.word${score}`) })}</span>{/if}
		</div>
		<div class="scores" role="group" aria-labelledby="score-label">
			{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
				<button type="button" class="pick score" class:on={score === n} aria-pressed={score === n} onclick={() => (score = n)}>{n}</button>
			{/each}
		</div>

		<div class="noteline">
			<label class="lbl" for="rating-note">{t('requests.ratingSheet.note')}</label>
			<span class="private"><Icon name="lock" size={14} />{t('requests.ratingSheet.private')}</span>
		</div>
		<textarea id="rating-note" class="input" rows={2} maxlength={RATING_NOTE_MAX} placeholder={t('requests.ratingSheet.notePlaceholder')} bind:value={note}></textarea>

		<a class="still-link" href={to('/profile/ratings')}>{t('requests.ratings.openStill')}</a>

		{#if error}
			<p class="form-error" role="alert">
				{error}
				{#if detail}<span class="err-detail">{detail}</span>{/if}
			</p>
		{/if}
	{/if}

	{#snippet footer()}
		<div class="acts">
			{#if read && row}<Button variant="destructive" onclick={remove} disabled={busy}>{t('requests.ratingSheet.delete')}</Button>{/if}
			<span class="gap"></span>
			{#if readError}
				<Button variant="secondary" onclick={() => (open = false)}>{t('requests.ratingSheet.cancel')}</Button>
				<Button variant="primary" onclick={readRows}>{t('requests.ratingSheet.retry')}</Button>
			{:else if read}
				<Button variant="secondary" onclick={() => (open = false)}>{t('requests.ratingSheet.cancel')}</Button>
				<Button variant="primary" onclick={save} disabled={!score || busy} {busy}>{t('requests.ratingSheet.save')}</Button>
			{:else}
				<Button variant="secondary" onclick={() => (open = false)}>{t('requests.ratingSheet.cancel')}</Button>
			{/if}
		</div>
	{/snippet}
</Sheet>

<style>
	.lbl { color: var(--text); font: 600 15px/1.3 var(--font-ui); }
	.for { display: grid; gap: var(--s-2); margin-bottom: var(--s-4); }
	.picks { display: flex; flex-wrap: wrap; gap: var(--s-2); }
	.pick {
		min-height: var(--tap);
		padding: 0 var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: 500 14px/1 var(--font-ui);
		cursor: pointer;
	}
	.pick.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-text); font-weight: 700; }
	.scoreline { display: flex; align-items: baseline; justify-content: space-between; gap: var(--s-3); margin-bottom: var(--s-2); }
	.chosen { color: var(--accent-text); font: 700 15px/1.3 var(--font-ui); }
	.scores { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: var(--s-2); margin-bottom: var(--s-4); }
	.score { padding: 0; font: 600 16px/1 var(--font-ui); font-variant-numeric: tabular-nums; }
	.noteline { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); margin-bottom: var(--s-2); }
	.private { display: inline-flex; align-items: center; gap: 5px; color: var(--text-muted); font: 500 13px/1 var(--font-ui); }
	/* The note field grows with a long note up to a cap, then scrolls inside. */
	textarea.input { line-height: 1.45; field-sizing: content; max-height: 12rem; }
	.wait { display: grid; gap: var(--s-3); }
	.wait .scores { margin-bottom: 0; }
	.still-link { display: inline-block; margin-top: var(--s-3); color: var(--accent-text); font: 500 14px/1.3 var(--font-ui); }
	.form-error { margin: var(--s-2) 0 0; }
	.err-detail { display: block; margin-top: var(--s-1); color: var(--text-muted); font-weight: 500; }
	.acts { display: flex; align-items: center; gap: var(--s-2); flex-wrap: wrap; }
	.gap { flex: 1; }
	@media (max-width: 767px) {
		.scores { grid-template-columns: repeat(5, minmax(0, 1fr)); }
	}
</style>
