<script lang="ts" module>
	import type { IconName } from './Icon.svelte';
	export type MenuItem =
		| { kind?: 'item'; label: string; icon?: IconName; href?: string; onselect?: () => void; destructive?: boolean; disabled?: boolean; checked?: boolean; hint?: string; sub?: string; /** A switch at the row's end that flips on select; the menu stays open so the move shows. */ switch?: boolean; testid?: string }
		| { kind: 'separator' }
		| { kind: 'heading'; label: string };
</script>

<script lang="ts">
	// A menu with keyboard navigation, built on Popover. On a phone its entries open as a sheet.
	import { MediaQuery } from 'svelte/reactivity';
	import MenuSheet from './MenuSheet.svelte';
	import Icon from './Icon.svelte';
	import Popover from './Popover.svelte';
	import type { Snippet } from 'svelte';

	let {
		label,
		title,
		sub,
		short,
		items,
		icon,
		text,
		trigger,
		variant = 'icon',
		raised = false,
		hue,
		size,
		align = 'end',
		placement = 'below',
		width = 220,
		open = $bindable(false),
		tabindex,
		portal = true,
		panelClass = '',
		head
	}: {
		label: string;
		/** The heading of the sheet on a phone, the label without it. */
		title?: string;
		/** A quiet line under that heading. */
		sub?: string;
		/** The one word under the icon in a group with labels. */
		short?: string;
		items: MenuItem[];
		icon?: IconName;
		text?: string;
		trigger?: Snippet;
		variant?: 'icon' | 'button' | 'row';
		/** The icon form with the field of a small round button. */
		raised?: boolean;
		/** Colours the button form like a soft button of that meaning. */
		hue?: 'get' | 'ok' | 'info' | 'wait' | 'soon' | 'fail';
		size?: 'sm' | 'md';
		align?: 'start' | 'end';
		placement?: 'below' | 'above';
		width?: number;
		open?: boolean;
		tabindex?: number;
		/** Moves the menu to the page's top level so a clipping or blurred parent cannot cut it off. */
		portal?: boolean;
		/** Extra class on the panel, for a surface that needs a denser menu. */
		panelClass?: string;
		/** Facts shown above the entries, such as who asked and how the last search went. */
		head?: Snippet;
	} = $props();

	// A menu drawn in place, as in a sample, never becomes a sheet.
	const small = new MediaQuery('max-width: 767px');
	const asSheet = $derived(small.current && portal);

	// A choice shows a round check on every entry, as in the filter and in the sheet.
	const choice = $derived(items.some((i) => 'checked' in i && i.checked !== undefined));

	// Set when the menu opens with ArrowUp so focus lands on the last entry.
	let startAtEnd = false;
	let pop = $state<ReturnType<typeof Popover>>();

	// Focus the checked entry if there is one, so a radio menu opens on the current value.
	function focusFirst(panel: HTMLElement) {
		const list = entries(panel);
		const first = startAtEnd ? list[list.length - 1] : (list.find((e) => e.getAttribute('aria-checked') === 'true') ?? list[0]);
		startAtEnd = false;
		first?.focus({ preventScroll: true });
	}
	function triggerKey(e: KeyboardEvent) {
		if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
		e.preventDefault();
		const panel = document.getElementById((e.currentTarget as HTMLElement).getAttribute('aria-controls') ?? '');
		if (open && panel) {
			const list = entries(panel);
			(e.key === 'ArrowUp' ? list[list.length - 1] : list[0])?.focus({ preventScroll: true });
			return;
		}
		startAtEnd = e.key === 'ArrowUp';
		open = true;
	}
	// Arrow keys wrap around; Tab closes the menu.
	function nav(e: KeyboardEvent) {
		const panel = e.currentTarget as HTMLElement;
		const list = entries(panel);
		const i = list.indexOf(document.activeElement as HTMLElement);
		let to = -1;
		if (e.key === 'ArrowDown') to = (i + 1) % list.length;
		else if (e.key === 'ArrowUp') to = (i - 1 + list.length) % list.length;
		else if (e.key === 'Home') to = 0;
		else if (e.key === 'End') to = list.length - 1;
		// Focus goes back to the menu button first, so Tab moves on from there and not from the top of the page.
		else if (e.key === 'Tab') pop?.close();
		if (to >= 0) {
			e.preventDefault();
			list[to]?.focus({ preventScroll: true });
		}
	}
	function pick(item: Extract<MenuItem, { label: string; kind?: 'item' }>, close: () => void) {
		if (item.disabled) return;
		if (item.switch === undefined) close();
		item.onselect?.();
	}

	// Disabled entries are skipped so keys never land on them.
	function entries(panel: HTMLElement) {
		return [...panel.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])')];
	}
</script>

