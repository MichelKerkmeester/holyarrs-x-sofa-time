<script lang="ts">
	// Button or link with variants, sizes, icons and a busy spinner.
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';
	import { press } from '../core/motion.ts';
	import './controls.css';

	type Hue = 'get' | 'ok' | 'info' | 'wait' | 'soon' | 'fail';
	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		/** primary (red) gets something, bright leads where a title can be watched now, soft is a quiet field in its hue. */
		variant?: 'primary' | 'bright' | 'soft' | 'secondary' | 'plain' | 'destructive';
		/** The meaning of a soft button: get, ok, info, wait, soon or fail. */
		hue?: Hue;
		size?: 'xl' | 'lg' | 'md' | 'sm';
		href?: string;
		target?: string;
		rel?: string;
		icon?: IconName;
		iconAfter?: IconName;
		busy?: boolean;
		full?: boolean;
		children: Snippet;
	};
	let { variant = 'secondary', hue = 'get', size = 'md', href, target, rel, icon, iconAfter, busy = false, full = false, type = 'button', disabled, children, class: cls = '', ...rest }: Props = $props();
	// A red button removes nothing: taking away is always the rose soft button.
	const tone = $derived(variant === 'destructive' ? 'fail' : variant === 'soft' ? hue : undefined);
	const iconSize = $derived(size === 'xl' || size === 'lg' ? 20 : size === 'sm' ? 16 : 18);
	// Busy can come from the prop or a passed aria-busy.
	const working = $derived(busy || rest['aria-busy'] === true || rest['aria-busy'] === 'true');
</script>

{#if href && !disabled}
	<a class="ui-btn {variant} {size} {cls}" class:full data-hue={tone} {href} {target} {rel} aria-label={rest['aria-label']} use:press={'button'} aria-busy={busy || undefined}>
		{#if icon}<Icon name={icon} size={iconSize} filled={icon === 'play'} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</a>
{:else}
	<button class="ui-btn {variant} {size} {cls}" class:full data-hue={tone} {type} use:press={'button'} {...rest} disabled={disabled || working} aria-busy={working || undefined}>
		{#if working}<span class="spin" aria-hidden="true"></span>{:else if icon}<Icon name={icon} size={iconSize} filled={icon === 'play'} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</button>
{/if}

<style>
	.ui-btn {
		position: relative; display: inline-flex; align-items: center; justify-content: center; gap: 6px;
		min-height: var(--ctl-h, var(--h)); padding: 0 var(--ctl-pad, var(--pad));
		border: 1px solid transparent; border-radius: var(--r-ctl);
		font: var(--t-headline); font-size: var(--ctl-type, var(--type)); letter-spacing: -0.01em; white-space: nowrap; overflow-wrap: normal; flex-shrink: 0;
		cursor: pointer; user-select: none; text-decoration: none;
		transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
	}
	.ui-btn > span { min-width: 0; overflow: clip visible; text-overflow: ellipsis; }
	/* An icon has empty space inside its own box, so it sits a little closer to the side than the words do. */
	.ui-btn > :global(svg) { flex: none; opacity: var(--ctl-icon-soft); }
	.ui-btn > :global(svg:first-child) { margin-inline-start: -2px; }
	.ui-btn > :global(svg:last-child) { margin-inline-end: -2px; }
	/* Long labels wrap on phones instead of overflowing. */
	@media (max-width: 767px) { .ui-btn { max-width: 100%; white-space: normal; text-align: center; padding-block: 6px; } }
	.xl { --h: var(--ctl-xl); --pad: 24px; --type: 16px; }
	.lg { --h: var(--ctl-lg); --pad: 20px; --type: 15px; }
	.md { --h: var(--ctl-md); --pad: 16px; --type: 14px; }
	.sm { --h: var(--ctl-sm); --pad: 12px; --type: 13px; }
	.full { width: 100%; }
	.primary { background: var(--accent-fill); color: var(--text-on-red); box-shadow: var(--ctl-edge); }
	.primary:hover:not(:disabled) { background: var(--accent-fill-hover); }
	.bright { background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	.bright:hover:not(:disabled) { background: var(--ctl-bright-hover); }
	.secondary { background: var(--ctl-fill); border-color: var(--ctl-line); color: var(--ctl-ink); box-shadow: var(--ctl-drop); -webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur); }
	.secondary:hover:not(:disabled) { background: var(--ctl-fill-hover); }
	:is(.soft, .destructive) { background: var(--tone-soft); color: var(--tone-text); }
	:is(.soft, .destructive):hover:not(:disabled) { background: var(--tone-soft-hover); }
	/* Plain buttons read as quiet actions in body text colour, never red link text. */
	.plain { background: transparent; color: var(--ctl-ink); }
	.plain:hover:not(:disabled) { background: var(--ctl-track); }
	.ui-btn:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.ui-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.spin { width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (max-width: 767px) { .sm { --h: 36px; --pad: 14px; } }
	/* 44px is the minimum comfortable touch target. A small button keeps its size and only its touch area grows. */
	@media (pointer: coarse) {
		.ui-btn:not(.sm) { min-height: max(var(--tap), var(--ctl-h, 0px)); }
		.sm::after { content: ''; position: absolute; inset: -5px 0; }
	}
</style>
