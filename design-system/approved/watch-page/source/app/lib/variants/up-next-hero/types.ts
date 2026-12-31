// One props type for all five forms of the Up next hero, so any variant can
// replace any other without a change in the page.
import type { Snippet } from 'svelte';
import type { UpNextShow } from '#lib/mediafiles/watch-view.ts';
import type { PlayEpisode } from '#lib/mediafiles/plays.ts';

export interface UpNextHeroVariantProps {
	show: UpNextShow;
	status?: Snippet<[UpNextShow]>;
	actions?: Snippet<[UpNextShow]>;
	more?: Snippet<[UpNextShow]>;
	pending?: boolean;
	ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
	ondrop?: (show: UpNextShow) => void;
	dropping?: boolean;
}