<Popover bind:this={pop} {label} {short} icon={icon ?? (variant === 'icon' ? 'more' : undefined)} {text} {trigger} {variant} {raised} {hue} {size} {align} {placement} {width} {tabindex} {portal} {panelClass} bind:open haspopup="menu" panelRole="none" onopen={focusFirst} ontriggerkey={triggerKey} sheet={asSheet ? sheet : undefined}>
	{#snippet children(close)}
		{#if head}<div class="head">{@render head()}</div>{/if}
		<div class="ui-menu" role="menu" aria-label={label} tabindex="-1" onkeydown={nav}>
			{#each items as item, i (i)}
				{#if item.kind === 'separator'}
					<div class="sep" role="separator"></div>
				{:else if item.kind === 'heading'}
					<div class="heading" role="presentation">{item.label}</div>
				{:else if item.href && !item.disabled}
					<a class="item" class:danger={item.destructive} role="menuitem" tabindex="-1" href={item.href} onclick={() => pick(item, close)}>
						{#if choice}<span class="mark" aria-hidden="true"></span>{/if}{#if item.icon || !choice}<span class="ic">{#if item.icon}<Icon name={item.icon} size={18} />{/if}</span>{/if}<span class="grow">{item.label}{#if item.sub}<small class="sub">{item.sub}</small>{/if}</span>{#if item.hint}<kbd>{item.hint}</kbd>{/if}
					</a>
				{:else}
					<button
						class="item"
						class:danger={item.destructive}
						type="button"
						role={item.switch !== undefined ? 'menuitemcheckbox' : item.checked === undefined ? 'menuitem' : 'menuitemradio'}
						aria-checked={item.switch !== undefined ? item.switch : item.checked === undefined ? undefined : item.checked}
						data-testid={item.testid}
						aria-disabled={item.disabled || undefined}
						tabindex="-1"
						onclick={() => pick(item, close)}
					>
						{#if choice}<span class="mark" class:plain={item.switch !== undefined} aria-hidden="true">{#if item.checked}<Icon name="check" size={12} />{/if}</span>{/if}{#if item.icon || !choice || item.switch !== undefined}<span class="ic">{#if item.icon}<Icon name={item.icon} size={18} />{/if}</span>{/if}<span class="grow">{item.label}{#if item.sub}<small class="sub">{item.sub}</small>{/if}</span>{#if item.hint}<kbd>{item.hint}</kbd>{/if}{#if item.switch !== undefined}<span class="sw" class:on={item.switch} aria-hidden="true"><i></i></span>{/if}
					</button>
				{/if}
			{/each}
		</div>
	{/snippet}
</Popover>

{#snippet sheet()}<MenuSheet bind:open title={title ?? label} {sub} {items} {head} />{/snippet}

<style>
	/* A menu with a facts block: icons, the person's picture and text all sit on one 20px column and one left edge. */
	:global(.panel.meta) .ic { width: 1.25rem; }
	:global(.panel.meta) .ic :global(svg) { width: 1.25rem; height: 1.25rem; }
	:global(.panel.meta) .item { gap: .75rem; min-height: 2.5rem; }
	.sw { flex: none; position: relative; width: 2.5rem; height: 1.5rem; margin-inline-start: .25rem; border-radius: var(--r-pill); background: var(--control-edge); transition: background var(--dur-fast) var(--ease-out); }
	.sw i { position: absolute; inset-block-start: .1875rem; inset-inline-start: .1875rem; width: 1.125rem; height: 1.125rem; border-radius: 50%; background: #fff; transition: inset-inline-start var(--dur-fast) var(--ease-out); box-shadow: 0 1px .125rem rgb(0 0 0 / .3); }
	.sw.on { background: var(--ok-fill); }
	.sw.on i { inset-inline-start: 1.1875rem; }
	.ui-menu { display: flex; flex-direction: column; outline: none; }
	/* One inset (the panel's own padding) for rows, headings and dividers, so text, highlight and lines share one edge. */
	.item { display: flex; align-items: center; gap: .625rem; width: 100%; min-height: 2.25rem; padding-inline: .625rem; border-radius: var(--r-btn); color: var(--text); font: 500 .875rem/1.25 var(--font-ui); text-align: start; }
	.item:hover, .item:focus-visible { background: var(--ctl-track); outline: none; box-shadow: none; }
	.item:focus-visible { box-shadow: inset 0 0 0 2px var(--control-edge); }
	/* A checked row reads heavier; a switch row keeps its own weight. */
	.item[aria-checked='true']:not(:has(.sw)) { font-weight: 600; background: var(--ctl-selected); }
	@media (hover: hover) { .item[aria-checked='true']:not(:has(.sw)):hover { background: var(--ctl-selected-hover); } }
	.item[aria-disabled='true'] { color: var(--ctl-disabled); cursor: not-allowed; }
	.danger { color: var(--fail-text); }
	.danger:hover, .danger:focus-visible { background: var(--fail-soft); }
	.ic { width: 1.125rem; display: grid; place-items: center; color: var(--text-muted); flex: none; }
	.ic :global(svg) { width: 1.125rem; height: 1.125rem; }
	.mark { display: grid; flex: none; place-items: center; width: 1.125rem; height: 1.125rem; border: 1px solid var(--control-edge); border-radius: 50%; }
	.item[aria-checked='true'] .mark { border-color: var(--ctl-bright); background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	/* A switch row keeps the column of the checks, but draws no circle of its own. */
	.item .mark.plain { border-color: transparent; background: none; }
	.danger .ic { color: inherit; }
	/* Long labels wrap onto a second line instead of being cut. */
	.grow { flex: 1; min-width: 0; padding-block: .25rem; overflow-wrap: break-word; }
	.sep { height: 1px; margin-block: .375rem; background: var(--line); }
	/* Starts on the line of the checks and icons, as in the filter. */
	.heading { padding: .75rem .625rem .25rem; color: var(--text-muted); font: 600 .75rem/1.3 var(--font-ui); }
	kbd { color: var(--text-muted); font: var(--t-footnote); }
	/* Minimum touch target size. */
	@media (pointer: coarse) { .item { min-height: 2.75rem; } }
	/* A second line under an item's name, such as an order's season and episode counts. */
	.sub { display: block; margin-top: .125rem; color: var(--text-muted); font: 400 .75rem/1.3 var(--font-ui); }
</style>
