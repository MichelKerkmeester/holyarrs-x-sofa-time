<script lang="ts">
	// A: the request is a flat row in the list and the answer is words, not
	// buttons. No card, no fill, so a page with many waiting people stays calm.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import QuietNo from './QuietNo.svelte';
	import type { FollowRequestProps } from './types.ts';
	import { displayName, goneLine, reasonLine } from './words.ts';

	let { person, busy = false, gone = false, onaccept, ondecline }: FollowRequestProps = $props();
	const name = $derived(displayName(person));
</script>

<div class="fr-row">
	<Avatar {name} src={person.avatar_url} size={40} label={name} />
	<div class="fr-who">
		<span class="fr-name"><b>{name}</b> <span class="fr-handle">@{person.handle}</span></span>
		<span class="fr-sub">{reasonLine(person)}</span>
	</div>
	{#if gone}
		<span class="fr-sub fr-gone">{goneLine()}</span>
	{:else}
		<div class="fr-acts">
			<QuietNo held={busy} onpress={() => ondecline(person)} />
			<Button variant="plain" size="sm" class="fr-say" icon="check" {busy} onclick={() => onaccept(person)}>{t('profiles.requests.accept')}</Button>
		</div>
	{/if}
</div>

<style>
	.fr-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2);
		border-radius: var(--r-btn);
		flex-wrap: wrap;
	}
	.fr-row:hover {
		background: var(--surface-2);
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
	.fr-acts {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		flex: none;
		margin-inline-start: auto;
	}
	.fr-gone {
		flex: none;
		margin-inline-start: auto;
	}
	.fr-acts :global(.ui-btn.fr-say) {
		color: var(--accent-text);
		font-weight: 600;
	}
	.fr-acts :global(.ui-btn.fr-say:hover:not(:disabled)) {
		background: var(--accent-soft);
	}
	@media (max-width: 767px) {
		.fr-row {
			row-gap: var(--s-1);
		}
		.fr-acts {
			flex-basis: 100%;
			justify-content: flex-end;
		}
		.fr-gone {
			flex-basis: 100%;
			text-align: end;
		}
	}
</style>
