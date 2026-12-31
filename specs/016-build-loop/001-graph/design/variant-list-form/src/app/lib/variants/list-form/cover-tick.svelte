<!--
	The green tick that marks the title that is the cover now. Every form of
	the cover pick keeps the present mark: the have-green circle with the check.
-->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
</script>

<span class="check" aria-hidden="true"><Icon name="check" size={16} /></span>

<style>
	.check {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--s-6);
		height: var(--s-6);
		border-radius: 50%;
		background: var(--mark-have);
		color: var(--mark-ink);
	}
</style>
