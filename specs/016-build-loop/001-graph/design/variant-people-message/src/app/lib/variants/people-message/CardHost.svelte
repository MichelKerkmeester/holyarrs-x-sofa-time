<!-- The card's data and saving on the real settings page, shared by every
	 variant: the variant only draws the face it is given. A Kid sees no card
	 and sends no request. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { loadMessageSettings, saveMessageSettings, type MessageSettings } from '#lib/profiles/messages.ts';
	import Picker from './Picker.svelte';
	import type { Level, SwitchKey } from './types.ts';

	let { level }: { level: Level } = $props();

	let loading = $state(true);
	let loadError = $state(false);
	let values = $state<MessageSettings>({ follow_requests: true, follow_accepted: true, recommendations: true });
	let saving = $state<SwitchKey | ''>('');
	// Plain, not reactive: the one-time guard of the read below.
	let asked = false;

	// The session loads after the page mounts, so the read waits for it.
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

	async function toggle(key: SwitchKey, on: boolean) {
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
	<Picker param="variant" face="card" {level} {values} {loading} {loadError} {saving} onretry={load} ontoggle={toggle} />
{/if}
