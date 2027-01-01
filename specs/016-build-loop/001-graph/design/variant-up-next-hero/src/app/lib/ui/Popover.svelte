<script lang="ts">
	// Button that opens a floating panel placed to stay inside the viewport.
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';
	import { popIn, popOut } from '../core/transitions.ts';
	import { press } from '../core/motion.ts';
	import { placePanel, placeSide } from './popover-place.ts';
	import { hasLabels } from './ControlGroup.svelte';
	import './controls.css';

	let {
		label,
		short,
		icon,
		on = false,
		text,
		trigger,
		variant = 'icon',
		raised = false,
		hue,
		size = 'md',
		align = 'start',
		placement = 'below',
		open = $bindable(false),
		haspopup = 'dialog',
		panelRole = 'dialog',
		width = 240,
		children,
		onopen,
		ontriggerkey,
		tabindex,
		portal = false,
		panelClass = '',
		room = 0,
		beside,
		sheet
	}: {
		label: string;
		/** The one word under the icon in a group with labels. */
		short?: string;
		icon?: IconName;
		/** What the button stands for is set, so its icon is filled. */
		on?: boolean;
		text?: string;
		trigger?: Snippet;
		variant?: 'icon' | 'button' | 'row';
		/** Gives the icon form the field and the size of a small round button, for a row where it stands beside one. */
		raised?: boolean;
		/** Colours the button form like a soft button of that meaning. */
		hue?: 'get' | 'ok' | 'info' | 'wait' | 'soon' | 'fail';
		/** The size of the button form. */
		size?: 'sm' | 'md';
		align?: 'start' | 'end';
		placement?: 'below' | 'above';
		open?: boolean;
		haspopup?: 'dialog' | 'menu' | 'listbox';
		panelRole?: 'dialog' | 'menu' | 'none';
		width?: number;
		children: Snippet<[() => void]>;
		onopen?: (panel: HTMLElement) => void;
		ontriggerkey?: (e: KeyboardEvent) => void;
		tabindex?: number;
		/** Moves the panel to the page's top level so a clipping or blurred parent cannot cut it off. */
		portal?: boolean;
		panelClass?: string;
		/** The least height in px under or over the button. With less, as on a low screen, the panel opens beside the button and keeps its full height. */
		room?: number;
		/** Opens beside this element (a menu row) instead of under the button, top aligned to it. */
		beside?: () => HTMLElement | null | undefined;
		/** Takes the place of the panel, as on a phone. It closes by itself and gives the focus back. */
		sheet?: Snippet;
	} = $props();

	const id = $props.id();
	const labels = hasLabels();
	const stack = $derived(labels && variant === 'icon' && !trigger);

	let root = $state<HTMLElement>();
	let button = $state<HTMLButtonElement>();
	let panel = $state<HTMLElement>();
	let pos = $state('');
	let flip = $state(false);
	let originX = $state<'left' | 'right'>('left');

	const origin = $derived(`${(placement === 'below') !== flip ? 'top' : 'bottom'} ${originX}`);
	const inside = (n: Node | null) => !!n && (!!root?.contains(n) || !!panel?.contains(n));

	// Outside click and Escape close it; focus moves into the panel on the next tick.
	$effect(() => {
		if (!open || sheet) return;
		const outside = (e: PointerEvent) => {
			if (!inside(e.target as Node)) close(false);
		};
		const esc = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				e.preventDefault();
				e.stopPropagation();
				close();
			}
		};
		document.addEventListener('pointerdown', outside, true);
		document.addEventListener('keydown', esc, true);
		queueMicrotask(() => {
			if (!panel) return;
			if (onopen) onopen(panel);
			else if (panelRole === 'dialog') panel.querySelector<HTMLElement>('button:not([disabled]),a[href],input,[tabindex="0"]')?.focus({ preventScroll: true });
		});
		return () => {
			document.removeEventListener('pointerdown', outside, true);
			document.removeEventListener('keydown', esc, true);
		};
	});

	// Capture scroll so scrolling any parent keeps the panel next to its button.
	$effect(() => {
		if (!open || !panel) return;
		place();
		const again = () => place();
		window.addEventListener('scroll', again, true);
		window.addEventListener('resize', again);
		return () => {
			window.removeEventListener('scroll', again, true);
			window.removeEventListener('resize', again);
		};
	});

	export function close(returnFocus = true) {
		if (!open) return;
		open = false;
		if (returnFocus) button?.focus({ preventScroll: true });
	}
	function toggle() {
		open = !open;
	}
	function leave(e: FocusEvent) {
		if (sheet) return;
		const to = e.relatedTarget as Node | null;
		if (to && !inside(to)) close(false);
	}

	function toBody(node: HTMLElement) {
		if (!portal) return { destroy: () => {} };
		// Inside an open modal the page root sits under the dialog's top layer: lift the panel into the top layer too.
		// It stays inside the dialog in the DOM: anything outside an open modal is inert and cannot be clicked.
		const modal = node.parentElement?.closest('dialog[open]');
		(modal ?? document.body).appendChild(node);
		if (modal && 'showPopover' in node) { node.setAttribute('popover', 'manual'); node.showPopover(); }
		return { destroy: () => node.remove() };
	}

	// Flips to the roomier side, keeps 8px from the edges, follows the reading direction and offsets for a positioned parent.
	function place() {
		if (!button || !panel) return;
		const b = button.getBoundingClientRect();
		const vh = window.innerHeight;
		panel.style.maxHeight = '';
		const rtl = getComputedStyle(button).direction === 'rtl';
		const row = beside?.();
		if (row) {
			const sp = placeSide(row.getBoundingClientRect(), width, panel.offsetHeight, { width: document.documentElement.clientWidth, height: vh }, rtl);
			const so = panel.offsetParent && panel.offsetParent !== document.body && panel.offsetParent !== document.documentElement ? panel.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
			flip = false;
			originX = sp.originX;
			pos = `left: ${sp.left - so.left}px; top: ${sp.top - so.top}px;` + (sp.maxHeight === undefined ? '' : ` max-height: ${sp.maxHeight}px;`);
			return;
		}
		const p = placePanel(b, width, panel.offsetHeight, { width: document.documentElement.clientWidth, height: vh }, { align, placement, rtl });
		const vw = document.documentElement.clientWidth;
		const beforeIt = b.left - 6 - width;
		const afterIt = b.right + 6;
		const next = rtl ? (afterIt + width <= vw - 8 ? afterIt : beforeIt) : beforeIt >= 8 ? beforeIt : afterIt;
		if (p.maxHeight !== undefined && p.maxHeight < room && next >= 8 && next + width <= vw - 8) {
			const to = panel.offsetParent && panel.offsetParent !== document.body && panel.offsetParent !== document.documentElement ? panel.offsetParent.getBoundingClientRect() : { left: 0, top: 0 };
			flip = false;
			originX = next < b.left ? 'right' : 'left';
			pos = `left: ${next - to.left}px; top: ${Math.max(8, Math.min(b.top, vh - 8 - panel.offsetHeight)) - to.top}px;`;
			return;
		}
		flip = p.up !== (placement === 'above');
		originX = p.originX;
		const op = panel.offsetParent;
		const o = op && op !== document.body && op !== document.documentElement ? op.getBoundingClientRect() : { left: 0, top: 0, bottom: vh };
		const cap = p.maxHeight === undefined ? '' : ` max-height: ${p.maxHeight}px;`;
		pos = (p.up ? `left: ${p.left - o.left}px; bottom: ${o.bottom - b.top + 6}px;` : `left: ${p.left - o.left}px; top: ${b.bottom - o.top + 6}px;`) + cap;
	}
