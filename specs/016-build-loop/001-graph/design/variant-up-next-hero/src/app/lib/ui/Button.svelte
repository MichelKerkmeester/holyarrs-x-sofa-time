<script lang="ts">
	// Button or link with variants, sizes, icons and a busy spinner.
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';
	import { press } from '../core/motion.ts';
	import './controls.css';

	type Hue = 'get' | 'ok' | 'info' | 'wait' | 'soon' | 'fail';
	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		/** primary (red) gets something, watch (soft green, solid icon) leads where a title can be watched now, soft is a quiet field in its hue. */
		variant?: 'primary' | 'watch' | 'soft' | 'secondary' | 'plain' | 'destructive';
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
		{#if icon}<Icon name={icon} size={iconSize} on={icon === 'play'} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</a>
{:else}
	<button class="ui-btn {variant} {size} {cls}" class:full data-hue={tone} {type} use:press={'button'} {...rest} disabled={disabled || working} aria-busy={working || undefined}>
		{#if working}<span class="spin" aria-hidden="true"></span>{:else if icon}<Icon name={icon} size={iconSize} on={icon === 'play'} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</button>
{/if}

<style>
	.ui-btn {
		position: relative; display: inline-flex; align-items: center; justify-content: center; gap: var(--ctl-gap, var(--gap));
		min-height: var(--ctl-h, var(--h)); padding: 0 var(--ctl-pad, var(--pad));
		border: 1px solid transparent; border-radius: var(--r-ctl);
		font: var(--t-headline); font-size: var(--ctl-type, var(--type)); letter-spacing: -0.01em; white-space: nowrap; overflow-wrap: normal; flex-shrink: 0;
		cursor: pointer; user-select: none; text-decoration: none;
		transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out);
	}
	.ui-btn > span { min-width: 0; overflow: clip visible; text-overflow: ellipsis; }
	/* An icon has empty space inside its own box, so it sits a little closer to the side than the words do. */
	.ui-btn > :global(svg) { flex: none; width: var(--ctl-icon, var(--icon)); height: var(--ctl-icon, var(--icon)); }
	.ui-btn > :global(svg:first-child) { margin-inline-start: -.125rem; }
	.ui-btn > :global(svg:last-child) { margin-inline-end: -.125rem; }
	/* Long labels wrap on phones instead of overflowing. */
	@media (max-width: 767px) { .ui-btn { max-width: 100%; white-space: normal; text-align: center; padding-block: .375rem; } }
	.xl { --h: var(--ctl-xl); --pad: var(--ctl-xl-pad); --gap: var(--ctl-xl-gap); --icon: var(--ctl-xl-icon); --type: var(--ctl-xl-type); }
	.lg { --h: var(--ctl-lg); --pad: var(--ctl-lg-pad); --gap: var(--ctl-lg-gap); --icon: var(--ctl-lg-icon); --type: var(--ctl-lg-type); }
	.md { --h: var(--ctl-md); --pad: var(--ctl-md-pad); --gap: var(--ctl-md-gap); --icon: var(--ctl-md-icon); --type: var(--ctl-md-type); }
	.sm { --h: var(--ctl-sm); --pad: var(--ctl-sm-pad); --gap: var(--ctl-sm-gap); --icon: var(--ctl-sm-icon); --type: var(--ctl-sm-type); }
	.full { width: 100%; }
	.primary { background: var(--accent-fill); color: var(--text-on-red); box-shadow: var(--ctl-edge); }
	.primary:hover:not(:disabled) { background: var(--accent-fill-hover); }
	.watch { background: var(--ctl-watch); color: var(--ctl-watch-ink); -webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur); }
	.watch:hover:not(:disabled) { background: var(--ctl-watch-hover); }
	.secondary { background: var(--ctl-fill); border-color: var(--ctl-line); color: var(--ctl-ink); box-shadow: var(--ctl-drop); -webkit-backdrop-filter: var(--ctl-blur); backdrop-filter: var(--ctl-blur); }
	.secondary:hover:not(:disabled) { background: var(--ctl-fill-hover); }
	:is(.soft, .destructive) { background: var(--tone-soft); color: var(--tone-text); }
	:is(.soft, .destructive):hover:not(:disabled) { background: var(--tone-soft-hover); }
	/* Plain buttons read as quiet actions in body text colour, never red link text. */
	.plain { background: transparent; color: var(--ctl-ink); }
	.plain:hover:not(:disabled) { background: var(--ctl-track); }
	.ui-btn:disabled { cursor: not-allowed; }
	.ui-btn:disabled:not([aria-busy='true']) { background: var(--ctl-track); border-color: transparent; color: var(--ctl-disabled); box-shadow: none; }
	.ui-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.spin { width: 1rem; height: 1rem; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (max-width: 767px) { .sm { --h: 2.25rem; } }
	/* 44px is the minimum comfortable touch target. A small button keeps its size and only its touch area grows. */
	@media (pointer: coarse) {
		.ui-btn:not(.sm) { min-height: max(var(--tap), var(--ctl-h, 0px)); }
		.sm::after { content: ''; position: absolute; inset: -.3125rem 0; }
	}
</style>
