<script lang="ts">
	import Tile from './Tile.svelte';
	import type { ScoreTileProps } from './types.ts';

	let props: ScoreTileProps = $props();
</script>

<Tile {...props} form="ticket" />
