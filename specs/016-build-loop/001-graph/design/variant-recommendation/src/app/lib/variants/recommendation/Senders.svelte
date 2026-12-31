<!-- The senders of one title as one face pile: up to two round pictures that
     overlap, each ringed so the pile reads as one sender group. The byline
     text next to it carries the names, so the faces stay decorative. -->
<script lang="ts">
	import Avatar from '#lib/ui/Avatar.svelte';
	import { personName } from './shared.ts';
	import type { RecPerson } from './types.ts';

	let { people, size = 40, max = 2 }: { people: RecPerson[]; size?: number; max?: number } = $props();

	const shown = $derived(people.slice(0, max));
</script>

<span class="rd-senders" style="--av: {size}px">
	{#each shown as p (p.handle)}
		<span class="rd-face">
			<Avatar name={personName(p)} src={p.avatar_url || null} {size} />
		</span>
	{/each}
</span>

<style>
	.rd-senders { display: inline-flex; flex: none; align-items: center; }
	.rd-face { display: inline-flex; border-radius: 50%; box-shadow: 0 0 0 2px var(--bg); }
	.rd-face + .rd-face { margin-inline-start: calc(var(--av) * -0.28); }
</style>
