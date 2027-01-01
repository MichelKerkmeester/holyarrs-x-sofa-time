<!-- Confirm sheet for deleting a title, with a dry-run preview of what will happen. -->
<script lang="ts">
	import { untrack } from 'svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { deleteSummary, type RemovePlan, deletedFilesNote } from './organise.ts';
	import { api, message, ApiError } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';

	let { open = $bindable(false), titleId, name, kind, ondone }: { open?: boolean; titleId: number; name: string; kind: 'movie' | 'show' | 'artist'; ondone?: (p: RemovePlan) => void } = $props();

	let files = $state(false);
	let never = $state(false);
	let plan = $state<RemovePlan | null>(null);
	let error = $state('');
	let previewing = $state(false);
	let busy = $state(false);
	// Counts previews so a slow older answer cannot overwrite a newer one.
	let ask = 0;

	const kindWord = $derived(t(`mediafiles.kind.${kind}`));

	// Each time the sheet opens it starts clean; untrack so edits inside do not rerun this.
	$effect(() => {
		if (!open) return;
		untrack(() => {
			files = false;
			never = false;
			plan = null;
			void planIt();
		});
	});

	async function planIt() {
		const n = ++ask;
		previewing = true;
		error = '';
		try {
			const p = await api.post<RemovePlan>(`/titles/${titleId}/delete`, { delete_files: files, never_add: never, apply: false });
			if (n === ask) plan = p;
		} catch (e) {
			if (n === ask) {
				plan = null;
				error = message(e);
			}
		} finally {
			if (n === ask) previewing = false;
		}
	}

	// Held files get an Undo that restores them from the holding folder.
	async function run() {
		busy = true;
		error = '';
		try {
			const p = await api.post<RemovePlan>(`/titles/${titleId}/delete`, { delete_files: files, never_add: never, apply: true });
			const held = p.held.filter((h) => !h.deleted).map((h) => h.file_id);
			const kept = deletedFilesNote(p);
			toasts.push(t('mediafiles.delete.deleted', { name }), 'ok',
				held.length ? { body: kept, ms: 10000, action: { label: t('mediafiles.delete.undo'), run: () => void api.post<{ results: { result: string }[] }>('/holding/restore', { ids: held }).then((r) => { const bad = r.results.find((x) => x.result !== 'restored'); if (bad) toasts.push(t('mediafiles.delete.restoreFailed'), 'fail', { body: bad.result }); else toasts.push(t('mediafiles.delete.restored', { name }), 'ok'); }, (e) => toasts.push(t('mediafiles.delete.restoreFailed'), 'fail', { body: message(e) })) } } : { body: kept });
			open = false;
			ondone?.(p);
		} catch (e) {
			error = message(e);
			if (e instanceof ApiError && e.body.plan) plan = e.body.plan as RemovePlan;
		} finally {
			busy = false;
		}
	}
	// Changing an option makes the preview stale.
	function flip(which: 'files' | 'never') {
		if (which === 'files') files = !files;
		else never = !never;
		void planIt();
	}
</script>

<Sheet bind:open title={t('mediafiles.delete.title', { name })} size="sm" danger testid="delete-sheet">
	<div class="ds">
		<div>
			<!-- Hands-off mode never deletes files, so the choice is not offered. -->
			{#if session.s.handsOff}<p class="ds-note" data-testid="hands-off-kept">{t('mediafiles.delete.handsOffKept')}</p>{:else}<button type="button" class="ds-row" disabled={busy} role="switch" aria-checked={files} onclick={() => flip('files')}>
				<span><b>{t('mediafiles.delete.alsoFiles')}</b><small>{t(plan?.delete_at_once ? 'mediafiles.delete.goneForGood' : 'mediafiles.delete.alsoFilesHint')}</small></span>
				<span class="ds-switch" class:on={files} aria-hidden="true"></span>
			</button>{/if}
			<button type="button" class="ds-row" disabled={busy} role="switch" aria-checked={never} onclick={() => flip('never')}>
				<span><b>{t('mediafiles.delete.never')}</b><small>{t('mediafiles.delete.neverHint')}</small></span>
				<span class="ds-switch" class:on={never} aria-hidden="true"></span>
			</button>
		</div>

		<section class="ds-plan" aria-live="polite" aria-busy={previewing} data-testid="delete-plan">
			<p class="ds-h">{t('mediafiles.delete.willHappen')}</p>
			{#if !plan && previewing}
				<div class="ds-skel"></div>
			{:else if plan}
				<ul>{#each deleteSummary(plan, kind) as line (line)}<li>{line}</li>{/each}</ul>
			{/if}
		</section>

		{#if error}<p class="ds-err" role="alert">{error}</p>{/if}
	</div>
	{#snippet footer()}
		<Button onclick={() => (open = false)}>{t('mediafiles.delete.cancel')}</Button>
		<Button variant="destructive" disabled={!plan || previewing} {busy} onclick={run}>
			{busy ? t('mediafiles.delete.deleting') : files ? t('mediafiles.delete.kindAndFiles', { kind: kindWord }) : t('mediafiles.delete.kind', { kind: kindWord })}
		</Button>
	{/snippet}
</Sheet>

<style>
	.ds { display: grid; gap: 1.25rem; grid-template-columns: minmax(0, 1fr); }
	.ds-row {
		display: flex; align-items: center; justify-content: space-between; gap: 1rem;
		width: 100%; min-height: var(--tap); padding: .75rem 0; border: 0;
		background: none; color: var(--text); text-align: start; cursor: pointer;
	}
	.ds-row:first-child { padding-block-start: 0; }
	.ds-row:last-child { padding-block-end: 0; }
	.ds-row + .ds-row { border-block-start: 1px solid var(--line); }
	.ds-row span:first-child { display: grid; gap: .125rem; min-width: 0; }
	.ds-row b, .ds-h { font: var(--t-body); font-weight: 600; }
	.ds-row small, .ds-note, .ds-plan ul { color: var(--text-muted); font: var(--t-callout); }
	.ds-switch {
		position: relative; flex: none; width: 2.5rem; height: 1.5rem; border-radius: var(--r-pill);
		background: var(--control-edge); transition: background var(--dur-fast) var(--ease-out);
	}
	.ds-switch::after {
		content: ''; position: absolute; inset-block-start: .1875rem; inset-inline-start: .1875rem;
		width: 1.125rem; height: 1.125rem; border-radius: 50%; background: var(--on-accent);
		box-shadow: var(--ctl-drop); transition: inset-inline-start var(--dur-fast) var(--ease-out);
	}
	.ds-switch.on { background: var(--fail-fill); }
	.ds-switch.on::after { inset-inline-start: 1.1875rem; }
	.ds-row:hover .ds-switch { box-shadow: 0 0 0 .25rem var(--ctl-track); }
	.ds-row:focus-visible { outline: none; }
	.ds-row:focus-visible .ds-switch { box-shadow: var(--focus-ring); }
	.ds-plan { padding: 1rem; border-radius: var(--r-card); background: var(--surface-2); }
	.ds-h { margin: 0 0 .375rem; }
	.ds-plan ul { display: grid; gap: .25rem; margin: 0; padding-inline-start: 1.125rem; list-style: disc; }
	.ds-skel { height: 2.75rem; border-radius: var(--r-btn); background: var(--ctl-track); }
	.ds-err { margin: 0; color: var(--fail-text); font: var(--t-callout); }
</style>
