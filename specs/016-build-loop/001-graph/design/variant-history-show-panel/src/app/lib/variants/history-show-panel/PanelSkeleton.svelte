<!--
	The loading form every variant shares: the same skeleton blocks the present
	panel draws while the show read is on the way.
-->
<script lang="ts">
	import Skeleton from '#lib/ui/Skeleton.svelte';
</script>

<Skeleton shape="wide" />
<Skeleton lines={2} />
<Skeleton shape="block" height="6px" />
{#each Array(2) as _}<Skeleton shape="block" height="34px" />{/each}
<Skeleton shape="block" height="220px" />
<Skeleton shape="block" height="40px" />
