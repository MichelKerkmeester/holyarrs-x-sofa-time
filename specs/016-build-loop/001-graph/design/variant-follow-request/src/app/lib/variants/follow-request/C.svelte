<script lang="ts">
	// C: Decline and Accept are joined into one two-half control at the end of
	// the row, so the eye reads one decision, not two buttons.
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
	<Avatar {name} src={person.avatar_url} size={44} label={name} />
	<div class="fr-who">
		<span class="fr-name"><b>{name}</b> <span class="fr-handle">@{person.handle}</span></span>
		<span class="fr-sub">{reasonLine(person)}</span>
	</div>
	{#if gone}
		<span class="fr-sub fr-gone">{goneLine()}</span>
	{:else}
		<div class="fr-pair">
			<Button variant="secondary" size="sm" disabled={busy} onclick={() => ondecline(person)}>{t('profiles.requests.decline')}</Button>
			<TintedYes {busy} onpress={() => onaccept(person)} />
		</div>
	{/if}
</div>

<style>
	.fr-card {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4);
		background: var(--surface-1);
		box-shadow: 0 0 0 var(--border-w) var(--line);
		border-radius: var(--r-panel);
		flex-wrap: wrap;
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
	/* The seam between the halves is the gap itself: the pair's fill is the
	   card's own colour, so the two words read as one control with a hairline
	   between them. */
	.fr-pair {
		display: inline-flex;
		gap: var(--border-w);
		background: var(--surface-1);
		border-radius: var(--r-pill);
		flex: none;
		margin-inline-start: auto;
	}
	/* Physical corner longhands, so the cascade against the button's own radius
	   is deterministic; the rtl block mirrors them. */
	.fr-pair :global(.ui-btn) {
		border-radius: 0;
	}
	.fr-pair :global(.ui-btn:first-child) {
		border-top-left-radius: var(--r-pill);
		border-bottom-left-radius: var(--r-pill);
	}
	.fr-pair :global(.ui-btn:last-child) {
		border-top-right-radius: var(--r-pill);
		border-bottom-right-radius: var(--r-pill);
	}
	:global([dir='rtl']) .fr-pair :global(.ui-btn:first-child) {
		border-top-left-radius: 0;
		border-bottom-left-radius: 0;
		border-top-right-radius: var(--r-pill);
		border-bottom-right-radius: var(--r-pill);
	}
	:global([dir='rtl']) .fr-pair :global(.ui-btn:last-child) {
		border-top-right-radius: 0;
		border-bottom-right-radius: 0;
		border-top-left-radius: var(--r-pill);
		border-bottom-left-radius: var(--r-pill);
	}
	.fr-gone {
		flex: none;
		margin-inline-start: auto;
	}
	@media (max-width: 767px) {
		.fr-pair {
			flex-basis: 100%;
		}
		.fr-pair :global(.ui-btn) {
			flex: 1;
		}
		.fr-gone {
			flex-basis: 100%;
			text-align: end;
		}
	}
</style>
