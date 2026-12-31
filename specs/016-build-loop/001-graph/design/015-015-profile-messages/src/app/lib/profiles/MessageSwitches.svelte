<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import SettingRow from '#lib/ui/SettingRow.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { loadMessageSettings, saveMessageSettings, type MessageSettings } from './messages.ts';

	let { level }: { level: 'private' | 'server' | 'public' } = $props();

	let loading = $state(true);
	let loadError = $state(false);
	let values = $state<MessageSettings>({ follow_requests: true, follow_accepted: true, recommendations: true });
	// The row whose save is running. Its switch is disabled until it ends.
	let saving = $state('');
	// Plain, not reactive: the one-time guard of the read below.
	let asked = false;

	// The session loads after the page mounts, so the read waits for it.
	// A Kid sees no card and sends no request.
	$effect(() => {
		if (session.s.state !== 'signed_in' || session.kid || asked) return;
		asked = true;
		void load();
	});

	async function load() {
		loading = true;
		loadError = false;
		try {
			values = await loadMessageSettings();
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	const rows = $derived([
		{
			key: 'follow_requests' as const,
			label: t('profiles.messages.followRequests'),
			// While the profile is private, nobody can ask at all.
			tip: level === 'private' ? `${t('profiles.messages.followRequestsDesc')} ${t('profiles.messages.privateNote')}` : t('profiles.messages.followRequestsDesc')
		},
		{ key: 'follow_accepted' as const, label: t('profiles.messages.accepted'), tip: t('profiles.messages.acceptedDesc') },
		{ key: 'recommendations' as const, label: t('profiles.messages.recommendations'), tip: t('profiles.messages.recommendationsDesc') }
	]);

	async function toggle(key: keyof MessageSettings, on: boolean) {
		if (saving) return;
		const was = values[key];
		values = { ...values, [key]: on };
		saving = key;
		try {
			await saveMessageSettings({ [key]: on });
		} catch {
			// The switch goes back to the server value.
			values = { ...values, [key]: was };
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			saving = '';
		}
	}
</script>

{#if !session.kid}
	<SettingsCard title={t('profiles.messages.title')} icon="bell">
		{#if loading}
			<div class="ms-loading">
				<Skeleton width="100%" height="48px" />
				<Skeleton width="100%" height="48px" />
				<Skeleton width="100%" height="48px" />
			</div>
		{:else if loadError}
			<LoadError hasData={false} onretry={load} />
		{:else}
			{#each rows as row (row.key)}
				<SettingRow label={row.label} tip={row.tip} tipWrap>
					<label class="switch" class:saving={saving === row.key}>
						<input type="checkbox" checked={values[row.key]} disabled={saving === row.key} aria-label={row.label} onchange={(e) => void toggle(row.key, e.currentTarget.checked)} />
						<span class="sw" aria-hidden="true"></span>
					</label>
				</SettingRow>
			{/each}
			<p class="ms-note">{t('profiles.messages.note')}</p>
		{/if}
	</SettingsCard>
{/if}

<style>
	/* The global switch has no disabled look, so the saving row dims itself. */
	.switch.saving .sw { opacity: 0.45; }
	.ms-loading { display: grid; gap: 10px; padding: 14px 20px; }
	.ms-note { color: var(--text-muted); font: var(--t-footnote); padding: 12px 20px 16px; border-top: 0.5px solid color-mix(in srgb, var(--text) 10%, transparent); }
</style>
