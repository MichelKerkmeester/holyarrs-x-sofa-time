<script lang="ts">
	// Button or link with variants, sizes, icons and a busy spinner.
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import Icon, { type IconName } from './Icon.svelte';
	import { press } from '#lib/core/motion.ts';

	type Props = Omit<HTMLButtonAttributes, 'children'> & {
		variant?: 'primary' | 'secondary' | 'plain' | 'destructive';
		size?: 'lg' | 'md' | 'sm';
		href?: string;
		target?: string;
		rel?: string;
		icon?: IconName;
		iconAfter?: IconName;
		busy?: boolean;
		full?: boolean;
		children: Snippet;
	};
	let { variant = 'secondary', size = 'md', href, target, rel, icon, iconAfter, busy = false, full = false, type = 'button', disabled, children, class: cls = '', ...rest }: Props = $props();
	const iconSize = $derived(size === 'lg' ? 20 : size === 'sm' ? 16 : 18);
	// Busy can come from the prop or a passed aria-busy.
	const working = $derived(busy || rest['aria-busy'] === true || rest['aria-busy'] === 'true');
</script>

{#if href && !disabled}
	<a class="ui-btn {variant} {size} {cls}" class:full {href} {target} {rel} aria-label={rest['aria-label']} use:press={'button'} aria-busy={busy || undefined}>
		{#if icon}<Icon name={icon} size={iconSize} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</a>
{:else}
	<button class="ui-btn {variant} {size} {cls}" class:full {type} use:press={'button'} {...rest} disabled={disabled || working} aria-busy={working || undefined}>
		{#if working}<span class="spin" aria-hidden="true"></span>{:else if icon}<Icon name={icon} size={iconSize} />{/if}<span>{@render children()}</span>{#if iconAfter}<Icon name={iconAfter} size={iconSize} />{/if}
	</button>
{/if}

<style>
	.ui-btn {
		display: inline-flex; align-items: center; justify-content: center; gap: .5rem;
		border: 1px solid transparent; border-radius: var(--r-btn);
		font: var(--t-headline); font-size: .9375rem; letter-spacing: -0.01em; white-space: nowrap; overflow-wrap: normal; flex-shrink: 0;
		cursor: pointer; user-select: none; text-decoration: none;
	}
	.ui-btn > span { min-width: 0; overflow: clip visible; text-overflow: ellipsis; }
	/* Long labels wrap on phones instead of overflowing. */
	@media (max-width: 767px) { .ui-btn { max-width: 100%; white-space: normal; text-align: center; padding-block: .375rem; } }
	.lg { min-height: 2.75rem; padding: 0 1.25rem; font-size: 1rem; }
	.md { min-height: 2.25rem; padding: 0 1rem; }
	.sm { min-height: 2rem; padding: 0 .75rem; font: var(--t-subhead); font-weight: 600; border-radius: calc(8px * var(--radius-scale, 1)); }
	.full { width: 100%; }
	.primary { background: var(--accent-fill); color: var(--text-on-red); }
	.primary:hover:not(:disabled) { background: var(--accent-fill-hover); }
	.secondary { background: var(--surface-2); color: var(--text); }
	.secondary:hover:not(:disabled) { background: var(--surface-3); }
	/* Plain buttons read as quiet actions in body text colour, never red link text. */
	.plain { background: transparent; color: var(--text); }
	.plain:hover:not(:disabled) { background: var(--surface-2); }
	.destructive { background: color-mix(in srgb, var(--fail) 12%, transparent); color: var(--fail-text); }
	.destructive:hover:not(:disabled) { background: color-mix(in srgb, var(--fail) 18%, transparent); }
	.ui-btn:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.ui-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.spin { width: 1rem; height: 1rem; border-radius: 50%; border: 2px solid currentColor; border-right-color: transparent; animation: spin .8s linear infinite; }
	@keyframes spin { to { transform: rotate(1turn); } }
	@media (max-width: 767px) { .sm { min-height: 2.25rem; padding: 0 .875rem; font-size: .875rem; } }
	/* 44px is the minimum comfortable touch target. */
	@media (pointer: coarse) { .ui-btn { min-height: 2.75rem; } }
</style>
