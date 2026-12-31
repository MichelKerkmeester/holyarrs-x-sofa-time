<script lang="ts">
	// The file sheet: a drop zone and a choose button, the upload, and a plain error when the file cannot be used.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { sofaUploadError, uploadSofaTime, type SofaUpload } from './historyimport.ts';

	let {
		limitBytes,
		onuploaded,
		onclose
	}: {
		limitBytes: number;
		onuploaded: (answer: SofaUpload) => void;
		onclose: () => void;
	} = $props();

	let busy = $state(false);
	let error = $state('');
	let over = $state(false);
	let fileInput: HTMLInputElement | undefined = $state();
	let abort: AbortController | null = null;

	// One file at a time. An oversized file is refused here, before any request.
	async function take(file: File | undefined) {
		if (!file || busy) return;
		error = '';
		if (file.size > limitBytes) {
			error = t('historyimport.file.tooLarge');
			if (fileInput) fileInput.value = '';
			return;
		}
		busy = true;
		abort = new AbortController();
		try {
			onuploaded(await uploadSofaTime(file, abort.signal));
		} catch (e) {
			if (abort?.signal.aborted) return;
			error = e instanceof ApiError ? t(sofaUploadError(e.status)) : t('historyimport.file.offline');
		} finally {
			busy = false;
			abort = null;
			// The same file can be chosen again after an error.
			if (fileInput) fileInput.value = '';
		}
	}

	function close() {
		abort?.abort();
		onclose();
	}
</script>

<!-- The page mounts this sheet only on the file step, so it opens with the step and a successful upload unmounts it. -->
<Sheet open={true} title={t('historyimport.file.title')} placement="auto" size="sm" onclose={close}>
	<!-- A file dropped beside the zone must not make the browser leave the page. -->
	<div class="body" ondragover={(e) => e.preventDefault()} ondrop={(e) => e.preventDefault()}>
		<p class="lead wide">{t('historyimport.file.lead')}</p>
		<p class="lead short">{t('historyimport.file.leadShort')}</p>

		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="drop"
			class:over
			class:busy
			ondragover={(e) => ((e.preventDefault(), (over = true)))}
			ondragleave={() => (over = false)}
			ondrop={(e) => ((e.preventDefault(), (over = false), take(e.dataTransfer?.files?.[0])))}
			onclick={() => !busy && fileInput?.click()}
			data-testid="hi-file-drop"
		>
			<Icon name="upload" size={28} />
			<span class="dt wide">{t('historyimport.file.drop')}</span>
			<span class="dt short">{t('historyimport.file.dropShort')}</span>
		</div>
		<input bind:this={fileInput} type="file" hidden accept=".zip,application/zip" onchange={(e) => take(e.currentTarget.files?.[0])} data-testid="hi-file-input" />

		<p class="seen wide">{t('historyimport.file.seen')}</p>
		<p class="seen short">{t('historyimport.file.seenShort')}</p>

		{#if busy}<p class="reading" role="status" data-testid="hi-file-reading">{t('historyimport.file.reading')}</p>{/if}
		{#if error}<p class="error" role="alert" data-testid="hi-file-error">{error}</p>{/if}

		<div class="actions">
			<Button variant="secondary" onclick={close}>{t('historyimport.file.cancel')}</Button>
			<Button variant="primary" busy={busy} disabled={busy} onclick={() => fileInput?.click()} data-testid="hi-file-choose">{t('historyimport.file.choose')}</Button>
		</div>
	</div>
</Sheet>

<style>
	.body { display: grid; gap: var(--s-3); padding: var(--s-2) 0; }
	.lead { margin: 0; color: var(--text-muted); font: var(--t-body); }
	.short { display: none; }
	.drop { display: grid; justify-items: center; gap: var(--s-2); padding: var(--s-6) var(--s-4); border: 1.5px dashed var(--line-strong); border-radius: var(--r-card); background: var(--surface-2); text-align: center; cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.drop.over { border-color: color-mix(in srgb, var(--text) 35%, transparent); background: color-mix(in srgb, var(--text) 10%, transparent); }
	.drop.busy { cursor: default; opacity: var(--disabled-opacity); }
	.drop :global(svg) { color: var(--text-muted); }
	.dt { color: var(--text); font: var(--t-callout); }
	.seen { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.reading { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.error { margin: 0; color: var(--fail-text); font: var(--t-callout); }
	.actions { display: flex; justify-content: flex-end; gap: var(--s-2); margin-top: var(--s-2); }
	@media (max-width: 767px) {
		.wide { display: none; }
		.short { display: block; }
		.actions :global(.ui-btn) { flex: 1; }
	}
</style>