</script>

<div class="ui-pop" bind:this={root} onfocusout={leave}>
	<button
		bind:this={button}
		class={stack ? 'ui-stack' : `trigger ${variant}${raised ? ' raised' : ''}${hue ? ' soft' : ''} ${size}`}
		data-hue={hue}
		type="button"
		{tabindex}
		aria-label={variant === 'icon' || trigger || (text && text !== label) ? label : undefined}
		title={variant === 'icon' && !trigger ? label : undefined}
		aria-haspopup={haspopup}
		aria-expanded={open}
		aria-controls={id}
		onclick={toggle}
		onkeydown={ontriggerkey}
		use:press={variant === 'icon' ? 'round' : 'button'}
	>
		{#if trigger}{@render trigger()}{:else}
			{#if icon}<Icon name={icon} size={stack ? 22 : 20} {on} />{/if}
			{#if stack}<span class="word" aria-hidden="true">{short ?? label}</span>{/if}
			{#if variant !== 'icon'}<span>{text ?? label}</span><Icon name="chevronDown" size={16} />{/if}
		{/if}
	</button>
	{#if sheet}
		{@render sheet()}
	{:else if open}
		<div
			bind:this={panel}
			{id}
			use:toBody
			onfocusout={portal ? leave : undefined}
			class="panel {panelClass}"
			data-on="page"
			tabindex="-1"
			role={panelRole === 'none' ? undefined : panelRole}
			aria-label={label}
			style="width: {width}px; {pos} transform-origin: {origin}"
			in:popIn
			out:popOut
		>
			{@render children(() => close())}
		</div>
	{/if}
</div>

<style>
	.ui-pop { position: relative; display: inline-flex; }
	.trigger { display: inline-flex; align-items: center; gap: var(--ctl-gap, var(--ctl-md-gap)); color: var(--ctl-ink); }
	.icon { width: var(--ctl-h, var(--ctl-md)); height: var(--ctl-h, var(--ctl-md)); justify-content: center; border: 1px solid transparent; border-radius: 50%; background: var(--ctl-quiet); color: var(--ctl-ink-soft); -webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur); }
	.icon:hover, .icon[aria-expanded='true'] { background: var(--ctl-track); color: var(--ctl-ink); }
	.button { flex: none; white-space: nowrap; min-height: var(--ctl-h, var(--ctl-md)); padding-block: 0; padding-inline: var(--ctl-pad, var(--ctl-md-pad)) .75rem; border: 1px solid var(--ctl-line); border-radius: var(--r-ctl); background: var(--ctl-fill); box-shadow: var(--ctl-drop); font: var(--t-headline); font-size: var(--ctl-type, var(--ctl-md-type)); letter-spacing: -0.01em; }
	.button > :global(svg:last-child) { color: var(--ctl-ink-soft); }
	.button:hover, .button[aria-expanded='true'] { background: var(--ctl-fill-hover); }
	.button.sm { position: relative; min-height: var(--ctl-h, var(--ctl-sm)); padding-block: 0; padding-inline: var(--ctl-pad, var(--ctl-sm-pad)) .625rem; font-size: var(--ctl-type, var(--ctl-sm-type)); }
	.button.soft { justify-content: center; border-color: transparent; background: var(--tone-soft); box-shadow: none; color: var(--tone-text); }
	.button.soft > :global(svg:last-child) { color: inherit; }
	.button.soft:hover, .button.soft[aria-expanded='true'] { background: var(--tone-soft-hover); }
	.row { width: 100%; min-height: 2.75rem; padding: .375rem .5rem; border-radius: var(--r-btn); text-align: start; }
	.row:hover, .row[aria-expanded='true'] { background: var(--surface-3); }
	/* Fixed so scroll containers cannot clip it. */
	.panel {
		position: fixed; z-index: 70; max-width: calc(100vw - 1.5rem); max-height: min(70dvh, 30rem); overflow: auto; overscroll-behavior: contain;
		--menu-r: calc(18px * var(--radius-scale, 1)); --menu-pad: .375rem;
		padding: var(--menu-pad); border-radius: var(--menu-r); color: var(--text); border: 1px solid var(--line);
		/* Solid even when a theme's surfaces are see-through: the surface sits on the page colour. */
		background: linear-gradient(var(--surface-1), var(--surface-1)), var(--bg, Canvas);
		box-shadow: var(--shadow-lift);
	}
	.panel:focus { outline: none; }
	/* The popover attribute is added at run time, so the selector is global. */
	.panel:global([popover]) { margin: 0; inset: auto; }
	:global(html[data-tint]) .panel { background: color-mix(in srgb, var(--tint-bg, #1d1d22) 86%, #fff); color: #fff; }
	.icon.raised { position: relative; width: var(--ctl-sm); height: var(--ctl-sm); background: var(--ctl-fill); border-color: var(--ctl-line); box-shadow: var(--ctl-drop); color: var(--ctl-ink); }
	.icon.raised:hover, .icon.raised[aria-expanded='true'] { background: var(--ctl-fill-hover); }
	/* A small one answers a little past its edge, up to the middle of the space beside it. */
	.icon.raised::before, .button.sm::after { content: ''; position: absolute; inset: -.25rem; border-radius: inherit; }
	@media (max-width: 767px) { .button.sm { min-height: 2.25rem; } }
	@media (pointer: coarse) { .button.sm::after { content: ''; position: absolute; inset: -.3125rem 0; } .icon.raised { width: 2.25rem; height: 2.25rem; } .icon.raised::before { content: ''; position: absolute; inset: -.3125rem; } .icon:not(.raised) { width: max(var(--tap), var(--ctl-h, 0px)); height: max(var(--tap), var(--ctl-h, 0px)); } .button:not(.sm) { min-height: 2.75rem; } }
	.trigger:focus-visible { outline: none; box-shadow: var(--focus-ring); }
</style>
