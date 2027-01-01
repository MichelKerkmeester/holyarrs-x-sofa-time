// The extra views of the Watch page beside the list and the posters.
import type { IconName } from '#lib/ui/Icon.svelte';
export type ExtraView = 'compact' | 'small' | 'pictures' | 'shelves';
export const EXTRA: ExtraView[] = ['compact', 'small', 'pictures', 'shelves'];
export const viewIcons: Record<ExtraView | 'list' | 'grid', IconName> = { compact: 'menu', list: 'list', grid: 'grid', small: 'gridSmall', pictures: 'image', shelves: 'shelves' };
export const isExtra = (v: string | null): v is ExtraView => EXTRA.includes(v as ExtraView);
