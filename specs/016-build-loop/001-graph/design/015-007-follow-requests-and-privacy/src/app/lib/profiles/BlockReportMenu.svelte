<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';

	let { name, handle, userId, onblocked }: { name: string; handle: string; userId: number; onblocked?: () => void } = $props();

	let blockOpen = $state(false);
	let reportOpen = $state(false);
	let sent = $state(false);
	let reason = $state('');
	let busy = $state(false);

	const reasons = $derived([
		{ value: 'impersonation', label: t('profiles.report.impersonation') },
		{ value: 'spam', label: t('profiles.report.spam') },
		{ value: 'harassment', label: t('profiles.report.harassment') },
		{ value: 'other', label: t('profiles.report.other') }
	]);

	export function openBlock() {
		blockOpen = true;
	}

	export function openReport() {
		sent = false;
		reason = '';
		reportOpen = true;
	}

	async function block() {
		if (busy) return;
		busy = true;
		try {
			await api.put(`/my/profile-visibility/blocks/${userId}`, {});
			blockOpen = false;
			reportOpen = false;
			onblocked?.();
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function report() {
		if (busy || !reason) return;
		busy = true;
		try {
			await api.post('/profiles/reports', { handle, reason });
			sent = true;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open={blockOpen} title={t('profiles.block.title', { name })} description={t('profiles.block.desc')} size="sm">
	<div class="br-actions">
		<Button variant="secondary" onclick={() => (blockOpen = false)}>{t('profiles.follow.cancel')}</Button>
		<Button variant="destructive" busy={busy} onclick={() => void block()}>{t('profiles.block.action')}</Button>
	</div>
</Sheet>

<Sheet bind:open={reportOpen} title={t('profiles.report.title', { name })} size="sm">
	{#if sent}
		<p class="br-saved">{t('profiles.report.saved')}</p>
		<div class="br-actions">
			<Button variant="secondary" onclick={() => void block()}>{t('profiles.report.blockName', { name })}</Button>
			<Button variant="primary" onclick={() => (reportOpen = false)}>{t('profiles.report.done')}</Button>
		</div>
	{:else}
		<div class="br-reasons" role="radiogroup" aria-label={t('profiles.report.title', { name })}>
			{#each reasons as r (r.value)}
				<label class="br-reason" class:on={reason === r.value}>
					<input type="radio" name="report-reason" value={r.value} bind:group={reason} />
					<span class="br-dot" aria-hidden="true">{#if reason === r.value}<Icon name="check" size={13} />{/if}</span>
					<span>{r.label}</span>
				</label>
			{/each}
		</div>
		<div class="br-actions">
			<Button variant="secondary" onclick={() => (reportOpen = false)}>{t('profiles.follow.cancel')}</Button>
			<Button variant="primary" busy={busy} disabled={!reason} onclick={() => void report()}>{t('profiles.report.send')}</Button>
		</div>
	{/if}
</Sheet>

<style>
	.br-actions { display: flex; justify-content: flex-end; gap: 10px; padding-top: 8px; flex-wrap: wrap; }
	.br-saved { margin: 0; padding: 4px 0 8px; font: var(--t-callout); color: var(--text-muted); }
	.br-reasons { display: grid; gap: 8px; padding: 4px 0 8px; }
	.br-reason { position: relative; display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 8px 12px; border-radius: var(--r-btn); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); font: var(--t-callout); cursor: pointer; }
	.br-reason.on { box-shadow: inset 0 0 0 2px var(--accent); }
	.br-reason input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.br-dot { display: grid; place-items: center; width: 20px; height: 20px; border-radius: 50%; box-shadow: inset 0 0 0 2px var(--line); color: var(--bg); flex: none; }
	.br-reason.on .br-dot { background: var(--accent); box-shadow: none; }
</style>
