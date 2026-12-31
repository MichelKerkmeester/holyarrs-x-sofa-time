<script lang="ts">
	// The file sheet in the shared alternative form: a featured icon, one large
	// drop zone that holds its own hint, and the choose action under it. The
	// facts and words are the present ones; only the form changes. With `inline`
	// the body stands in a bordered box in the flow instead of a sheet over the page.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { sofaUploadError, uploadSofaTime, SOFA_TIME_MAX_BYTES, type SofaUpload } from '#lib/historyimport/historyimport.ts';

	let {
		open = $bindable(false),
		limitBytes = SOFA_TIME_MAX_BYTES,
		onuploaded,
		onclose,
		inline = false
	}: {
		open?: boolean;
		limitBytes?: number;
		onuploaded: (answer: SofaUpload) => void;
		onclose: () => void;
		inline?: boolean;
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

{#snippet body()}
	<div class="body">
		<p class="lead">{t('historyimport.file.lead')}</p>

		<button
			type="button"
			aria-disabled={busy}
			class="drop"
			class:over
			class:busy
			ondragover={(e) => ((e.preventDefault(), (over = true)))}
			ondragleave={() => (over = false)}
			ondrop={(e) => ((e.preventDefault(), (over = false), take(e.dataTransfer?.files?.[0])))}
			onclick={() => !busy && fileInput?.click()}
			data-testid="hi-file-drop"
		>
			<span class="feat" aria-hidden="true"><Icon name="upload" size={22} /></span>
			<span class="dt" data-testid={busy ? 'hi-file-reading' : undefined} role={busy ? 'status' : undefined}
				>{busy ? t('historyimport.file.reading') : t('historyimport.file.drop')}</span
			>
			<span class="seen">{t('historyimport.file.seen')}</span>
		</button>
		<input bind:this={fileInput} type="file" hidden accept=".zip,application/zip" onchange={(e) => take(e.currentTarget.files?.[0])} data-testid="hi-file-input" />

		{#if error}<p class="error" role="alert" data-testid="hi-file-error">{error}</p>{/if}

		<div class="actions">
			<Button variant="secondary" onclick={close}>{t('historyimport.file.cancel')}</Button>
			<Button variant="primary" busy={busy} disabled={busy} onclick={() => fileInput?.click()} data-testid="hi-file-choose">{t('historyimport.file.choose')}</Button>
		</div>
	</div>
{/snippet}

{#if inline}
	<section class="inline" aria-label={t('historyimport.file.title')}>
		<h2 class="ititle">{t('historyimport.file.title')}</h2>
		{@render body()}
	</section>
{:else}
	<Sheet bind:open title={t('historyimport.file.title')} placement="auto" size="sm" onclose={close}>
		{@render body()}
	</Sheet>
{/if}

<style>
	.body :global(.ui-btn) { min-block-size: var(--tap); max-inline-size: 100%; white-space: normal; }
	.body { display: grid; gap: var(--s-3); padding: var(--s-2) 0; }
	.lead { margin: 0; color: var(--text-muted); font: var(--t-body); }
	.drop { display: grid; justify-items: center; gap: var(--s-2); padding: var(--s-6) var(--s-4); border: calc(var(--border-w) * 1.5) dashed var(--line-strong); border-radius: var(--r-card); background: var(--surface-2); text-align: center; cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.drop:focus-visible { box-shadow: var(--focus-ring); }
	.drop.over { border-color: var(--accent); background: var(--accent-soft); }
	.drop.busy { cursor: default; opacity: var(--disabled-opacity); }
	.feat { display: grid; place-items: center; width: var(--s-10); height: var(--s-10); border-radius: 50%; background: var(--accent-soft); color: var(--accent-text); }
	.dt { color: var(--text); font: var(--t-headline); }
	.seen { max-width: 46ch; color: var(--text-muted); font: var(--t-footnote); }
	.error { margin: 0; color: var(--fail-text); font: var(--t-callout); }
	.actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--s-2); margin-top: var(--s-2); }
	.inline { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); padding: var(--s-4); }
	.ititle { margin: 0 0 var(--s-2); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	@media (max-width: 767px) {
		.actions :global(.ui-btn) { flex: 1; }
	}
</style>
