<script lang="ts">
	// The present form, drawn with the same props as the variants so ?v=now
	// shows it beside them with the same data.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { FollowRequestProps } from './types.ts';
	import { displayName, reasonLine } from './words.ts';

	let { person, busy = false, gone = false, onaccept, ondecline }: FollowRequestProps = $props();
	const name = $derived(displayName(person));
</script>

<div class="rq-card">
	<Avatar {name} src={person.avatar_url} size={44} label={name} />
	<div class="rq-who">
		<span class="rq-name"><b>{name}</b> <span class="rq-handle">@{person.handle}</span></span>
		<span class="rq-sub">{reasonLine(person)}</span>
	</div>
	{#if gone}
		<span class="rq-sub">{t('profiles.requests.goneToast')}</span>
	{:else}
		<div class="rq-btns">
			<Button variant="secondary" size="sm" disabled={busy} onclick={() => ondecline(person)}>{t('profiles.requests.decline')}</Button>
			<Button variant="primary" size="sm" {busy} onclick={() => onaccept(person)}>{t('profiles.requests.accept')}</Button>
		</div>
	{/if}
</div>

<style>
	.rq-card { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-4); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); flex-wrap: wrap; }
	.rq-who { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.rq-name { font: var(--t-callout); overflow-wrap: anywhere; }
	.rq-handle { color: var(--text-muted); font: var(--t-footnote); }
	.rq-sub { color: var(--text-muted); font: var(--t-footnote); }
	.rq-btns { display: flex; gap: var(--s-2); flex: none; }
	@media (max-width: 767px) {
		.rq-card { flex-direction: column; align-items: stretch; }
		.rq-btns { justify-content: stretch; }
		.rq-btns :global(.ui-btn) { flex: 1; }
	}
</style>
