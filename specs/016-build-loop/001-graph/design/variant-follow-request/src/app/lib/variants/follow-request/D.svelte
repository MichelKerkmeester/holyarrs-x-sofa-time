<script lang="ts">
	// D: a vertical hairline splits the card and the two answers stack in a
	// narrow stub at the inline end, like the tear-off part of a ticket.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import TintedYes from './TintedYes.svelte';
	import type { FollowRequestProps } from './types.ts';
	import { displayName, goneLine, reasonLine } from './words.ts';

	let { person, busy = false, gone = false, onaccept, ondecline }: FollowRequestProps = $props();
	const name = $derived(displayName(person));
</script>

<div class="fr-card">
	<div class="fr-person">
		<Avatar {name} src={person.avatar_url} size={44} label={name} />
		<div class="fr-who">
			<span class="fr-name"><b>{name}</b> <span class="fr-handle">@{person.handle}</span></span>
			<span class="fr-sub">{reasonLine(person)}</span>
		</div>
	</div>
	{#if gone}
		<div class="fr-stub">
			<span class="fr-sub">{goneLine()}</span>
		</div>
	{:else}
		<div class="fr-stub">
			<Button variant="secondary" size="sm" class="fr-no" disabled={busy} onclick={() => ondecline(person)}>{t('profiles.requests.decline')}</Button>
			<TintedYes {busy} onpress={() => onaccept(person)} />
		</div>
	{/if}
</div>

<style>
	.fr-card {
		display: flex;
		align-items: stretch;
		background: var(--surface-1);
		box-shadow: 0 0 0 var(--border-w) var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
	}
	.fr-person {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-4);
		min-width: 0;
		flex: 1;
	}
	.fr-who {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		flex: 1;
	}
	.fr-name {
		font: var(--t-callout);
		overflow-wrap: anywhere;
	}
	.fr-handle {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.fr-sub {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.fr-stub {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--s-2);
		padding: var(--s-3);
		border-inline-start: var(--border-w) solid var(--line);
		flex: none;
	}
	.fr-stub :global(.ui-btn) {
		width: 100%;
	}
	/* On a phone the stub stays vertical, but tighter, so the name keeps room. */
	@media (max-width: 767px) {
		.fr-person {
			padding: var(--s-3);
			gap: var(--s-2);
		}
		.fr-stub {
			padding: var(--s-2);
			gap: var(--s-1);
		}
	}
</style>
