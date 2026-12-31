<script lang="ts">
	// Form B, summary panel: the sheet leads with a calm identity block, then a
	// tinted panel that sums up the promise, with the one main action as a
	// full-width button under it. On a row the status sits in a small tinted pill
	// with a plain action beside it.
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import CalThumb from '#lib/discover/CalThumb.svelte';
	import type { CalendarDetailsProps } from './types.ts';
	import { lineModel, sheetModel, runDownload, runKeep, runSearch } from './actions.ts';
	import StatusIcon from './StatusIcon.svelte';
	import Facts from './Facts.svelte';
	import WhenLine from './WhenLine.svelte';
	import SheetBox from './SheetBox.svelte';

	let { g, today, face, place = 'row', named = false, allowKeep = true, look, open = $bindable(false), inline = false, onchanged }: CalendarDetailsProps = $props();

	const line = $derived(face === 'line' ? lineModel(g, today, place, named, allowKeep) : null);
	const sheet = $derived(face === 'sheet' ? sheetModel(g, today) : null);
	let busy = $state('');

	async function runLine(id: string) {
		if (busy) return;
		busy = id;
		try {
			if (id === 'download') await runDownload(g, today);
			else if (id === 'keep') await runKeep(g, today, onchanged);
		} finally {
			busy = '';
		}
	}
	async function runSheet(id: string) {
		if (busy) return;
		if (id === 'close') {
			open = false;
			return;
		}
		busy = id;
		try {
			if (id === 'search') await runSearch(g, today);
		} finally {
			busy = '';
		}
	}
</script>

{#snippet body()}
	<div class="win" data-testid="cal-window">
		<div class="id">
			<span class="thumb"><CalThumb e={g.lead} w={200} shape="poster" /></span>
			<div class="idtext">
				<p class="title">{sheet?.title}</p>
				<WhenLine {g} {today} {look} />
			</div>
		</div>
		<div class="panel" data-testid="cal-window-status" data-status={sheet?.key}>
			<StatusIcon name={sheet?.icon ?? ''} />
			<p class="words">{sheet?.words}</p>
		</div>
		{#each sheet?.actions ?? [] as a (a.id)}
			{#if a.main}
				{#if a.href}
					<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
						<Button variant="primary" size="lg" full icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
					</span>
				{:else}
					<Button variant="primary" size="lg" full icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} aria-label={a.aria}>{a.label}</Button>
				{/if}
			{/if}
		{/each}
		<Facts {g} {today} {look} showWhen={false} />
		{#each sheet?.actions ?? [] as a (a.id)}
			{#if !a.main}
				{#if a.id === 'close'}
					<Button variant="plain" class="row" icon={a.icon} onclick={() => (open = false)}>{a.label}</Button>
				{:else}
					<Button variant="plain" class="row" icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} aria-label={a.aria}>{a.label}</Button>
				{/if}
			{/if}
		{/each}
	</div>
{/snippet}

{#if face === 'line' && line}
	<span class="ln b-{place}" data-testid="cal-status" data-status={line.key}>
		<span class="pill">
			<StatusIcon name={line.icon} size={13} />
			<span class="txt long">{line.words}</span>
			<span class="txt short">{line.short}</span>
		</span>
		<span class="btns">
			{#each line.actions as a (a.id)}
				{#if a.href}
					<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : 'cal-ask'}>
						<Button variant="plain" size="sm" icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
					</span>
				{:else}
					<Button variant="plain" size="sm" icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runLine(a.id)} data-testid={a.id === 'download' ? 'cal-download' : a.id === 'keep' ? 'cal-keep' : undefined} aria-label={a.aria}>
						<span class="lbl-long">{a.label}</span><span class="lbl-short">{a.short}</span>
					</Button>
				{/if}
			{/each}
		</span>
	</span>
{:else if sheet}
	{#if inline}
		<SheetBox title={sheet.title} hideTitle>{@render body()}</SheetBox>
	{:else}
		<Sheet bind:open title={sheet.title} size="md" hideTitle>{@render body()}</Sheet>
	{/if}
{/if}

<style>
	/* The line: the words in a small tinted pill, the actions plain beside it. */
	.ln { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; max-width: 100%; }
	.pill { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; max-width: 100%; background: var(--surface-2); color: var(--text); min-height: var(--pill-h); padding: var(--pill-pad); border-radius: var(--pill-r); font: var(--pill-font); }
	.pill :global(svg) { flex: none; color: var(--text-faint); }
	.ln[data-status='upcoming'] .pill :global(svg) { color: var(--accent-text); }
	.txt { min-width: 0; }
	.short { display: none; }
	.btns { display: inline-flex; align-items: center; gap: var(--s-1); flex: none; }
	.lbl-short { display: none; }
	.lnk { display: contents; }
	/* A tile and the agenda panel give the line the whole width, as the present line does. */
	.b-card { display: flex; width: 100%; flex-direction: column; align-items: flex-start; gap: var(--s-2); }
	.b-card .btns { flex-wrap: wrap; }
	.b-card .btns :global(.ui-btn) { width: 100%; }
	.b-agenda { display: flex; width: 100%; flex-direction: column; align-items: flex-start; gap: var(--s-2); }
	/* The agenda panel is narrow beside the month grid, so its actions stack under the pill. */
	.b-agenda .btns { flex-direction: column; align-items: flex-start; }
	@container (max-width: 640px) {
		/* Narrow rows and tiles shrink their buttons, as the present line does. */
		.b-row .btns :global(.ui-btn), .b-card .btns :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: var(--s-1); padding-inline: var(--s-2); }
		.b-row { flex-wrap: wrap; }
		.b-row .pill { flex: 1 1 auto; }
		.b-row .btns { flex: none; }
		.b-row .btns :global([data-testid='cal-keep']) { display: none; }
		.b-row .lbl-long { display: none; }
		.b-row .lbl-short { display: inline; }
		.b-card .long { display: none; }
		.b-card .short { display: inline; }
		.b-card .lbl-long { display: none; }
		.b-card .lbl-short { display: inline; }
	}

	/* The sheet: identity block, tinted promise panel, one full-width main action, facts, quiet rows. */
	.win { display: flex; flex-direction: column; gap: var(--s-4); }
	.id { display: flex; align-items: center; gap: var(--s-4); min-width: 0; }
	.thumb { flex: none; display: block; width: var(--s-16); aspect-ratio: 2 / 3; border-radius: var(--r-btn); overflow: hidden; box-shadow: var(--shadow-card); }
	.idtext { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.title { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); text-wrap-style: balance; }
	.panel { display: flex; align-items: flex-start; gap: var(--s-3); padding: var(--s-4); border-radius: var(--r-panel); background: var(--surface-2); }
	.panel :global(svg) { flex: none; color: var(--text-faint); }
	.panel[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.words { margin: 0; min-width: 0; color: var(--text); font: var(--t-body); font-weight: 600; }
	.lnk { display: contents; }
	.win :global(.ui-btn.row) { justify-content: flex-start; width: 100%; color: var(--text-muted); }
	.win :global(.ui-btn.row:hover:not(:disabled)) { color: var(--text); }
</style>
