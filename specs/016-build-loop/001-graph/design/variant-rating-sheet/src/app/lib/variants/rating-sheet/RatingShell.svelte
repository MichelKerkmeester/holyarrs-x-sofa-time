<script lang="ts">
	// The shell every rating-sheet variant renders in. It owns the whole behaviour
	// of the present RatingSheet (the read on each open, the season choice, save
	// with its Undo, delete, the errors and the footer) and hands the facts to the
	// variant, which draws the body in its own form. With `inline` the same body
	// stands in a bordered box in the flow instead of a sheet over the page.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { message } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { RATING_NOTE_MAX, ratingAt, type Rating } from '#lib/requests/ratings.ts';
	import { ratings } from '#lib/requests/ratings.svelte.ts';
	import PromptHead from './PromptHead.svelte';
	import type { RatingSheetProps, SheetSnippets, SheetView } from './types.ts';

	let {
		open = $bindable(false),
		kind,
		tmdb,
		season = 0,
		prompt,
		onchanged,
		onclose,
		beforeSave,
		inline = false,
		children,
		loading,
		head
	}: RatingSheetProps & SheetSnippets = $props();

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

	// The facts the variant draws. One object, remade when any fact moves.
	const view = $derived<SheetView>({
		read,
		readError,
		hasChoice,
		cur,
		seasonRows,
		row,
		scoreAt: (s: number) => ratingAt(rows, s)?.score,
		pick,
		score,
		choose: (n: number) => (score = n),
		scores: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
		note,
		setNote: (value: string) => (note = value),
		noteMax: RATING_NOTE_MAX,
		busy,
		error,
		detail,
		canSave: !!score && read && !busy,
		canDelete: read && !!row && !prompt,
		save: () => void save(),
		remove: () => void remove(),
		retry: () => void readRows(),
		close: () => (open = false),
		isPrompt: !!prompt,
		prompt,
		phone
	});

	const title = $derived(prompt ? prompt.question : t('requests.ratingSheet.title'));
	const cancelWord = $derived(prompt ? t('requests.ratings.promptSkip') : t('requests.ratingSheet.cancel'));
</script>

{#snippet body()}
	{#if prompt}
		{#if head}{@render head(view)}{:else}<PromptHead {view} {inline} />{/if}
	{/if}
	{#if readError}
		<p class="form-error" role="alert">{readError}</p>
	{:else if !read}
		{#if loading}{@render loading(view)}{:else}
			<div class="wait" role="status" aria-label={t('ui.pageLoader.loading')}>
				<Skeleton shape="line" width="42%" />
				<Skeleton shape="block" height="var(--tap)" />
				<Skeleton shape="line" width="28%" />
				<Skeleton shape="block" height="var(--s-16)" />
			</div>
		{/if}
	{:else}
		{@render children(view)}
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
		{#if view.canDelete}<Button variant="plain" class="remove" onclick={view.remove} disabled={busy}>{t('requests.ratingSheet.delete')}</Button>{/if}
		<span class="pair">
			{#if readError}
				<Button variant="secondary" onclick={view.close}>{cancelWord}</Button>
				<Button variant="primary" onclick={view.retry}>{t('requests.ratingSheet.retry')}</Button>
			{:else if read}
				<Button variant="secondary" onclick={view.close}>{cancelWord}</Button>
				<Button variant="primary" onclick={view.save} disabled={!view.canSave} {busy}>{t('requests.ratingSheet.save')}</Button>
			{:else}
				<Button variant="secondary" onclick={view.close}>{cancelWord}</Button>
			{/if}
		</span>
	</div>
{/snippet}

{#if inline}
	<section class="inline-sheet" aria-label={title}>
		{#if !prompt}<h2 class="inline-title">{title}</h2>{/if}
		<div class="inline-body">{@render body()}</div>
		<div class="inline-foot">{@render foot()}</div>
	</section>
{:else}
	<Sheet bind:open {title} description={prompt?.finished} size="sm" placement="auto" keepTyped hideTitle={!!prompt} onclose={() => onclose?.()}>
		{@render body()}
		{#snippet footer()}{@render foot()}{/snippet}
	</Sheet>
{/if}

<style>
	.wait { display: grid; gap: var(--s-3); }
	/* A link to another page wears the quiet link form: the normal text colour
		with an underline, never the red of a fault. */
	.still-link { display: inline-flex; align-items: center; min-block-size: var(--tap); margin-block-start: var(--s-1); color: var(--text); font: var(--t-callout); font-weight: var(--weight-medium); text-decoration: underline; text-underline-offset: var(--s-1); }
	.form-error { margin: var(--s-2) 0 0; }
	.err-detail { display: block; margin-top: var(--s-1); color: var(--text-muted); font-weight: var(--weight-medium); }
	.acts :global(.ui-btn) { min-block-size: var(--tap); padding-inline: var(--s-2); }
	.acts :global(.ui-btn.remove) { padding-inline: 0; color: var(--text-muted); font: var(--t-subhead); }
	.acts :global(.ui-btn.remove:hover) { color: var(--accent-text); }
	.acts { inline-size: 100%; display: flex; align-items: center; gap: var(--s-2); flex-wrap: wrap; }
	/* Cancel and Save score stay together as one unit. When the three buttons do
		not fit on one line, the pair moves to its own line whole and Delete keeps
		a line to itself, so Save score never falls alone. */
	.pair { display: flex; align-items: center; gap: var(--s-2); margin-inline-start: auto; }
	/* The inline drawing wears the sheet's own surface, so a part picture reads
		like the sheet it stands for. */
	.inline-sheet { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--shadow-card); }
	.inline-title { margin: 0; padding: var(--s-4) var(--s-4) 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.inline-body { padding: var(--s-3) var(--s-4) var(--s-4); }
	.inline-title + .inline-body { padding-top: var(--s-2); }
	.inline-foot { padding: var(--s-3) var(--s-4); border-top: var(--border-w) solid var(--line); }
</style>
