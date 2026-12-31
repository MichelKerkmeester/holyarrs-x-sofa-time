<script lang="ts">
	// Variant D: the sheet. A quiet bar with the count rests at the page end;
	// pressing it opens the app's own sheet over the page, which lists the
	// dropped shows with Bring back. The page keeps its place behind the
	// sheet, and the dropped shows wait behind one press. The drop stays in
	// the dots menu. On the part page the open form is drawn inline instead,
	// so no picture shows a sheet over the page: three states draw the whole
	// panel, the rest draw the rows alone as a fragment.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import DroppedRow from './DroppedRow.svelte';
	import type { DroppedShowsProps } from './types.ts';

	let props: DroppedShowsProps = $props();
	const drop = $derived(props.home === 'drop' ? props : null);
	const section = $derived(props.home === 'section' ? props : null);

	// The sheet follows the page's open state; the page reads the list when it
	// opens, so every open goes through the page's own toggle.
	let sheetOpen = $state(false);
	$effect(() => {
		sheetOpen = section?.open ?? false;
	});

	// A close the page did not ask for (Escape, the close button, the scrim)
	// toggles the page back; a close the page drove needs no answer.
	function closed() {
		if (section?.open) section.ontoggle();
	}
</script>

{#snippet content()}
	{#if section?.loading}
		<div class="rows" aria-hidden="true">
			{#each Array.from({ length: 3 }) as _, i (i)}
				<div class="sk-row">
					<span class="sk-pic"><Skeleton shape="poster" /></span>
					<span class="sk-main"><Skeleton lines={2} /></span>
				</div>
			{/each}
		</div>
	{:else if section?.failed}
		<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={section.onretry} />
	{:else}
		<div class="rows">
			{#each section?.titles ?? [] as title (title.tmdb_id || title.ref)}
				<DroppedRow {title} onback={section?.onback ?? (() => {})} />
			{/each}
		</div>
	{/if}
{/snippet}

{#if drop}
	<span class:dim={drop.dropping}>
		<DropMenu name={drop.name} busy={drop.dropping} ondrop={drop.ondrop} />
	</span>
{:else if section && section.count > 0}
	<section class="group" data-testid="dropped-section">
		{#if section.inline && section.open}
			<!-- Inline, the open form is the window itself: its own title row
				and close, so the page bar never repeats the words below it. -->
			{#if section.fragment}
				<div class="frag">{@render content()}</div>
			{:else}
				<div class="panel">
					<div class="panel-head">
						<p class="panel-title">{t('watch.dropped.heading', { n: section.count })}</p>
						<IconButton icon="x" size="sm" variant="tinted" tooltip={false} label={t('ui.sheet.close')} onclick={section.ontoggle} />
					</div>
					{@render content()}
				</div>
			{/if}
		{:else}
			<button type="button" class="ds-bar" aria-expanded={section.open} onclick={section.ontoggle} data-testid="dropped-fold">
				<span>{t('watch.dropped.heading', { n: section.count })}</span>
				<Icon name={section.open ? 'chevronUp' : 'chevronDown'} size={16} />
			</button>
			{#if !section.inline}
				<Sheet bind:open={sheetOpen} title={t('watch.dropped.heading', { n: section.count })} onclose={closed}>
					{@render content()}
				</Sheet>
			{/if}
		{/if}
	</section>
{/if}

<style>
	/* While the save runs the whole control waits, not only its item. */
	.dim {
		opacity: var(--disabled-opacity);
	}
	.group {
		margin-top: var(--s-6);
		min-width: 0;
	}
	/* The ds- prefix keeps clear of the app's global .bar progress rule. */
	.ds-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-2);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-3) var(--s-4);
		border-top: var(--border-w) solid var(--line);
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		text-align: start;
	}
	.ds-bar:hover {
		background: var(--surface-2);
	}
	.ds-bar :global(.icon) {
		color: var(--text-muted);
	}
	.panel {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		box-shadow: var(--shadow-lift);
		overflow: hidden;
		min-width: 0;
	}
	.panel-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4);
		border-bottom: var(--border-w) solid var(--line);
	}
	.panel-title {
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.frag {
		min-width: 0;
	}
	.rows {
		min-width: 0;
	}
	.rows > :global(* + *) {
		border-top: var(--border-w) solid var(--line);
	}
	.sk-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4);
	}
	.sk-pic {
		flex: none;
		width: var(--s-12);
	}
	.sk-main {
		flex: 1;
		min-width: 0;
	}
</style>
