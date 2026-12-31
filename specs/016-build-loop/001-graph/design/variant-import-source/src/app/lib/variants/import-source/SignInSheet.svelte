<script lang="ts">
	// The sign-in sheet in the shared alternative form: the code stands as the
	// hero with its copy action attached, and the waiting line carries a clock.
	// The facts and words are the present ones; only the form changes. With
	// `inline` the body stands in a bordered box instead of a sheet over the page.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { copyText } from '#lib/ui/clipboard.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { simklActivateLabel, simklActivateURL, traktActivateLabel, traktActivateURL } from '#lib/accounts/index.ts';
	import { sourceNameKey, type DeviceCode, type ImportSource } from '#lib/historyimport/historyimport.ts';

	let {
		open = $bindable(false),
		source,
		device,
		busy,
		error,
		expired,
		onstart,
		onclose,
		inline = false
	}: {
		open?: boolean;
		source: ImportSource;
		device: DeviceCode | null;
		busy: boolean;
		error: string;
		expired: boolean;
		onstart: () => void;
		onclose: () => void;
		inline?: boolean;
	} = $props();

	const name = $derived(t(sourceNameKey(source)));
	const label = $derived(device ? (source === 'simkl' ? simklActivateLabel(device.verification_url) : traktActivateLabel(device.verification_url)) : '');
	const url = $derived(device ? (source === 'simkl' ? simklActivateURL(device.verification_url) : traktActivateURL(device.verification_url)) : '');

	async function copy() {
		if (device && (await copyText(device.user_code))) toasts.push(t('historyimport.copied'), 'ok');
	}
</script>

{#snippet body()}
	<div class="body">
		{#if error}
			<p class="error" role="alert">{error}</p>
			<Button variant="secondary" onclick={onstart} disabled={busy}>{t('historyimport.tryAgain')}</Button>
		{:else if expired}
			<p class="error" role="alert">{t('historyimport.codeExpired')}</p>
			<Button variant="primary" onclick={onstart} disabled={busy}>{t('historyimport.newCode')}</Button>
		{:else if device}
			<p class="line">{t('historyimport.signInLine', { address: label })}</p>
			<div class="codebox">
				<p dir="ltr" class="code" data-testid="hi-code">{device.user_code}</p>
				<IconButton size="lg" icon="copy" label={t('historyimport.copyCode')} onclick={copy} data-testid="hi-copy" />
			</div>
			<p class="waiting" role="status"><Icon name="clock" size={15} />{t('historyimport.waiting', { source: name })}</p>
			<div class="actions">
				<Button variant="secondary" onclick={copy}>{t('historyimport.copyCode')}</Button>
				<Button variant="primary" href={url} target="_blank" rel="noopener noreferrer">{t('historyimport.openSource', { source: name })}</Button>
			</div>
		{:else}
			<Button variant="primary" onclick={onstart} {busy}>{t('historyimport.tryAgain')}</Button>
		{/if}
	</div>
{/snippet}

{#if inline}
	<section class="inline" aria-label={t('historyimport.signInTitle', { source: name })}>
		<h2 class="ititle">{t('historyimport.signInTitle', { source: name })}</h2>
		{@render body()}
	</section>
{:else}
	<Sheet bind:open title={t('historyimport.signInTitle', { source: name })} placement="auto" size="sm" onclose={onclose}>
		{@render body()}
	</Sheet>
{/if}

<style>
	.body :global(.ui-btn) { min-block-size: var(--tap); max-inline-size: 100%; white-space: normal; }
	.body { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-4); justify-items: center; text-align: center; padding: var(--s-2) 0; }
	.line { margin: 0; max-width: 40ch; color: var(--text-muted); font: var(--t-body); }
	.codebox { display: flex; max-inline-size: 100%; box-sizing: border-box; align-items: center; gap: var(--s-2); padding: var(--s-3); padding-inline-start: var(--s-5); border-radius: var(--r-panel); background: var(--surface-2); }
	.code { margin: 0; font: var(--t-title1); font-family: var(--font-mono); letter-spacing: .08em; font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }
	.waiting { display: flex; align-items: center; gap: var(--s-2); margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.actions { display: flex; flex-wrap: wrap; gap: var(--s-2); justify-content: center; }
	.error { margin: 0; max-width: 40ch; color: var(--fail-text); font: var(--t-body); }
	.inline { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); padding: var(--s-4); }
	.ititle { margin: 0 0 var(--s-2); font: var(--t-title3); letter-spacing: var(--t-title3-track); text-align: start; }
	.inline .body { padding: 0; }
	@media (max-width: 767px) {
		.code { font: var(--t-title2); font-family: var(--font-mono); }
	}
</style>
