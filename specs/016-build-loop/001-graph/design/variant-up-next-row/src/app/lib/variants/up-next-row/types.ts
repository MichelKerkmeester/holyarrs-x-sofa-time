// One props type for all five forms of the Up next row, so any variant can
// replace any other without a change in the page.
import type { UpNextShow } from '#lib/mediafiles/watch-view.ts';
import type { PlayEpisode } from '#lib/mediafiles/plays.ts';

export interface UpNextRowVariantProps {
	show: UpNextShow;
	canDownload?: boolean;
	searching?: boolean;
	ondownload?: (show: UpNextShow) => Promise<void> | void;
	pending?: boolean;
	ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
	ondrop?: (show: UpNextShow) => void;
	dropping?: boolean;
}
