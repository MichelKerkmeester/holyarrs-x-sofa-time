<script lang="ts">
	// Form C, answer rows: the sheet is one plain list with no footer bar. The
	// identity row leads, the status row is the first answer row, then each safe
	// action as a plain row, and Close last after a hairline. On a row or tile the
	// status line becomes a mini row of the same language.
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
		<ul class="rows">
			<li class="id">
				<span class="thumb"><CalThumb e={g.lead} w={120} shape="poster" /></span>
				<span class="idtext">
					<span class="title">{sheet?.title}</span>
					<WhenLine {g} {today} {look} />
				</span>
			</li>
			<li class="status" data-testid="cal-window-status" data-status={sheet?.key}>
				<StatusIcon name={sheet?.icon ?? ''} />
				<p class="words">{sheet?.words}</p>
			</li>
			<li class="facts-row">
				<Facts {g} {today} {look} showWhen={false} />
			</li>
			{#each sheet?.actions ?? [] as a (a.id)}
				{#if a.id === 'close'}
					<li class="sep">
						<Button variant="plain" class="row" icon={a.icon} onclick={() => (open = false)}>{a.label}</Button>
					</li>
				{:else if a.href}
					<li>
						<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
							<Button variant="plain" class={a.main ? 'row main' : 'row'} icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
						</span>
					</li>
				{:else}
					<li>
						<Button variant="plain" class={a.main ? 'row main' : 'row'} icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} aria-label={a.aria}>{a.label}</Button>
					</li>
				{/if}
			{/each}
		</ul>
	</div>
{/snippet}

{#if face === 'line' && line}
	<span class="ln c-{place}" data-testid="cal-status" data-status={line.key}>
		<span class="words">
			<StatusIcon name={line.icon} />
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
	/* The line: a mini row of the same language, a hairline above quiet words and a plain action. */
	.ln { display: flex; align-items: center; gap: var(--s-3); min-width: 0; max-width: 100%; border-block-start: var(--border-w) solid var(--line); padding-block-start: var(--s-2); }
	.words { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; flex: 1 1 auto; color: var(--text-muted); font: var(--t-footnote); line-height: 18px; }
	.words :global(svg) { flex: none; color: var(--text-faint); }
	.ln[data-status='upcoming'] .words :global(svg) { color: var(--accent-text); }
	.txt { min-width: 0; }
	.short { display: none; }
	.btns { display: inline-flex; align-items: center; gap: var(--s-1); flex: none; }
	.lbl-short { display: none; }
	.lnk { display: contents; }
	/* A tile and the agenda panel give the line the whole width, as the present line does. */
	.c-card { display: flex; width: 100%; flex-wrap: wrap; }
	.c-card .words { flex: 1 1 100%; }
	.c-card .btns { flex-direction: column; align-items: stretch; }
	.c-card .btns :global(.ui-btn) { width: 100%; }
	.c-agenda { display: flex; width: 100%; flex-wrap: wrap; }
	.c-agenda .words { flex: 1 1 100%; }
	/* The agenda panel is narrow beside the month grid, so its actions stack under the words. */
	.c-agenda .btns { flex-direction: column; align-items: flex-start; }
	@container (max-width: 640px) {
		/* Narrow rows and tiles shrink their buttons, as the present line does. */
		.c-row .btns :global(.ui-btn), .c-card .btns :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: var(--s-1); padding-inline: var(--s-2); }
		.c-row { flex-wrap: wrap; row-gap: var(--s-2); }
		.c-row .btns :global([data-testid='cal-keep']) { display: none; }
		.c-row .lbl-long { display: none; }
		.c-row .lbl-short { display: inline; }
		.c-card .long { display: none; }
		.c-card .short { display: inline; }
		.c-card .lbl-long { display: none; }
		.c-card .lbl-short { display: inline; }
	}

	/* The sheet: one plain list, the promise as the first answer row, Close last. */
	.win { display: flex; flex-direction: column; gap: var(--s-4); }
	.rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.rows li { min-width: 0; }
	.rows li + li { border-block-start: var(--border-w) solid var(--line); }
	.id { display: flex; align-items: center; gap: var(--s-3); padding-block: var(--s-2); }
	.thumb { flex: none; display: block; width: var(--s-12); aspect-ratio: 2 / 3; border-radius: var(--r-btn); overflow: hidden; }
	.idtext { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.title { color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.status { display: flex; align-items: flex-start; gap: var(--s-3); padding-block: var(--s-3); }
	.status :global(svg) { flex: none; color: var(--text-faint); margin-top: var(--s-1); }
	.status[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.words { margin: 0; min-width: 0; color: var(--text); font: var(--t-body); font-weight: 600; }
	.facts-row { padding-block: var(--s-3); }
	.sep { margin-block-start: var(--s-2); }
	.lnk { display: contents; }
	.win :global(.ui-btn.row) { justify-content: flex-start; width: 100%; min-height: var(--tap); padding-inline: var(--s-2); color: var(--text); font: var(--t-body); }
	.win :global(.ui-btn.row.main) { font-weight: 600; }
	.win :global(.ui-btn.row.main svg) { color: var(--accent-text); }
	.sep :global(.ui-btn.row) { color: var(--text-muted); }
</style>
