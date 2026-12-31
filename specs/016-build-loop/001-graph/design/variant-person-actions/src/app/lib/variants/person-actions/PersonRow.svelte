<script lang="ts">
	// The person inside a sheet: picture, name and handle on one row.
	import Avatar from '#lib/ui/Avatar.svelte';
	import { personName, type Person } from './types.ts';

	let { person, size = 40 }: { person: Person; size?: number } = $props();
	const name = $derived(personName(person));
</script>

<span class="prow">
	<Avatar {name} src={person.avatar_url} {size} label={name} />
	<span class="who">
		<b>{name}</b>
		<span class="handle">@{person.handle}</span>
	</span>
</span>

<style>
	.prow { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.who { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	b { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.handle { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
</style>
