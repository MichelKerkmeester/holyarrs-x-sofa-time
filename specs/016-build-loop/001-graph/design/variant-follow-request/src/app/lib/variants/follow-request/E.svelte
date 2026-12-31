<script lang="ts">
	// E: everything centers like a small invitation, the person on top and the
	// answer pair below, so a request feels personal rather than listed.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import QuietNo from './QuietNo.svelte';
	import type { FollowRequestProps } from './types.ts';
	import { displayName, goneLine, reasonLine } from './words.ts';

	let { person, busy = false, gone = false, onaccept, ondecline }: FollowRequestProps = $props();
	const name = $derived(displayName(person));
</script>

<div class="fr-card">
	<Avatar {name} src={person.avatar_url} size={64} label={name} />
	<span class="fr-name">{name}</span>
	<span class="fr-handle">@{person.handle}</span>
	<span class="fr-sub">{reasonLine(person)}</span>
	{#if gone}
		<span class="fr-sub fr-gone">{goneLine()}</span>
	{:else}
		<div class="fr-acts">
			<QuietNo size="md" held={busy} onpress={() => ondecline(person)} />
			<Button variant="primary" size="md" class="fr-ok" {busy} onclick={() => onaccept(person)}>{t('profiles.requests.accept')}</Button>
		</div>
	{/if}
</div>

<style>
	.fr-card {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: var(--s-1);
		padding: var(--s-5) var(--s-4) var(--s-4);
		background: var(--surface-1);
		box-shadow: 0 0 0 var(--border-w) var(--line);
		border-radius: var(--r-panel);
	}
	.fr-name {
		font: var(--t-title3);
		text-wrap-style: balance;
		overflow-wrap: anywhere;
		margin-block-start: var(--s-2);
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
	.fr-acts {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-2);
		flex-wrap: wrap;
		margin-block-start: var(--s-3);
	}
	.fr-gone {
		margin-block-start: var(--s-3);
	}
	/* The yes is a solid green button, the fill the app already uses for an
	   approve, so the page keeps no red at all. White words on the fill, as
	   the approve buttons elsewhere in the app do. */
	.fr-acts :global(.ui-btn.fr-ok) {
		background: var(--ok-fill);
		color: var(--text-on-red);
	}
	.fr-acts :global(.ui-btn.fr-ok:hover:not(:disabled)) {
		background: var(--ok-fill-hover);
	}
</style>
