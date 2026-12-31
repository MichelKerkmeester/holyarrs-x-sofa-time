<script lang="ts">
	// The unfollow confirm, shared by every variant that asks before cutting
	// a follow.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { personName, type Person } from './types.ts';

	let { person, open = $bindable(false), onconfirm }: { person: Person; open?: boolean; onconfirm?: () => void } = $props();
	const name = $derived(personName(person));

	function confirm() {
		open = false;
		onconfirm?.();
	}
</script>

<Sheet bind:open title={t('profiles.follow.unfollowTitle', { name })} size="sm">
	<div class="actions">
		<Button variant="secondary" onclick={() => (open = false)}>{t('profiles.follow.cancel')}</Button>
		<Button variant="primary" onclick={confirm}>{t('profiles.follow.unfollow')}</Button>
	</div>
</Sheet>

<style>
	.actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--s-2); padding-top: var(--s-2); }
</style>
