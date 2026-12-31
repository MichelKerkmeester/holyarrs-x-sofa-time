<script lang="ts">
	// Form E, name on the picture: the sheet leads with the picture full width and
	// the title written on it over a scrim, with a glass close on the art. The
	// status sentence stands directly under the picture, then the facts, then the
	// actions as round buttons with their words under them, the one main action
	// filled. On a row the status mark sits in a small rounded tile with a round
	// action at the end, the same round language as the sheet.
	import Sheet from '#lib/ui/Sheet.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { entryArt } from '#lib/discover/calendar.ts';
	import type { CalendarDetailsProps } from './types.ts';
	import { lineModel, sheetModel, runDownload, runKeep, runSearch } from './actions.ts';
	import StatusIcon from './StatusIcon.svelte';
	import Facts from './Facts.svelte';
	import Art from './Art.svelte';
	import SheetBox from './SheetBox.svelte';

	let { g, today, face, place = 'row', named = false, allowKeep = true, look, open = $bindable(false), inline = false, onchanged }: CalendarDetailsProps = $props();

	const line = $derived(face === 'line' ? lineModel(g, today, place, named, allowKeep) : null);
	const sheet = $derived(face === 'sheet' ? sheetModel(g, today) : null);
	// The title is written on the picture; a date without a picture keeps it in flow.
	const hasArt = $derived(!!(g.lead.still || (g.lead.kind === 'album' ? g.lead.poster : entryArt(g.lead))));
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
		{#if hasArt}
			<div class="hero">
				<Art e={g.lead} class="eart" />
				<span class="scrim" aria-hidden="true"></span>
				<p class="htitle">{sheet?.title}</p>
				<span class="x">
					<IconButton icon="x" label={sheet?.actions.find((a) => a.id === 'close')?.label ?? ''} variant="glass" size="sm" tooltip={false} onclick={() => (open = false)} />
				</span>
			</div>
		{:else}
			<p class="htitle flow">{sheet?.title}</p>
		{/if}
		<p class="status" data-testid="cal-window-status" data-status={sheet?.key}>
			<StatusIcon name={sheet?.icon ?? ''} />
			<span>{sheet?.words}</span>
		</p>
		<Facts {g} {today} {look} />
		{#if sheet?.actions.some((a) => a.id !== 'close')}
			<div class="acts">
				{#each sheet.actions as a (a.id)}
					{#if a.id !== 'close'}
						<span class="rwrap" class:main={a.main} data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
							<IconButton icon={a.icon ?? 'arrowUpRight'} label={a.aria ?? a.label} variant={a.main ? 'filled' : 'tinted'} size="lg" tooltip={false} href={a.href} disabled={!!busy && !a.href} aria-busy={busy === a.id || undefined} onclick={a.href ? undefined : () => runSheet(a.id)} data-testid={a.id === 'search' ? 'cal-search' : undefined} />
							<span class="rword">{a.label}</span>
						</span>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
{/snippet}

{#if face === 'line' && line}
	<span class="ln e-{place}" data-testid="cal-status" data-status={line.key}>
		<span class="words">
			{#if line.icon}<span class="mark"><StatusIcon name={line.icon} /></span>{/if}
			<span class="txt long">{line.words}</span>
			<span class="txt short">{line.short}</span>
		</span>
		<span class="btns">
			{#each line.actions as a (a.id)}
				<span class="rwrap act-{a.id}" class:main={a.main} data-testid={a.id === 'add' ? 'cal-add' : a.id === 'ask' ? 'cal-ask' : undefined}>
					<IconButton icon={a.icon} label={a.aria} variant="tinted" size="lg" tooltip={false} href={a.href} disabled={!!busy && !a.href} aria-busy={busy === a.id || undefined} onclick={a.href ? undefined : () => runLine(a.id)} data-testid={a.id === 'download' ? 'cal-download' : a.id === 'keep' ? 'cal-keep' : undefined} />
					<span class="rword"><span class="lbl-long">{a.label}</span><span class="lbl-short">{a.short}</span></span>
				</span>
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
	/* The line: the mark in a small rounded tile, the words, a round action with its word under it. No red fill on a row. */
	.ln { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; max-width: 100%; }
	.mark { flex: none; display: grid; place-items: center; width: var(--s-8); height: var(--s-8); border-radius: var(--r-btn); background: var(--surface-2); }
	.mark :global(svg) { color: var(--text-faint); }
	.ln[data-status='upcoming'] .mark :global(svg) { color: var(--accent-text); }
	.words { display: inline-flex; align-items: center; min-width: 0; color: var(--text-muted); font: var(--t-footnote); line-height: 18px; }
	.txt { min-width: 0; }
	.short { display: none; }
	.btns { display: inline-flex; align-items: flex-start; gap: var(--s-2); flex: none; }
	.rwrap { display: inline-flex; flex-direction: column; align-items: center; gap: var(--s-1); }
	/* The main action keeps a red mark on a row; in the sheet the filled button keeps its own light mark. */
	.ln .rwrap.main :global(svg) { color: var(--accent-text); }
	.rword { max-width: calc(var(--tap) * 2 + var(--s-2)); text-align: center; color: var(--text-muted); font: var(--t-caption); line-height: 1.2; }
	.rwrap.main .rword { color: var(--text); font-weight: 600; }
	.lbl-short { display: none; }
	/* A tile and the agenda panel give the line the whole width, as the present line does. */
	.e-card { display: flex; width: 100%; flex-wrap: wrap; }
	.e-card .words { flex: 1 1 auto; }
	.e-card .btns { flex: 1 1 100%; justify-content: flex-start; margin-block-start: var(--s-1); }
	.e-agenda { display: flex; width: 100%; flex-wrap: wrap; }
	.e-agenda .words { flex: 1 1 auto; }
	/* The agenda panel is narrow beside the month grid, so the round actions wrap under the words. */
	.e-agenda .btns { flex: 1 1 100%; flex-wrap: wrap; row-gap: var(--s-2); justify-content: flex-start; margin-block-start: var(--s-1); }
	@container (max-width: 640px) {
		.e-row { flex-wrap: wrap; row-gap: var(--s-2); }
		.e-row .words { flex: 1 1 auto; }
		.e-row .act-keep { display: none; }
		.e-row .lbl-long { display: none; }
		.e-row .lbl-short { display: inline; }
		.e-card .long { display: none; }
		.e-card .short { display: inline; }
		.e-card .lbl-long { display: none; }
		.e-card .lbl-short { display: inline; }
	}

	/* The sheet: the picture with the name written on it, the promise under it, round actions with their words. */
	.win { display: flex; flex-direction: column; gap: var(--s-4); }
	.hero { position: relative; border-radius: var(--r-btn); overflow: hidden; }
	.hero :global(.eart) { display: block; }
	.scrim { position: absolute; inset-inline: 0; bottom: 0; height: 62%; background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-mid) 55%, transparent); pointer-events: none; }
	.htitle { position: absolute; inset-inline: var(--s-4); bottom: var(--s-3); margin: 0; color: var(--on-art); font: var(--t-title2); letter-spacing: var(--t-title2-track); text-wrap-style: balance; }
	.htitle.flow { position: static; color: var(--text); }
	.x { position: absolute; top: var(--s-2); inset-inline-end: var(--s-2); }
	.status { display: flex; align-items: center; gap: var(--s-2); margin: 0; color: var(--text); font: var(--t-subhead); font-weight: 700; }
	.status :global(svg) { flex: none; color: var(--text-faint); }
	.status[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.acts { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--s-4); }
	.acts .rwrap { display: inline-flex; flex-direction: column; align-items: center; gap: var(--s-1); }
	.acts .rword { max-width: calc(var(--tap) * 2 + var(--s-2)); text-align: center; color: var(--text-muted); font: var(--t-caption); line-height: 1.2; }
</style>
