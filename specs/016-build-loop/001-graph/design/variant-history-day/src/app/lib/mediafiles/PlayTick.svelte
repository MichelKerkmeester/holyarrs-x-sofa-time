<!--
	One watched tick on a still or a row. It reads the shared plays state of the
	title, shows nothing until that state has loaded, and writes through the
	store so every tick of the same episode stays in step. The round button over
	the still is the glass IconButton with the on-art tokens, so the check stays
	readable over any picture.

	A tick of an episode with earlier unwatched aired episodes asks first: the
	mark sheet in episode mode, or the inline question under the row when the
	caller sets inlineQuestion. Closing the question writes nothing. Untick and
	readonly keep their phase 6 behavior.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import MarkPlayedSheet from './MarkPlayedSheet.svelte';
	import { episodeStateOf, loadPlays, markEpisode, tickEpisode, undoCreated, untickEpisode } from './plays.svelte.ts';
	import { earlierUnwatched, episodeList, loadSeasonEpisodes, type EpisodeState, type PlayEpisode, type PlayTarget } from './plays.ts';

	let {
		kind,
		target,
		season,
		episode,
		name = '',
		pending = false,
		episodes,
		ontick,
		pressed,
		readonly = false,
		inlineQuestion = false,
		inrow = false,
		poster
	}: {
		kind: 'show' | 'movie';
		target: PlayTarget;
		season: number;
		episode: number;
		name?: string;
		pending?: boolean;
		episodes?: PlayEpisode[];
		ontick?: (on: boolean, episodes?: PlayEpisode[]) => void;
		pressed?: boolean;
		readonly?: boolean;
		inlineQuestion?: boolean;
		inrow?: boolean;
		poster?: string | null;
	} = $props();

	let busy = $state(false);
	let sheetOpen = $state(false);
	// The inline question and the episodes it names.
	let asking = $state(false);
	let asked = $state<PlayEpisode[]>([]);
	// The season list read on the press when the caller passed none.
	let read = $state<PlayEpisode[] | null>(null);

	// Null until the title answer lands, so a card never flashes a state.
	let state = $derived<EpisodeState | null>(episodeStateOf(target, season, episode));
	// A parent that answers the press itself draws the tick at once.
	let controlled = $derived(ontick !== undefined || pressed !== undefined);
	let shown = $derived(controlled ? true : state !== null);
	let on = $derived(pressed ?? state?.watched ?? false);
	// The name stays the same pressed or not; aria-pressed carries the state.
	let label = $derived(kind === 'movie' ? t('mediafiles.plays.titleName', { name }) : t('mediafiles.plays.episodeName', { season, episode }));
	let wait = $derived(busy || pending);
	// The list the question and the sheet work from.
	let list = $derived(episodes ?? read ?? []);
	let earlier = $derived(kind === 'show' ? earlierUnwatched(list, season, episode, (e) => !!episodeStateOf(target, e.season, e.episode)?.watched) : []);
	let question = $derived(
		asked.length === 1
			? t('mediafiles.mark.earlierTitleOne', { n: asked[0].episode })
			: t('mediafiles.mark.earlierTitle', { list: episodeList(asked.map((e) => e.episode)) })
	);
	let markList = $derived(t('mediafiles.mark.markList', { list: episodeList([...asked.map((e) => e.episode), episode]) }));

	async function press() {
		if (wait || readonly) return;
		if (on) {
			// Untick keeps the phase 6 behavior and asks nothing.
			if (ontick) {
				ontick(false);
				return;
			}
			busy = true;
			try {
				await untickEpisode(target, season, episode);
			} finally {
				busy = false;
			}
			return;
		}
		// A tick of a later episode asks about the earlier unwatched ones first.
		if (kind === 'show' && !episodes && !read) {
			if (ontick) await loadPlays(target);
			read = await loadSeasonEpisodes(target, season);
		}
		if (earlier.length) {
			asked = earlier;
			if (inlineQuestion && !ontick) asking = true;
			else sheetOpen = true;
			return;
		}
		if (ontick) {
			ontick(true, [{ season, episode }]);
			return;
		}
		busy = true;
		try {
			await tickEpisode(target, season, episode);
		} finally {
			busy = false;
		}
	}

	// The two answers of the inline form do what the sheet answers do.
	async function answerInline(all: boolean) {
		if (busy) return;
		const chosen = all ? [...asked, { season, episode }] : [{ season, episode }];
		asking = false;
		if (ontick) {
			ontick(true, chosen);
			return;
		}
		busy = true;
		try {
			const ids = await markEpisode(target, chosen);
			undoCreated(ids, t('mediafiles.plays.markedEpisode', { season, episode }), target);
		} finally {
			busy = false;
		}
	}

	function inlineKeys(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			asking = false;
		}
	}
