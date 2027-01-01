<script lang="ts">
	// A menu on a phone: the same entries as rows of a sheet, with room for a thumb. Menu opens it by
	// itself on a small screen, so no caller picks a form. It looks like the sheet of the filter.
	import { noLabels } from './ControlGroup.svelte';
	import Icon from './Icon.svelte';
	import Sheet from './Sheet.svelte';
	import type { MenuItem } from './Menu.svelte';
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		sub,
		items,
		head
	}: {
		open?: boolean;
		/** What the entries are about, such as the name of a show. */
		title: string;
		/** A quiet line under the title, such as an episode. */
		sub?: string;
		items: MenuItem[];
		/** Facts above the entries. */
		head?: Snippet;
	} = $props();

	// The sheet can stand in a row of buttons with words under them. Its own buttons have none.
	noLabels();
	function pick(item: Extract<MenuItem, { label: string; kind?: 'item' }>) {
		if (item.disabled) return;
		if (item.switch === undefined) open = false;
		item.onselect?.();
	}
</script>

<div class="box" data-on="page">
	<Sheet layout="menu" bind:open {title} description={sub} placement="bottom">
		{#if head}<div class="head">{@render head()}</div>{/if}
		<div class="rows" role="group" aria-label={title} data-testid="menu-sheet">
			{#each items as item, i (i)}
				{#if item.kind === 'separator'}
					<hr />
				{:else if item.kind === 'heading'}
					<h3>{item.label}</h3>
				{:else}
					<svelte:element
						this={item.href && !item.disabled ? 'a' : 'button'}
						class="row"
						class:danger={item.destructive}
						href={item.disabled ? undefined : item.href}
						type={item.href ? undefined : 'button'}
						disabled={item.disabled || undefined}
						aria-pressed={item.switch ?? item.checked}
						data-testid={item.testid}
						role={item.href && !item.disabled ? 'link' : 'button'}
						onclick={() => pick(item)}
					>
						{#if item.icon}<Icon name={item.icon} size={20} />{/if}
						<span class="word">{item.label}{#if item.sub}<small>{item.sub}</small>{/if}</span>
						{#if item.hint}<span class="hint">{item.hint}</span>{/if}
						{#if item.switch !== undefined}<span class="sw" class:on={item.switch} aria-hidden="true"><i></i></span>{:else if item.checked !== undefined}<span class="mark" aria-hidden="true">{#if item.checked}<Icon name="check" size={14} />{/if}</span>{/if}
					</svelte:element>
				{/if}
			{/each}
		</div>
	</Sheet>
</div>

<style>
	/* The panel has one side space, and every row starts on one line. */
	.box { display: contents; }
	.head { padding: 0 1rem .75rem; }
	.rows { display: flex; flex-direction: column; }
	.row { display: flex; align-items: center; gap: .75rem; width: 100%; min-height: 3.25rem; padding: .5rem 1rem; border: 0; border-radius: var(--r-card); background: none; color: var(--ctl-ink); font: var(--t-body); font-weight: 500; text-align: start; text-decoration: none; cursor: pointer; }
	.row > :global(svg) { flex: none; width: 1.25rem; height: 1.25rem; color: var(--ctl-ink-soft); }
	@media (hover: hover) { .row:hover:not(:disabled) { background: var(--ctl-track); } }
	.row:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--ctl-ink); }
	.row:disabled { color: var(--ctl-disabled); cursor: not-allowed; }
	/* The word of a checked row reads heavier; a switch row keeps its own weight. */
	.row[aria-pressed='true']:has(.mark) { font-weight: 600; background: var(--ctl-selected); }
	@media (hover: hover) { .row[aria-pressed='true']:has(.mark):hover { background: var(--ctl-selected-hover); } }
	.danger, .danger > :global(svg) { color: var(--fail-text); }
	.word { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	small { display: block; color: var(--ctl-ink-soft); font: var(--t-footnote); }
	.hint { color: var(--ctl-ink-soft); font: var(--t-footnote); }
	.mark { display: grid; place-items: center; flex: none; width: 1.375rem; height: 1.375rem; border: 2px solid var(--control-edge); border-radius: 50%; }
	.mark > :global(svg) { width: .875rem; height: .875rem; }
	.row[aria-pressed='true'] .mark { border-color: var(--ctl-bright); background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	/* A switch row carries the same toggle as the menu on a wide screen, not a check. */
	.sw { flex: none; position: relative; width: 2.5rem; height: 1.5rem; border-radius: var(--r-pill); background: var(--control-edge); transition: background var(--dur-fast) var(--ease-out); }
	.sw i { position: absolute; inset-block-start: .1875rem; inset-inline-start: .1875rem; width: 1.125rem; height: 1.125rem; border-radius: 50%; background: var(--on-accent); transition: inset-inline-start var(--dur-fast) var(--ease-out); box-shadow: var(--ctl-drop); }
	.sw.on { background: var(--ok-fill); }
	.sw.on i { inset-inline-start: 1.1875rem; }
	hr { width: calc(100% - 2rem); height: 0; margin: .5rem 1rem; border: 0; border-top: 1px solid var(--line); }
	h3 { margin: 0; padding: .75rem 1rem .25rem; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; }
</style>
