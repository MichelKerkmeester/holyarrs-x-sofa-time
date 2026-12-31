<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';

	let { kind, tmdb }: { kind: string; tmdb: string } = $props();

	let hidden = $state(false);
	let loaded = $state(false);
	let busy = $state(false);
	// Plain, not reactive: the one-time guard of the read below.
	let asked = false;

	// The session loads after the page mounts, so the read waits for it.
	// A Kid and a switched-off feature see no button and send no request.
	const allowed = $derived(!session.kid);

	$effect(() => {
		if (session.s.state !== 'signed_in' || session.kid || asked) return;
		asked = true;
		void (async () => {
			try {
				const r = await api.get<{ hidden: { kind: string; tmdb_id: number; ref: string }[] }>('/my/profile-visibility/hidden-titles');
				hidden = r.hidden.some((h) => h.kind === kind && String(h.tmdb_id) === String(tmdb));
				loaded = true;
			} catch (e) {
				// The owner switch off answers 404 feature_off. No button then.
				if (!(e instanceof ApiError && e.status === 404)) loaded = true;
			}
		})();
	});

	async function send(toHidden: boolean) {
		if (toHidden) {
			await api.put('/my/profile-visibility/hidden-titles', { kind, tmdb_id: Number(tmdb), ref: '' });
		} else {
			await api.del(`/my/profile-visibility/hidden-titles?kind=${kind}&tmdb_id=${tmdb}`);
		}
	}

	async function toggle() {
		if (busy) return;
		busy = true;
		const was = hidden;
		try {
			await send(!was);
			hidden = !was;
			toasts.push(was ? t('profiles.hideTitle.shownToast') : t('profiles.hideTitle.hiddenToast'), 'ok', {
				action: { label: t('profiles.hideTitle.undo'), run: () => void toggle() }
			});
		} catch {
			// The old state stays.
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}
</script>

{#if loaded && allowed}
	<ActionButton
		icon={hidden ? 'eye' : 'eyeOff'}
		pill
		label={hidden ? t('profiles.hideTitle.show') : t('profiles.hideTitle.hide')}
		onclick={toggle}
		disabled={busy}
		busy={busy}
		data-testid="hide-title-button"
	/>
{/if}
