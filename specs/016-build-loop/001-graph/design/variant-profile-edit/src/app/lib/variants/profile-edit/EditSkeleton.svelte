<script lang="ts">
	// The first load of any form of Edit profile: the same quiet skeleton.
	import Skeleton from '#lib/ui/Skeleton.svelte';
</script>

<div class="edit-skeleton" aria-hidden="true">
	<div class="sk-row"><Skeleton shape="circle" width="102px" height="102px" /><Skeleton shape="line" width="140px" height="20px" /></div>
	<Skeleton shape="line" width="120px" />
	<Skeleton shape="block" height="44px" />
	<Skeleton shape="line" width="180px" />
	<div class="sk-row">{#each Array(3) as _}<Skeleton shape="wide" />{/each}</div>
	<Skeleton shape="line" width="220px" />
	{#each Array(5) as _}<Skeleton shape="block" height="56px" />{/each}
</div>

<style>
	.edit-skeleton { display: flex; flex-direction: column; gap: var(--s-4); max-width: 640px; }
	.sk-row { display: flex; gap: var(--s-3); align-items: center; }
	.sk-row > :global(*) { flex: 1; }
	/* The picture is a circle of its own size, so the mark never stretches to an oval. */
	.sk-row > :global(.circle) { flex: none; }
</style>
