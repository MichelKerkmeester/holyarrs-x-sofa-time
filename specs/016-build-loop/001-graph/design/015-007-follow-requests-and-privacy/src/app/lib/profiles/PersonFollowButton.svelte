<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';

	type FollowState = 'none' | 'pending' | 'approved' | 'declined';

	let { handle, name, initial }: { handle: string; name: string; initial: FollowState } = $props();

	let state = $state<FollowState>(initial);
	let busy = $state(false);
	let unfollowOpen = $state(false);

	async function send(to: 'follow' | 'unfollow') {
		if (busy) return;
		busy = true;
		try {
			if (to === 'follow') {
				const r = await api.post<{ state: FollowState }>(`/profiles/${encodeURIComponent(handle)}/follow`, {});
				state = r.state;
			} else {
				await api.del(`/profiles/${encodeURIComponent(handle)}/follow`);
				state = 'none';
				toasts.push(t('profiles.follow.withdrawnToast'), 'ok');
			}
		} catch (e) {
			if (!(e instanceof ApiError && e.status === 404)) {
				toasts.push(t('profiles.errors.couldntSave'), 'fail');
			}
		} finally {
			busy = false;
		}
	}

	async function unfollow() {
		unfollowOpen = false;
		busy = true;
		try {
			await api.del(`/profiles/${encodeURIComponent(handle)}/follow`);
			state = 'none';
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}
</script>

{#if state === 'none'}
	<Button variant="primary" icon="plus" busy={busy} onclick={() => void send('follow')} data-testid="person-follow">
		{t('profiles.follow.follow')}
	</Button>
{:else if state === 'pending'}
	<Button variant="secondary" busy={busy} onclick={() => void send('unfollow')} data-testid="person-follow">
		{t('profiles.follow.requested')}
	</Button>
{:else if state === 'approved'}
	<Button variant="secondary" icon="check" onclick={() => (unfollowOpen = true)} data-testid="person-follow">
		{t('profiles.follow.following')}
	</Button>
{:else}
	<Button variant="secondary" disabled data-testid="person-follow">
		{t('profiles.follow.requested')}
	</Button>
{/if}

<Sheet bind:open={unfollowOpen} title={t('profiles.follow.unfollowTitle', { name })} size="sm">
	<div class="sheet-actions">
		<Button variant="secondary" onclick={() => (unfollowOpen = false)}>{t('profiles.follow.cancel')}</Button>
		<Button variant="primary" busy={busy} onclick={() => void unfollow()}>{t('profiles.follow.unfollow')}</Button>
	</div>
</Sheet>

<style>
	.sheet-actions { display: flex; justify-content: flex-end; gap: 10px; padding-top: 8px; }
</style>
