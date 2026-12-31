<script lang="ts">
	// The owner's control for the split days: a number input and Save. Others get
	// a read-only line. It stands inside the Filter popover and the phone "…" sheet.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import { parseSplitDays } from './watch-view.ts';

	let { days, editable, onsaved }: { days: number; editable: boolean; onsaved: (days: number) => void } = $props();

	let value = $state(String(days));
	let invalid = $state(false);
	let busy = $state(false);
	let failed = $state(false);

	// The input follows a days value that changed from outside, until the person types.
	let typed = $state(false);
	$effect(() => {
		if (!typed) value = String(days);
	});

	async function save(e: SubmitEvent) {
		e.preventDefault();
		const n = parseSplitDays(value);
		if (n === null) {
			invalid = true;
			return;
		}
		invalid = false;
		busy = true;
		failed = false;
		try {
			const answer = await api.put<{ days: number }>('/settings/up-next', { days: n });
			toasts.push(t('watch.split.saved'), 'info');
			onsaved(answer?.days ?? n);
		} catch (err) {
			failed = true;
			toasts.push(t('watch.split.failed', { days }), 'fail', { body: message(err) });
		} finally {
			busy = false;
		}
	}
</script>

{#if editable}
	<form class="split" onsubmit={save} data-testid="watch-split">
		<Field id="watch-split-days" label={t('watch.split.days')} error={invalid ? t('watch.split.invalid') : failed ? t('watch.split.failed', { days }) : undefined}>
			<input
				id="watch-split-days"
				class="input"
				type="number"
				min="1"
				max="3650"
				step="1"
				inputmode="numeric"
				{value}
				oninput={(e) => {
					value = e.currentTarget.value;
					typed = true;
				}}
				data-testid="watch-split-days"
			/>
		</Field>
		<Button type="submit" variant="primary" size="sm" busy={busy} data-testid="watch-split-save">{t('watch.split.save')}</Button>
	</form>
{:else}
	<p class="readonly" data-testid="watch-split-readonly">{tn('watch.split.readOnly', days)}</p>
{/if}

<style>
	.split { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px; }
	.split :global(.field) { flex: 1; min-width: 140px; }
	.input { width: 100%; }
	.readonly { color: var(--text-muted); font: var(--t-subhead); line-height: 1.4; text-wrap: pretty; }
</style>
