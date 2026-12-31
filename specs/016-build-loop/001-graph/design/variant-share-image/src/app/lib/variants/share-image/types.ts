import type { WrappedImageSource } from '#lib/mediaservers/wrapped-image.ts';

// One props type for every form of the share-image actions, so any variant can
// replace any other without a change in the page. The demo flags draw one state
// on the variant page; the real page passes none and the actions work for real.
export type ShareImageDemo = {
	busy?: boolean;
	saveFailed?: boolean;
	shareFailed?: boolean;
	noShare?: boolean;
};

export type ShareImageProps = {
	source: WrappedImageSource;
	demo?: ShareImageDemo;
};
