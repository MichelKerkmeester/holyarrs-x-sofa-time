<script lang="ts">
	// The report flow, shared by every variant: four plain reasons, no free
	// text, and a saved confirmation. Inline draws a still panel with one
	// reason already picked, in the flow and never over the page.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { personName, type Person } from './types.ts';

	let {
		person,
		open = $bindable(false),
		inline = false,
		picked = '',
		onreport,
		onblockname
	}: {
		person: Person;
		open?: boolean;
		inline?: boolean;
		picked?: string;
		onreport?: () => void;
		onblockname?: () => void;
	} = $props();

	const name = $derived(personName(person));
	let reason = $state(picked);
	let sent = $state(false);
	let busy = $state(false);

	const reasons = $derived([
		{ value: 'impersonation', label: t('profiles.report.impersonation') },
		{ value: 'spam', label: t('profiles.report.spam') },
		{ value: 'harassment', label: t('profiles.report.harassment') },
		{ value: 'other', label: t('profiles.report.other') }
	]);

	function send() {
		if (busy || !reason) return;
		busy = true;
		sent = true;
		busy = false;
		onreport?.();
	}
</script>

{#snippet reasonList()}
	<div class="reasons" role="radiogroup" aria-label={t('profiles.report.title', { name })}>
		{#each reasons as r (r.value)}
			<label class="reason" class:on={reason === r.value}>
				{#if inline}
					<span class="dot" class:on={reason === r.value} aria-hidden="true">{#if reason === r.value}<Icon name="check" size={13} />{/if}</span>
					<span>{r.label}</span>
				{:else}
					<input type="radio" name="report-reason" value={r.value} bind:group={reason} />
					<span class="dot" class:on={reason === r.value} aria-hidden="true">{#if reason === r.value}<Icon name="check" size={13} />{/if}</span>
					<span>{r.label}</span>
				{/if}
			</label>
		{/each}
	</div>
{/snippet}

{#snippet actions()}
	<div class="actions">
		<Button variant="secondary" onclick={() => (open = false)}>{t('profiles.follow.cancel')}</Button>
		<Button variant="primary" {busy} disabled={!reason} onclick={send}>{t('profiles.report.send')}</Button>
	</div>
{/snippet}

{#if inline}
	<div class="panel">
		<h3>{t('profiles.report.title', { name })}</h3>
		{@render reasonList()}
		{@render actions()}
	</div>
{:else}
	<Sheet bind:open title={t('profiles.report.title', { name })} size="sm">
		{#if sent}
			<p class="saved">{t('profiles.report.saved')}</p>
			<div class="actions">
				<Button variant="secondary" onclick={() => { open = false; onblockname?.(); }}>{t('profiles.report.blockName', { name })}</Button>
				<Button variant="primary" onclick={() => (open = false)}>{t('profiles.report.done')}</Button>
			</div>
		{:else}
			{@render reasonList()}
			{@render actions()}
		{/if}
	</Sheet>
{/if}

<style>
	.panel {
		max-width: 44ch;
		padding: var(--s-5);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-lift), 0 0 0 var(--border-w) var(--line);
	}
	h3 { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.saved { margin: 0; padding: var(--s-1) 0 var(--s-2); font: var(--t-callout); color: var(--text-muted); }
	.reasons { display: grid; gap: var(--s-2); padding: var(--s-1) 0 var(--s-2); }
	.reason {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		box-shadow: inset 0 0 0 var(--border-w) var(--line);
		font: var(--t-callout);
		cursor: pointer;
	}
	.reason.on { box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent); }
	.reason input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.dot {
		display: grid;
		place-items: center;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--line-strong);
		color: var(--bg);
		flex: none;
	}
	.dot.on { background: var(--accent); box-shadow: none; }
	.actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: var(--s-2); padding-top: var(--s-2); }
</style>
