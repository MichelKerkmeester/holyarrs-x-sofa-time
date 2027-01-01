<script lang="ts">
	// Round icon button that renders as a link when given an href.
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';
	import { press } from '../core/motion.ts';
	import { hasLabels } from './ControlGroup.svelte';
	import './controls.css';

	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		icon: IconName;
		label: string;
		/** The one word under the icon in a group with labels. */
		short?: string;
		variant?: 'plain' | 'tinted' | 'filled' | 'glass';
		size?: 'sm' | 'md' | 'lg';
			href?: string;
		badge?: number;
		tooltip?: boolean;
		tipSide?: 'below' | 'below-end' | 'above' | 'right';
		node?: HTMLElement;
	};
	let { icon, label, short, variant = 'plain', size = 'md', href, badge = 0, tooltip = true, tipSide = 'below', type = 'button', class: cls = '', node = $bindable(), ...rest }: Props = $props();
	// Glyph size follows the button size.
	const labels = hasLabels();
	const shape = $derived(labels ? 'ui-stack' : `ui-ibtn ${variant} ${size} tip-${tipSide}`);
	const tip = $derived(tooltip && !labels ? label : undefined);
	const px = $derived(labels ? 22 : size === 'sm' ? 16 : 20);
</script>

{#if href}
	<a bind:this={node} class="{shape} {cls}" {href} aria-label={label} data-tip={tip} use:press={'round'} {...rest as Record<string, unknown>}>
		<Icon name={icon} size={px} on={rest['aria-pressed'] === true || rest['aria-pressed'] === 'true'} />{#if labels}<span class="word" aria-hidden="true">{short ?? label}</span>{/if}
		{#if badge > 0}<b class="count" aria-hidden="true">{badge > 99 ? '99+' : badge}</b>{/if}
	</a>
{:else}
	<button bind:this={node} class="{shape} {cls}" {type} aria-label={label} data-tip={tip} use:press={'round'} {...rest}>
		<Icon name={icon} size={px} on={rest['aria-pressed'] === true || rest['aria-pressed'] === 'true'} />{#if labels}<span class="word" aria-hidden="true">{short ?? label}</span>{/if}
		{#if badge > 0}<b class="count" aria-hidden="true">{badge > 99 ? '99+' : badge}</b>{/if}
	</button>
{/if}

<style>
	.ui-ibtn { position: relative; display: inline-grid; place-items: center; flex: none; width: var(--ctl-h, var(--d)); height: var(--ctl-h, var(--d)); padding: 0; border-radius: 50%; border: 1px solid transparent; color: var(--ctl-ink-soft); background: transparent; cursor: pointer; }
	.sm { --d: var(--ctl-sm); }
	/* A small one answers a little past its edge, up to the middle of the space beside it. */
	.sm::before { content: ''; position: absolute; inset: -.25rem; border-radius: inherit; }
	.md { --d: var(--ctl-md); }
	.lg { --d: var(--ctl-lg); }
	.plain:hover { background: var(--ctl-track); color: var(--ctl-ink); }
	.tinted { background: var(--ctl-fill); border-color: var(--ctl-line); color: var(--ctl-ink); box-shadow: var(--ctl-drop); -webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur); }
	.tinted:hover { background: var(--ctl-fill-hover); }
	.filled { background: var(--accent-fill); color: var(--text-on-red); box-shadow: var(--ctl-edge); }
	.filled:hover { background: var(--accent-fill-hover); }
	/* Blur keeps the button readable over artwork. */
	.glass { background: var(--on-art-fill); color: var(--on-art); -webkit-backdrop-filter: blur(1rem) saturate(160%); backdrop-filter: blur(1rem) saturate(160%); box-shadow: inset 0 0 0 1px var(--on-art-ring); }
	.glass:hover { background: var(--on-art-fill-hover); }
	.ui-ibtn:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.ui-ibtn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.ui-ibtn[aria-pressed='true'], .ui-ibtn[aria-expanded='true'] { background: var(--ctl-fill-hover); color: var(--ctl-ink); }
	.ui-ibtn[aria-busy='true'] { opacity: var(--disabled-opacity); cursor: progress; }
	.count { position: absolute; top: -.1875rem; right: -.25rem; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); box-shadow: 0 0 0 2px var(--bg); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	/* Tooltip is drawn in CSS so it needs no extra element. */
	[data-tip]::after {
		content: attr(data-tip); position: absolute; z-index: 60; left: 50%; top: calc(100% + .375rem);
		translate: -50% -.125rem; padding: .25rem .5rem; border-radius: var(--r-sm); white-space: nowrap; pointer-events: none;
		background: var(--text); color: var(--bg); font: var(--t-footnote); opacity: 0;
		transition: opacity var(--dur-fast) var(--ease-out) 0ms, translate var(--dur-fast) var(--ease-out) 0ms;
	}
	.tip-above[data-tip]::after { top: auto; bottom: calc(100% + .375rem); }
	.tip-below-end[data-tip]::after { left: auto; right: 0; translate: 0 -.125rem; }
	:global([dir='rtl']) .tip-below-end[data-tip]::after { right: auto; left: 0; }
	.tip-below-end[data-tip]:hover::after, .tip-below-end[data-tip]:focus-visible::after { translate: 0 0; }
	.tip-right[data-tip]::after { left: calc(100% + .5rem); top: 50%; translate: -.125rem -50%; }
	[data-tip]:hover::after, [data-tip]:focus-visible::after { opacity: 1; translate: -50% 0; transition-delay: 500ms; }
	.tip-right[data-tip]:hover::after, .tip-right[data-tip]:focus-visible::after { translate: 0 -50%; }
	/* Touch screens have no hover, so skip tooltips. */
	@media (hover: none) { [data-tip]::after { display: none; } }
	/* Minimum touch target size. */
	@media (pointer: coarse) {
		.ui-ibtn:not(.sm) { width: max(var(--tap), var(--ctl-h, 0px)); height: max(var(--tap), var(--ctl-h, 0px)); }
		/* A small one keeps its size in a row, only its touch area grows. */
		.sm { --d: 2.25rem; }
		.sm::before { inset: -.3125rem; }
	}
</style>
