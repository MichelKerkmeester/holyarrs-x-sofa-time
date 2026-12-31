<script lang="ts">
	// A glass action button or link, round with a hover label or a pill with text.
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';
	import Icon, { type IconName } from './Icon.svelte';
	import { press } from '../core/motion.ts';
	import { hasLabels, inGroup } from './ControlGroup.svelte';
	import './controls.css';

	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		icon: IconName;
		// Drawn in place of the icon.
		glyph?: Snippet;
		// Where the round form's hover label opens.
		tipAt?: 'below' | 'above-start';
		label: string;
		caption?: string;
		/** The one word under the icon in a group with labels. */
		short?: string;
		href?: string;
		/** Red: fetches something. */
		primary?: boolean;
		/** Soft green with a solid icon: leads where a title can be watched now. */
		watch?: boolean;
		pill?: boolean;
		pressed?: boolean;
		busy?: boolean;
		// A link to another app (a media server) opens in a new tab.
		target?: '_blank';
	};
	let { icon, glyph, tipAt = 'below', label, caption, short, href, target, primary = false, watch = false, pill = false, pressed, busy = false, type = 'button', class: cls = '', ...rest }: Props = $props();
	// Icon-only round button unless it is primary or a pill.
	const labels = hasLabels();
	const stack = $derived(labels && !primary && !watch);
	const round = $derived(!primary && !watch && !pill && !stack);
	// Alone it stands over the picture of a title. A group says where its buttons stand.
	const on = inGroup() ? undefined : 'art';
	const word = $derived(stack ? (short ?? label) : (caption ?? label));
	const shape = $derived(stack ? 'ui-stack' : 'ui-act');
	// Round or differing caption hides the visible text from readers, so name it.
	const aria = $derived(round || word !== label ? label : undefined);
</script>

<!-- Shared body for the link and button forms. -->
{#snippet inner()}
	{#if glyph}{@render glyph()}{:else}<Icon name={icon} size={stack ? 22 : 20} on={watch || pressed || icon === 'play'} />{/if}
	{#if round}<span class="tip" class:above-start={tipAt === 'above-start'} aria-hidden="true">{word}</span>{:else}<span class={stack ? 'word' : 'cap'}>{word}</span>{/if}
{/snippet}

{#if href}
	<a class="{shape} {cls}" class:primary class:watch class:round data-on={on} {href} {target} rel={target ? 'noopener noreferrer' : undefined} aria-label={aria} data-testid={rest['data-testid' as keyof typeof rest] as string | undefined} use:press={round ? 'round' : 'button'}>{@render inner()}</a>
{:else}
	<button
		class="{shape} {cls}"
		class:primary
		class:watch
		data-on={on}
		class:round
		{type}
		aria-label={aria}
		aria-pressed={pressed}
		aria-busy={busy || undefined}
		use:press={round ? 'round' : 'button'}
		{...rest}
	>
		{@render inner()}
	</button>
{/if}

<style>
	.ui-act {
		position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--ctl-gap, var(--ctl-lg-gap)); flex: none; height: var(--ctl-h, var(--ctl-lg)); min-width: var(--ctl-h, var(--ctl-lg)); padding: 0 var(--ctl-pad, var(--ctl-lg-pad));
		border-radius: var(--r-ctl); border: 1px solid var(--ctl-line); background: var(--ctl-fill); color: var(--ctl-ink);
		-webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur);
		font: 600 var(--ctl-type, var(--ctl-lg-type))/1.35 var(--font-ui); letter-spacing: -0.01em; text-decoration: none; white-space: nowrap; cursor: pointer;
		transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out), color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
	}
	.ui-act:hover { background: var(--ctl-fill-hover); }
	.ui-act > :global(svg) { flex: none; width: var(--ctl-icon, var(--ctl-lg-icon)); height: var(--ctl-icon, var(--ctl-lg-icon)); }
	.ui-act:not(.round) > :global(svg) { margin-inline-start: -.125rem; }
	/* Words stand in a pill, a lone icon in a circle of the same height. */
	.round { width: var(--ctl-h, var(--ctl-lg)); padding: 0; border-radius: 50%; }
	.primary { background: var(--accent-fill); border-color: transparent; color: var(--text-on-red); box-shadow: var(--ctl-edge); -webkit-backdrop-filter: none; backdrop-filter: none; }
	.primary:hover { background: var(--accent-fill-hover); }
	.watch { background: var(--ctl-watch); border-color: transparent; color: var(--ctl-watch-ink); }
	.watch:hover { background: var(--ctl-watch-hover); }
	.round[aria-pressed='true'] { background: var(--ctl-bright); border-color: transparent; color: var(--ctl-bright-ink); }
	.round[aria-pressed='true']:hover { background: var(--ctl-bright-hover); }
	/* Cut at the side only: letters with marks on top stand taller than this line. */
	.cap { min-width: 0; overflow: clip visible; text-overflow: ellipsis; }
	.ui-act:focus-visible { outline: none; box-shadow: 0 0 0 2px var(--on-art-ink), 0 0 0 4px var(--on-art); }
	.ui-act:disabled { cursor: not-allowed; opacity: var(--disabled-opacity); }
	.ui-act[aria-busy='true'] { animation: ui-act-busy 1.2s var(--ease-in-out) infinite; }
	/* Hover label for the icon-only form. */
	.tip {
		position: absolute; left: 50%; top: calc(100% + .5rem); z-index: 5; translate: -50% -.25rem; padding: .3125rem .5625rem; border-radius: calc(7px * var(--radius-scale, 1));
		background: color-mix(in srgb, var(--inverse) 92%, transparent); color: var(--inverse-text); font: 600 .75rem/1.2 var(--font-ui); white-space: nowrap; pointer-events: none;
		opacity: 0; transition: opacity var(--dur-fast) var(--ease-out), translate var(--dur-fast) var(--ease-out); box-shadow: 0 .375rem 1.125rem color-mix(in srgb, var(--shade, #000) 30%, transparent);
	}
	/* Delay so the label shows on rest, not on a pass-over. */
	.round:hover .tip, .round:focus-visible .tip { opacity: 1; translate: -50% 0; transition-delay: 500ms; }
	.tip.above-start { left: 0; top: auto; bottom: calc(100% + .5rem); translate: 0 .25rem; }
	.round:hover .tip.above-start, .round:focus-visible .tip.above-start { translate: 0 0; }
	@keyframes ui-act-busy { 50% { opacity: .6; } }
	@media (prefers-reduced-motion: reduce) { .ui-act[aria-busy='true'] { animation: none; opacity: .75; } .tip { transition: none; } }
	/* Touch has no hover, so the label would stick. */
	@media (hover: none) { .tip { display: none; } }
</style>
