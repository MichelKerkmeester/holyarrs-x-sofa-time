<script lang="ts">
	// The shows a person stopped watching, at the end of the Up next list. One quiet line names them and
	// folds open in its place, onto the same rows as the list. The page owns the read, the save and the toasts.
	import { t, tn, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Frame from '#lib/variants/up-next-row/Frame.svelte';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	type Row = DroppedTitle & { watched?: number; total?: number; last?: { season: number; episode: number } };

	let {
		titles,
		count,
		failed = false,
		onback,
		onretry
	}: {
		/** The counts of episodes draw the same bar as the list, and last is the episode watched last. A row leaves out what it does not get. */
		titles: Row[];
		count: number;
		failed?: boolean;
		onback: (title: DroppedTitle) => void;
		onretry?: () => void;
	} = $props();

	const id = $props.id();
	let open = $state(false);
	// The rows are drawn, and their posters read, when the line opens for the first time.
	let drawn = $state(false);
	function fold() {
		open = !open;
		drawn = true;
	}
	const day = (iso: string) => {
		const d = new Date(iso);
		return `${d.getDate()} ${new Intl.DateTimeFormat(appLocale('en-GB'), { month: 'long' }).format(d)}, ${d.getFullYear()}`;
	};
	const nameOf = (title: DroppedTitle) => title.name || t('watch.dropped.unknown');
</script>

<section class="dropped" class:open data-testid="dropped-section">
	<div class="line">
		<span class="pile" aria-hidden="true">{#each titles.slice(0, 3) as title (title.tmdb_id || title.ref)}<span><Poster src={title.poster ?? undefined} name="" /></span>{/each}</span>
		<h2>{t('watch.dropped.title')}<span class="n">{tn('watch.shows', count)}</span></h2>
		<IconButton icon={open ? 'chevronUp' : 'chevronDown'} label={t('watch.section.fold', { name: t('watch.dropped.title') })} variant="tinted" size="sm" tooltip={false} aria-expanded={open} aria-controls={id} onclick={fold} />
	</div>
	<div class="fold" {id} inert={!open}>
		<div>
			{#if drawn && failed}
				<LoadError hasData={false} message={t('watch.dropped.loadError')} {onretry} />
			{:else if drawn}
				{#each titles as title (title.tmdb_id || title.ref)}
					<Frame name={nameOf(title)} href={title.title_id ? to(`/library/${title.title_id}`) : undefined} poster={title.poster} watched={title.watched} total={title.total} testid="dropped-row">
						{#snippet words()}<p>{#if title.last}<span class="at">{t('watch.dropped.at', { code: t('watch.code', { s: title.last.season, e: title.last.episode }) })}</span>{/if}<span>{t('watch.dropped.on', { date: day(title.dropped_at) })}</span></p>{/snippet}
						{#snippet lead()}<Button size="sm" variant="secondary" aria-label={t('watch.dropped.backAria', { name: nameOf(title) })} onclick={() => onback(title)}>{t('watch.dropped.back')}</Button>{/snippet}
					</Frame>
				{/each}
			{/if}
		</div>
	</div>
</section>

<style>
	/* The same card as the list above. */
	.dropped { --row-tall: 9.25rem; container-type: inline-size; padding-block: .25rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	/* The posters stand in the column of the posters below, so the heading lines up with the names. */
	.line { position: relative; display: grid; grid-template-columns: 3.5rem minmax(0, 1fr) auto; align-items: center; gap: 1rem; padding: .75rem 1rem; }
	h2 { margin: 0; color: var(--text); font: var(--t-headline); font-weight: 600; }
	.n { margin-inline-start: .5rem; color: var(--text-muted); font: var(--t-subhead); font-weight: 400; }
	/* The whole line presses the button at its end. */
	.line :global(.ui-ibtn) { position: static; }
	.line :global(.ui-ibtn)::after { content: ''; position: absolute; inset: 0; border-radius: var(--r-card); }
	/* The posters lie over each other like cards, the newest in front. */
	.pile { display: flex; }
	.pile > span { position: relative; width: 1.75rem; border-radius: .25rem; box-shadow: 0 0 0 2px var(--surface-1); overflow: hidden; }
	.pile > span + span { margin-inline-start: -.875rem; }
	.pile > span:nth-child(1) { z-index: 2; }
	.pile > span:nth-child(2) { z-index: 1; }
	/* Where you stopped stands above the date, or before it when the list is wide. */
	p span { display: block; overflow: hidden; text-overflow: ellipsis; }
	.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dur) var(--ease-out); }
	.open .fold { grid-template-rows: 1fr; }
	.fold > div { min-height: 0; overflow: hidden; }
	@container (min-width: 58rem) {
		p span { display: inline; }
		.at::after { content: ' · '; white-space: pre; }
	}
	@container (max-width: 40rem) {
		.line { grid-template-columns: 5rem minmax(0, 1fr) auto; gap: .75rem; }
		.pile > span { width: 2.25rem; }
	}
</style>
