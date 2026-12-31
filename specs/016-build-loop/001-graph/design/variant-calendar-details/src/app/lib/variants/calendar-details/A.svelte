<script lang="ts">
	// Form A, promise headline: the status sentence is the headline of the answer.
	// In the sheet it stands directly under the title in large type, before the
	// picture; on a row it is the strong line of the status cell, with quiet
	// actions beside it and no red on any row.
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
		<p class="headline" data-testid="cal-window-status" data-status={sheet?.key}>
			<StatusIcon name={sheet?.icon ?? ''} size={18} />
			<span>{sheet?.words}</span>
		</p>
		<Art e={g.lead} />
		<Facts {g} {today} {look} />
	</div>
{/snippet}

{#snippet foot()}
	<div class="foot">
		{#each sheet?.actions ?? [] as a (a.id)}
			{#if a.id === 'close'}
				<Button variant="plain" onclick={() => (open = false)}>{a.label}</Button>
			{:else if a.href}
				<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
					<Button variant={a.main ? 'primary' : 'secondary'} class={a.main ? 'main' : ''} icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
				</span>
			{:else}
				<Button variant={a.main ? 'primary' : 'secondary'} class={a.main ? 'main' : ''} icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} aria-label={a.aria}>{a.label}</Button>
			{/if}
		{/each}
	</div>
{/snippet}

{#if face === 'line' && line}
	<span class="ln a-{place}" data-testid="cal-status" data-status={line.key}>
		<span class="words">
			<StatusIcon name={line.icon} />
			<span class="txt long">{line.words}</span>
			<span class="txt short">{line.short}</span>
		</span>
		<span class="btns">
			{#each line.actions as a (a.id)}
				{#if a.href}
					<span class="lnk" data-testid={a.id === 'add' ? 'cal-add' : 'cal-ask'}>
						<Button variant="secondary" size="sm" icon={a.icon} href={a.href} aria-label={a.aria}>{a.label}</Button>
					</span>
				{:else}
					<Button variant={a.main ? 'secondary' : 'plain'} size="sm" icon={a.icon} busy={busy === a.id} disabled={!!busy} onclick={() => runLine(a.id)} data-testid={a.id === 'download' ? 'cal-download' : a.id === 'keep' ? 'cal-keep' : undefined} aria-label={a.aria}>
						<span class="lbl-long">{a.label}</span><span class="lbl-short">{a.short}</span>
					</Button>
				{/if}
			{/each}
		</span>
	</span>
{:else if sheet}
	{#if inline}
		<SheetBox title={sheet.title} footer={foot}>{@render body()}</SheetBox>
	{:else}
		<Sheet bind:open title={sheet.title} size="md" footer={foot}>{@render body()}</Sheet>
	{/if}
{/if}

<style>
	/* The line: the words carry the weight, the actions stay quiet. */
	.ln { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; max-width: 100%; }
	.words { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; color: var(--text); font: var(--t-subhead); font-weight: 600; line-height: 18px; }
	.words :global(svg) { flex: none; color: var(--text-faint); }
	.ln[data-status='upcoming'] .words :global(svg) { color: var(--accent-text); }
	.txt { min-width: 0; }
	.short { display: none; }
	.btns { display: inline-flex; align-items: center; gap: var(--s-2); flex: none; }
	.lbl-short { display: none; }
	.lnk { display: contents; }
	/* A tile and the agenda panel give the line the whole width, as the present line does. */
	.a-card { display: flex; width: 100%; flex-direction: column; align-items: stretch; gap: var(--s-2); }
	.a-card .btns { flex-wrap: wrap; }
	.a-card .btns :global(.ui-btn) { width: 100%; }
	.a-agenda { display: flex; width: 100%; flex-direction: column; align-items: flex-start; gap: var(--s-2); }
	/* The agenda panel is narrow beside the month grid, so its actions stack under the words. */
	.a-agenda .btns { flex-direction: column; align-items: flex-start; gap: var(--s-1); }
	@container (max-width: 640px) {
		/* Narrow rows and tiles shrink their buttons, as the present line does. */
		.a-row .btns :global(.ui-btn), .a-card .btns :global(.ui-btn) { font: var(--t-footnote); font-weight: 600; gap: var(--s-1); padding-inline: var(--s-2); }
		.a-row { flex-wrap: wrap; }
		.a-row .words { flex: 1 1 auto; }
		.a-row .btns { flex: none; }
		.a-row .btns :global([data-testid='cal-keep']) { display: none; }
		.a-row .lbl-long { display: none; }
		.a-row .lbl-short { display: inline; }
		.a-card .long { display: none; }
		.a-card .short { display: inline; }
		.a-card .lbl-long { display: none; }
		.a-card .lbl-short { display: inline; }
	}

	/* The sheet: the promise first, in large type, then the picture and the facts. */
	.win { display: flex; flex-direction: column; gap: var(--s-4); }
	.headline { display: flex; align-items: center; gap: var(--s-2); margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); text-wrap-style: balance; }
	.headline :global(svg) { flex: none; color: var(--text-faint); }
	.headline[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.foot { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--s-2); width: 100%; }
	/* A phone keeps the main action on its own full row and shares the rest, so no button falls alone. */
	@media (max-width: 600px) {
		.foot :global(.ui-btn) { flex: 1 1 auto; }
		.foot :global(.main) { order: -1; flex: 1 1 100%; }
	}
</style>
