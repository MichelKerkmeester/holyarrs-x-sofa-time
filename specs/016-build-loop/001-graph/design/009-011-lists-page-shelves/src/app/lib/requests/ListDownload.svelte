<!-- Host of the download walk of phase 010. The dialog it opens is that phase's screen, so this mockup draws none of it. -->
<script lang="ts" module>
	import type { ListItem } from './personal-lists.ts';

	// What the shelves hand over when their button is pressed. The walk itself belongs to phase 010.
	export const downloadCall = { kind: '' as 'movie' | 'show' | '', items: [] as ListItem[] };

	export function walk(items: ListItem[]): void {
		downloadCall.kind = 'show';
		downloadCall.items = items;
	}

	export function all(name: string, items: ListItem[]): void {
		downloadCall.kind = 'movie';
		downloadCall.items = items;
	}
</script>

<script lang="ts">
	// Nothing is drawn here in this mockup.
</script>

<!-- The walk dialog of phase 010 is not drawn in this mockup. -->
