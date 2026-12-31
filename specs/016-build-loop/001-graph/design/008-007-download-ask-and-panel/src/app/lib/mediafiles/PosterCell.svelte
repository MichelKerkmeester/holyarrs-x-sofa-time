<script lang="ts">
	// One show in the Up next poster grid: poster with a progress line on its bottom edge,
	// the show name, the next episode, the aired count with a bar and the server state.
	// Below 768 px the card keeps only the poster, its line and the short code, plus the
	// state word or the action button when the page asks for them.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { isMissingNext, leftAfterNext, nextKind, progressPercent, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		showWord = false,
		phoneAction = false,
		canDownload = false,
		canAsk = false,
		searching = false,
		asked = false,
		ondownload,
		onask
	}: {
		show: UpNextShow;
		showWord?: boolean;
		phoneAction?: boolean;
		canDownload?: boolean;
		canAsk?: boolean;
		searching?: boolean;
		asked?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		onask?: (show: UpNextShow) => Promise<void> | void;
	} = $props();

	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const kind = $derived(nextKind(show.next.state));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const pct = $derived(progressPercent(show.watched, show.total));
	const count = $derived(t('watch.progress', { watched: show.watched, total: show.total }));
	const word = $derived(
		kind === 'missing' && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state))
	);
	const canDl = $derived(canDownload && isMissingNext(show));
	const canAskNow = $derived(canAsk && isMissingNext(show) && !show.next.keep_up_to_date);
	// The card is one link and one tab stop. Its name carries what the phone card hides.
	const aria = $derived(
		left > 0 ? t('watch.cardAria', { name: show.name, code, n: left }) : t('watch.cardAriaLast', { name: show.name, code })
	);

	async function press(fn: ((show: UpNextShow) => Promise<void> | void) | undefined) {
		if (busy || searching || asked) return;
		busy = true;
		try {
			await fn?.(show);
		} finally {
			busy = false;
		}
	}
</script>

<article class="cell" class:words={showWord} data-testid="up-next-cell">
	<!-- Not the global .card class: that draws a frame with padding around the
	     poster. The Library grid draws the poster edge to edge, words below. -->
	<a class="open" {href} aria-label={aria}>
		<span class="pic">
			<Poster src={show.poster} name={show.name} />
			<span class="edge" aria-hidden="true">
				<ProgressBar value={pct} label={count} size="sm" tone="accent" on="art" />
			</span>
		</span>
		<span class="name">{show.name}</span>
	</a>
	<p class="code">
		<span class="full">{code}{#if left > 0}<span class="left">{' '}{t('watch.left', { n: left })}</span>{/if}</span>
		<span class="short">{left > 0 ? t('watch.cardNext', { code, n: left }) : code}</span>
	</p>
	<div class="meter">
		<span class="count">{count}</span>
		<ProgressBar value={pct} label={count} size="sm" tone="neutral" />
	</div>
	<p class="word">{word}</p>
	{#if canDl || canAskNow}
		<div class="act" class:phone-act={phoneAction}>
			{#if canDl}
				<Button
					size="sm"
					variant="primary"
					icon="download"
					{busy}
					aria-disabled={searching || undefined}
					aria-label={t('watch.action.downloadAria', { name: show.name, code })}
					onclick={() => press(ondownload)}
				>
					{searching ? t('watch.state.searching') : t('watch.action.download')}
				</Button>
			{:else}
				<Button
					size="sm"
					variant="secondary"
					icon={asked ? 'check' : 'plus'}
					{busy}
					aria-disabled={asked || undefined}
					aria-label={t('watch.action.askAria', { name: show.name, code })}
					onclick={() => press(onask)}
				>
					{asked ? t('watch.state.asked') : t('watch.action.ask')}
				</Button>
			{/if}
		</div>
	{/if}
</article>

<style>
	.cell { display: flex; flex-direction: column; gap: 6px; min-width: 0; content-visibility: auto; }
	.open { display: flex; flex-direction: column; gap: 6px; min-width: 0; color: var(--text); text-decoration: none; }
	.open:hover .name { text-decoration: underline; }
	/* The line sits on the poster's bottom edge, clipped to its rounded corners. */
	.pic { position: relative; display: block; border-radius: var(--r-sm); overflow: hidden; }
	.edge { position: absolute; inset-inline: 0; bottom: 0; display: block; }
	.name { font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.code { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.short { display: none; }
	.meter { display: flex; align-items: center; gap: 8px; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.meter :global(.ui-progress) { flex: 1; min-width: 0; }
	.word { color: var(--text-muted); font: var(--t-footnote); }
	.act { display: flex; }
	/* Below 768 px the card shows only the poster, its line and the short code.
	   The Up next page asks for the state word as well; the Watch grid asks for
	   the action button under the card. */
	@media (max-width: 767px) {
		.name, .meter, .full { display: none; }
		.short { display: inline; }
		.word { display: none; }
		.words .word { display: block; }
		.act { display: none; }
		.act.phone-act { display: flex; }
		/* The word alone fits the narrow phone column; with the icon it truncates. */
		.act :global(.icon) { display: none; }
	}
</style>
