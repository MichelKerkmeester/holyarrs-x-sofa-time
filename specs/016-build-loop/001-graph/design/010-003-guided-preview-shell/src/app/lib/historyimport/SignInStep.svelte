<script lang="ts">
	// The sign-in sheet: the code to type at the source, and the way to open it.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { copyText } from '#lib/ui/clipboard.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { simklActivateLabel, simklActivateURL, traktActivateLabel, traktActivateURL } from '#lib/accounts/index.ts';
	import type { DeviceCode, ImportSource } from './historyimport.ts';

	let {
		open = $bindable(false),
		source,
		device,
		busy,
		error,
		expired,
		onstart,
		onclose
	}: {
		open?: boolean;
		source: ImportSource;
		device: DeviceCode | null;
		busy: boolean;
		error: string;
		expired: boolean;
		onstart: () => void;
		onclose: () => void;
	} = $props();

	const name = $derived(t(source === 'simkl' ? 'historyimport.simkl' : 'historyimport.trakt'));
	const label = $derived(device ? (source === 'simkl' ? simklActivateLabel(device.verification_url) : traktActivateLabel(device.verification_url)) : '');
	const url = $derived(device ? (source === 'simkl' ? simklActivateURL(device.verification_url) : traktActivateURL(device.verification_url)) : '');

	async function copy() {
		if (device && (await copyText(device.user_code))) toasts.push(t('historyimport.copied'), 'ok');
	}
</script>

<Sheet bind:open title={t('historyimport.signInTitle', { source: name })} placement="auto" size="sm" onclose={onclose}>
	<div class="body">
		{#if error}
			<p class="error" role="alert">{error}</p>
			<Button variant="secondary" onclick={onstart} disabled={busy}>{t('historyimport.tryAgain')}</Button>
		{:else if expired}
			<p class="error" role="alert">{t('historyimport.codeExpired')}</p>
			<Button variant="primary" onclick={onstart} disabled={busy}>{t('historyimport.newCode')}</Button>
		{:else if device}
			<p class="line">{t('historyimport.signInLine', { address: label })}</p>
			<p class="code" data-testid="hi-code">{device.user_code}</p>
			<p class="waiting" role="status">{t('historyimport.waiting', { source: name })}</p>
			<div class="actions">
				<Button variant="secondary" onclick={copy}>{t('historyimport.copyCode')}</Button>
				<Button variant="primary" href={url} target="_blank" rel="noopener noreferrer">{t('historyimport.openSource', { source: name })}</Button>
			</div>
		{:else}
			<Button variant="primary" onclick={onstart} busy={busy}>{t('historyimport.tryAgain')}</Button>
		{/if}
	</div>
</Sheet>

<style>
	.body { display: grid; gap: var(--s-4); justify-items: center; text-align: center; padding: var(--s-2) 0; }
	.line { margin: 0; max-width: 40ch; color: var(--text-muted); font: var(--t-body); }
	.code { margin: 0; padding: var(--s-4) var(--s-5); border-radius: var(--r-panel); background: var(--surface-2); font: 700 34px/1.2 var(--font-ui); letter-spacing: 0.14em; font-variant-numeric: tabular-nums; }
	.waiting { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.actions { display: flex; flex-wrap: wrap; gap: var(--s-2); justify-content: center; }
	.error { margin: 0; max-width: 40ch; color: var(--fail-text); font: var(--t-body); }
</style>
