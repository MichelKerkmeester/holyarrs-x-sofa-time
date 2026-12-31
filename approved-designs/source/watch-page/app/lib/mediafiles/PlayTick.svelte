<script lang="ts">
	// The shared tick of feature 1, drawn small for the mockup. With ontick it
	// writes nothing itself: it reads the title state and the season, asks about
	// earlier unwatched episodes when there are any, and hands the chosen
	// episodes to ontick. The caller saves, shows the message and offers Undo.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { hasLabels } from '#lib/ui/ControlGroup.svelte';
	import MarkPlayedSheet from './MarkPlayedSheet.svelte';
	import { earlierUnwatched, loadSeasonEpisodes, loadTitlePlays, type PlayEpisode, type PlayTarget, type SeasonEpisode } from './plays.ts';

	let {
		kind,
		target,
		season,
		episode,
		displaySeason,
		displayEpisode,
		name = '',
		pressed = false,
		pending = false,
		episodes,
		ontick
	}: {
		kind: 'movie' | 'show';
		target: PlayTarget;
		season: number;
		episode: number;
		displaySeason?: number;
		displayEpisode?: number;
		name?: string;
		pressed?: boolean;
		pending?: boolean;
		episodes?: SeasonEpisode[];
		ontick?: (episodes: PlayEpisode[]) => void | boolean | Promise<boolean | void>;
	} = $props();

	// A round button is a circle already, so it holds a plain check until the episode is marked.
	const labels = hasLabels();
	const marked = $derived(pressed || pending);
	let busy = $state(false);
	let asking = $state<PlayEpisode[] | null>(null);

	const label = $derived(
		kind === 'movie'
			? t('mediafiles.plays.titleName', { name })
			: t('mediafiles.plays.episodeName', { season: displaySeason ?? season, episode: displayEpisode ?? episode })
	);

	// Today in the viewer's own time zone, as a day string for the air day check.
	function today(): string {
		const d = new Date();
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
	}

	// The list of episode numbers as words: "2 and 3", a range from five up.
	function listWords(list: PlayEpisode[]): string {
		const nums = list.map((e) => e.episode);
		if (nums.length >= 5) return `${nums[0]} to ${nums[nums.length - 1]}`;
		return new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(nums.map(String));
	}

	async function press() {
		if (pending || busy || !ontick) return;
		busy = true;
		try {
			const plays = await loadTitlePlays(target);
			const eps = episodes ?? (await loadSeasonEpisodes(target, season));
			const earlier = kind === 'show' ? earlierUnwatched(eps, plays, season, episode, today()) : [];
			if (earlier.length > 0) {
				asking = earlier;
				return;
			}
			await ontick([{ season, episode }]);
		} finally {
			busy = false;
		}
	}

	async function answer(markEarlier: boolean) {
		const earlier = asking ?? [];
		asking = null;
		if (!ontick) return;
		busy = true;
		try {
			await ontick(markEarlier ? [...earlier, { season, episode }] : [{ season, episode }]);
		} finally {
			busy = false;
		}
	}
</script>

<IconButton
	icon={marked || labels ? 'checkCircle' : 'check'}
	variant="tinted"
	size="sm"
	class="tick"
	{label}
	short={t('mediafiles.plays.short')}
	tooltip={false}
	title={marked ? t('mediafiles.plays.unmark') : t('mediafiles.plays.mark')}
	data-testid="play-tick"
	aria-pressed={marked}
	aria-busy={busy || undefined}
	aria-disabled={pending || undefined}
	onclick={press}
/>

{#if asking}
	<MarkPlayedSheet
		open={true}
		title={asking.length === 1
			? t('mediafiles.mark.earlierTitleOne', { n: asking[0].episode })
			: t('mediafiles.mark.earlierTitle', { list: listWords(asking) })}
		who={name ? t('mediafiles.mark.earlierWho', { name, season: displaySeason ?? season }) : ''}
		list={listWords(asking)}
		onmark={() => void answer(true)}
		ononly={() => void answer(false)}
		onclose={() => (asking = null)}
	/>
{/if}
