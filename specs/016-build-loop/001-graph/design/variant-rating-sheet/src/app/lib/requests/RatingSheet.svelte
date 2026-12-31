<script lang="ts">
	// The sheet that saves or clears one own score: a bottom sheet on a phone, a small dialog on desktop.
	// Save waits until the row read answered and a score is picked. Delete shows only when the picked season has a row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { message } from '#lib/core/api.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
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
		prompt,
		onchanged,
		onclose,
		beforeSave,
		// The variant mockup page draws the sheet inline in the flow instead of over the page.
		inline = false
	}: {
		open?: boolean;
		kind: RatingKind;
		tmdb: string;
		/** The season the sheet opens on. Callers pass the season of the row they show. */
		season?: number;
		/** The question form: the finished line, the question and the poster of the title asked. */
		prompt?: { finished: string; question: string; poster: string };
		onchanged?: (rating: Rating | null) => void;
		/** Called when the sheet has closed, whatever closed it. */
		onclose?: () => void;
		/** Asked before a save; a false answer saves nothing and closes. */
		beforeSave?: () => Promise<boolean>;
		inline?: boolean;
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
			// The one who opened the question may veto the save; a false answer saves nothing and closes.
			if (beforeSave && !(await beforeSave())) {
				open = false;
				return;
			}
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

{#snippet body()}
	{#if prompt}
		<div class="prompt-head">
			<span class="prompt-poster"><Poster src={prompt.poster} name={prompt.question} /></span>
			<div class="prompt-lines" aria-hidden="true">
				<span class="prompt-done"><Icon name="check" size={16} />{prompt.finished}</span>
				<h2 class="prompt-question">{prompt.question}</h2>
			</div>
			{#if !inline}
				<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} data-testid="prompt-close" />
			{/if}
		</div>
	{/if}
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

		{#if !prompt}<a class="still-link" href={to('/profile/ratings')}>{t('requests.ratings.openStill')}</a>{/if}

		{#if error}
			<p class="form-error" role="alert">
				{error}
				{#if detail}<span class="err-detail">{detail}</span>{/if}
			</p>
		{/if}
	{/if}
{/snippet}

{#snippet foot()}
	<div class="acts">
		{#if read && row && !prompt}<Button variant="destructive" onclick={remove} disabled={busy}>{t('requests.ratingSheet.delete')}</Button>{/if}
		<span class="gap"></span>
		{#if readError}
			<Button variant="secondary" onclick={() => (open = false)}>{prompt ? t('requests.ratings.promptSkip') : t('requests.ratingSheet.cancel')}</Button>
			<Button variant="primary" onclick={readRows}>{t('requests.ratingSheet.retry')}</Button>
		{:else if read}
			<Button variant="secondary" onclick={() => (open = false)}>{prompt ? t('requests.ratings.promptSkip') : t('requests.ratingSheet.cancel')}</Button>
			<Button variant="primary" onclick={save} disabled={!score || busy} {busy}>{t('requests.ratingSheet.save')}</Button>
		{:else}
			<Button variant="secondary" onclick={() => (open = false)}>{prompt ? t('requests.ratings.promptSkip') : t('requests.ratingSheet.cancel')}</Button>
		{/if}
	</div>
{/snippet}

{#if inline}
	<section class="inline-sheet" aria-label={prompt ? prompt.question : t('requests.ratingSheet.title')}>
		{#if !prompt}
			<h2 class="inline-title">{t('requests.ratingSheet.title')}</h2>
		{/if}
		<div class="inline-body">{@render body()}</div>
		<div class="inline-foot">{@render foot()}</div>
	</section>
{:else}
	<Sheet
		bind:open
		title={prompt ? prompt.question : t('requests.ratingSheet.title')}
		description={prompt?.finished}
		size="sm"
		placement="auto"
		keepTyped
		hideTitle={!!prompt}
		onclose={() => onclose?.()}
	>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.lbl { color: var(--text); font: 600 15px/1.3 var(--font-ui); }
	/* The question form draws its own header: the poster, the finished line and the question, with the close button first in the tab order. */
	.prompt-head { display: flex; align-items: flex-start; gap: var(--s-3); margin-bottom: var(--s-4); }
	.prompt-poster { flex: none; width: var(--s-12); }
	.prompt-lines { display: grid; gap: var(--s-1); flex: 1; min-width: 0; }
	.prompt-done { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-text); font: var(--t-callout); }
	.prompt-question { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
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
	/* The inline drawing wears the sheet's own surface, so a part picture reads as the sheet itself. */
	.inline-sheet { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--shadow-card); }
	.inline-title { margin: 0; padding: var(--s-4) var(--s-4) 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.inline-body { padding: var(--s-3) var(--s-4) var(--s-4); }
	.inline-title + .inline-body { padding-top: var(--s-2); }
	.inline-foot { padding: var(--s-3) var(--s-4); border-top: var(--border-w) solid var(--line); }
</style>
