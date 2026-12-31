<script lang="ts">
	// B: the person sits large on top and the answer waits in its own strip
	// under a hairline, like the tear-off part of a slip.
	import Avatar from '#lib/ui/Avatar.svelte';
	import QuietNo from './QuietNo.svelte';
	import TintedYes from './TintedYes.svelte';
	import type { FollowRequestProps } from './types.ts';
	import { displayName, goneLine, reasonLine } from './words.ts';

	let { person, busy = false, gone = false, onaccept, ondecline }: FollowRequestProps = $props();
	const name = $derived(displayName(person));
</script>

<div class="fr-card">
	<div class="fr-person">
		<Avatar {name} src={person.avatar_url} size={56} label={name} />
		<div class="fr-who">
			<span class="fr-name">{name}</span>
			<span class="fr-handle">@{person.handle}</span>
			<span class="fr-sub">{reasonLine(person)}</span>
		</div>
	</div>
	{#if gone}
		<div class="fr-bar">
			<span class="fr-sub">{goneLine()}</span>
		</div>
	{:else}
		<div class="fr-bar">
			<QuietNo held={busy} onpress={() => ondecline(person)} />
			<TintedYes {busy} onpress={() => onaccept(person)} />
		</div>
	{/if}
</div>

<style>
	.fr-card {
		background: var(--surface-1);
		box-shadow: 0 0 0 var(--border-w) var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
	}
	.fr-person {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		padding: var(--s-4);
	}
	.fr-who {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		flex: 1;
	}
	.fr-name {
		font: var(--t-headline);
		overflow-wrap: anywhere;
	}
	.fr-handle {
		color: var(--text-muted);
		font: var(--t-footnote);
		overflow-wrap: anywhere;
	}
	.fr-sub {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.fr-bar {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4);
		border-block-start: var(--border-w) solid var(--line);
	}
	.fr-bar :global(.ui-btn.fr-yes) {
		flex: 1;
	}
</style>
