<script lang="ts">
	// The shared parts before and after, side by side, over a picture of the first show.
	import { onMount } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import Sheet from '#lib/variants/parts/Sheet.svelte';
	import type { UpNextAnswer } from '#lib/mediafiles/watch-view.ts';

	let art = $state<string | null>(null);
	onMount(async () => (art = (await api.get<UpNextAnswer>('/my/up-next')).shows[0]?.backdrop ?? null));
</script>

<div class="two" data-parts>
	<Sheet now art={art} />
	<Sheet now={false} art={art} />
</div>

<style>
	.two { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-10); padding: var(--s-6); }
	@media (max-width: 767px) { .two { grid-template-columns: minmax(0, 1fr); padding: var(--s-4); } }
</style>
