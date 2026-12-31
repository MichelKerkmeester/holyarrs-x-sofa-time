<!--
	The sign of the moment: one icon of the set in a soft red disc, the same
	mark the present message draws. Forms that share the disc share this part;
	the disc size comes from the space tokens, the icon size is a picture size.
-->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';

	let { name, disc = 'var(--s-12)', icon = 24 }: { name: string; disc?: string; icon?: number } = $props();
</script>

<span class="bm-sign" style="width: {disc}; height: {disc};" aria-hidden="true"><Icon {name} size={icon} /></span>

<style>
	.bm-sign {
		flex: none;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--accent-soft);
		color: var(--accent-text);
	}
</style>