</script>

{#if shown}
	<span class="tick" class:on={on || asking} class:inrow>
		{#if readonly}
			<span class="ro" role="img" aria-label={label} data-testid="play-tick" data-kind={kind} data-season={season} data-episode={episode}>
				<Icon name="check" size={22} />
			</span>
		{:else}
			<IconButton
				icon="check"
				{label}
				variant="glass"
				size={inrow ? 'sm' : 'lg'}
				tooltip={false}
				aria-pressed={on}
				aria-busy={wait || undefined}
				aria-disabled={wait || undefined}
				onclick={press}
				data-testid="play-tick"
				data-kind={kind}
				data-season={season}
				data-episode={episode}
			/>
		{/if}
	</span>
	{#if asking}
		<div class="ask" role="group" aria-label={question} onkeydown={inlineKeys}>
			<p>{question}</p>
			<div class="ask-buttons">
				<Button variant="secondary" size="sm" onclick={() => answerInline(false)}>{t('mediafiles.mark.onlyThis')}</Button>
				<Button variant="primary" size="sm" busy={busy} onclick={() => answerInline(true)}>{markList}</Button>
			</div>
		</div>
	{/if}
	<MarkPlayedSheet
		bind:open={sheetOpen}
		mode="episode"
		{target}
		{season}
		{episode}
		episodes={list}
		{name}
		{poster}
		report={ontick
			? (chosen) => {
					sheetOpen = false;
					ontick(true, chosen);
				}
			: undefined}
	/>
{/if}

<style>
	.tick {
		position: absolute;
		inset-block-start: 6px;
		inset-inline-end: 6px;
		display: grid;
		place-items: center;
	}
	/* In a row the tick stands in the flow and reads on the surface, not over
	   a still: a quiet ring in the line colour, green when pressed. */
	.tick.inrow {
		position: static;
	}
	.tick.inrow:not(.on) :global(.ui-ibtn.glass) {
		background: none;
		color: var(--text-muted);
		box-shadow: inset 0 0 0 2px var(--line-strong);
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
	}
	.tick.inrow:not(.on) :global(.ui-ibtn.glass:hover) {
		background: var(--surface-2);
	}
	/* Unpressed is a quiet ring with a check, as the concept shows. The drop
	   shadow keeps the ring readable over a bright still. Pressed fills green
	   with a white check. */
	.tick :global(.ui-ibtn.glass) {
		background: var(--on-art-scrim-none);
		color: var(--on-art-soft);
		box-shadow:
			inset 0 0 0 2px var(--on-art-soft),
			0 1px 4px var(--on-art-scrim-mid);
	}
	.tick :global(.ui-ibtn.glass:hover) {
		background: var(--on-art-fill);
	}
	/* Pressed wins over the hover fill, so the tick stays green under the cursor. */
	.tick.on :global(.ui-ibtn),
	.tick.on :global(.ui-ibtn.glass:hover) {
		background: var(--ok);
		color: var(--on-art);
		box-shadow: inset 0 0 0 1px var(--ok);
	}
	.tick :global(.ui-ibtn:focus-visible) {
		box-shadow: var(--focus-ring);
	}
	.tick :global(.ui-ibtn[aria-disabled='true']) {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	/* Readonly draws the same ring without a press action. */
	.ro {
		display: grid;
		place-items: center;
		inline-size: var(--tap);
		block-size: var(--tap);
		border-radius: var(--r-pill);
		background: var(--on-art-scrim-none);
		box-shadow:
			inset 0 0 0 2px var(--on-art-soft),
			0 1px 4px var(--on-art-scrim-mid);
		color: var(--on-art-soft);
		-webkit-backdrop-filter: blur(14px) saturate(160%);
		backdrop-filter: blur(14px) saturate(160%);
	}
	.tick.on .ro {
		background: var(--ok);
		color: var(--on-art);
		box-shadow: inset 0 0 0 1px var(--ok);
	}
	/* The inline question stands under the ticked row, as picture t-ask shows. */
	.ask {
		position: absolute;
		inset-block-start: calc(100% + 6px);
		inset-inline-end: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-inline-size: 240px;
		padding: 12px;
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: 0 8px 24px var(--on-art-scrim-mid);
	}
	.ask p {
		margin: 0;
		font: var(--t-callout);
		font-weight: 600;
	}
	.ask-buttons {
		display: flex;
		gap: 8px;
		justify-content: flex-end;
		flex-wrap: wrap;
	}
</style>
