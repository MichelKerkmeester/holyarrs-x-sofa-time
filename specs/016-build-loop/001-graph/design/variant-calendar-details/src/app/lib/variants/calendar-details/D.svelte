<script lang="ts">
	// Form D, split answer: on a wide sheet the facts stand in one column and the
	// answer, the status headline with the actions stacked under it, in its own
	// column at the end edge. On a phone the answer column comes first. On a row
	// the status cell becomes a narrow end block that stacks the words over the
	// action.
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { CalendarDetailsProps } from './types.ts';
	import { lineModel, sheetModel, runDownload, runKeep, runSearch } from './actions.ts';
	import StatusIcon from './StatusIcon.svelte';
	import Facts from './Facts.svelte';
	import Art from './Art.svelte';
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
		<div class="facts-col">
			<Art e={g.lead} />
			<Facts {g} {today} {look} />
		</div>
		<div class="answer">
			<p class="headline" data-testid="cal-window-status" data-status={sheet?.key}>
				<StatusIcon name={sheet?.icon ?? ''} size={18} />
				<span>{sheet?.words}</span>
			</p>
			<div class="acts">
				{#each sheet?.actions ?? [] as a (a.id)}
					{#if a.id === 'close'}
						<Button variant="plain" full onclick={() => (open = false)}>{a.label}</Button>
					{:else if a.href}
						<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
							<Button variant={a.main ? 'primary' : 'secondary'} full icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
						</span>
					{:else}
						<Button variant={a.main ? 'primary' : 'secondary'} full icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} aria-label={a.aria}>{a.label}</Button>
					{/if}
				{/each}
			</div>
		</div>
	</div>
{/snippet}

{#if face === 'line' && line}
	<span class="ln d-{place}" data-testid="cal-status" data-status={line.key}>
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
		<SheetBox title={sheet.title} size="lg">{@render body()}</SheetBox>
	{:else}
		<Sheet bind:open title={sheet.title} size="lg">{@render body()}</Sheet>
	{/if}
{/if}

<style>
	/* The line: a narrow end block, the words over the action, apart by a hairline. */
	.ln { display: inline-flex; flex-direction: column; align-items: flex-end; gap: var(--s-1); min-width: 0; max-width: 100%; border-inline-start: var(--border-w) solid var(--line); padding-inline-start: var(--s-3); }
	.words { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; color: var(--text); font: var(--t-footnote); font-weight: 600; line-height: 18px; text-align: end; }
	.words :global(svg) { flex: none; color: var(--text-faint); }
	.ln[data-status='upcoming'] .words :global(svg) { color: var(--accent-text); }
	.txt { min-width: 0; }
	.short { display: none; }
	.btns { display: inline-flex; flex-direction: column; align-items: flex-end; gap: var(--s-1); }
	.lbl-short { display: none; }
	.lnk { display: contents; }
	/* A tile and the agenda panel give the line the whole width, as the present line does. */
	.d-card { display: flex; width: 100%; align-items: flex-start; border-inline-start: 0; padding-inline-start: 0; }
	.d-card .words { text-align: start; }
	.d-card .btns { align-items: flex-start; }
	.d-agenda { display: flex; width: 100%; align-items: flex-start; }
	.d-agenda .words { text-align: start; }
	.d-agenda .btns { align-items: flex-start; }
	@container (max-width: 640px) {
		/* Narrow rows and tiles shrink their buttons, as the present line does. */
		.d-row .btns :global(.ui-btn), .d-card .btns :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: var(--s-1); padding-inline: var(--s-2); }
		.d-row { align-items: stretch; border-inline-start: 0; border-block-start: var(--border-w) solid var(--line); padding-inline-start: 0; padding-block-start: var(--s-2); }
		.d-row .words { text-align: start; }
		.d-row .btns { flex-direction: row; align-items: center; flex-wrap: wrap; }
		.d-row .btns :global([data-testid='cal-keep']) { display: none; }
		.d-row .lbl-long { display: none; }
		.d-row .lbl-short { display: inline; }
		.d-card .long { display: none; }
		.d-card .short { display: inline; }
		.d-card .lbl-long { display: none; }
		.d-card .lbl-short { display: inline; }
	}

	/* The sheet: facts in one column, the answer in its own column at the end edge. */
	.win { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: var(--s-5); align-items: start; }
	.facts-col { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; }
	.answer { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; border-inline-start: var(--border-w) solid var(--line); padding-inline-start: var(--s-5); }
	.headline { display: flex; align-items: center; gap: var(--s-2); margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); text-wrap-style: balance; }
	.headline :global(svg) { flex: none; color: var(--text-faint); }
	.headline[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.acts { display: flex; flex-direction: column; gap: var(--s-2); }
	.lnk { display: contents; }
	/* A phone stacks the answer first, over the facts. */
	@media (max-width: 767px) {
		.win { grid-template-columns: minmax(0, 1fr); }
		.answer { order: -1; border-inline-start: 0; border-block-end: var(--border-w) solid var(--line); padding-inline-start: 0; padding-block-end: var(--s-4); }
	}
</style>
