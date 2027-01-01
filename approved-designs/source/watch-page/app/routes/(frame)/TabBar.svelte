<script lang="ts" module>
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { IconName } from '#lib/ui/Icon.svelte';
	export type Tab = { label: string; icon: IconName; href?: string; current?: boolean; badge?: number; dot?: boolean | 'bad'; onclick?: () => void };
</script>

<script lang="ts">
	// The phone bar: a floating bar of frosted glass, with Search as a round button of its own beside it.
	import Icon from '#lib/ui/Icon.svelte';

	let { items, label }: { items: Tab[]; label?: string } = $props();
	const side = $derived(items.find((tab) => tab.icon === 'search'));
	const group = $derived(items.filter((tab) => tab !== side));
	const active = $derived(group.findIndex((tab) => tab.current));
</script>

{#snippet content(tab: Tab)}
	<span class="ic">
		<Icon name={tab.icon} size={26} on={tab !== side} />
		{#if tab.badge}<b class="count" aria-hidden="true">{tab.badge}</b>{/if}
		{#if tab.dot}<i class="dot" class:bad={tab.dot === 'bad'} aria-hidden="true"></i>{/if}
	</span>
	<span class="word" class:sr-only={tab === side}>{tab.label}</span>
	{#if tab.dot}<span class="sr-only">{t('frame.tabs.attention')}</span>{/if}
{/snippet}

<nav class="tabbar" class:ui-tabbar={!!label} aria-label={label ?? t('frame.tabs.quick')}>
	<div class="rail ui-glass" style:--count={group.length} style:--index={active}>
		{#if active >= 0}<span class="marker" aria-hidden="true"></span>{/if}
		{#each group as tab (tab.icon)}
			{#if tab.href}
				<a class="tab" href={tab.href} aria-current={tab.current ? 'page' : undefined} title={tab.label}>{@render content(tab)}</a>
			{:else}
				<button class="tab" type="button" aria-haspopup="dialog" aria-current={tab.current ? 'page' : undefined} onclick={tab.onclick} title={tab.label}>{@render content(tab)}</button>
			{/if}
		{/each}
	</div>
	{#if side?.href}
		<a class="tab search ui-glass" href={side.href} aria-current={side.current ? 'page' : undefined} title={side.label}>{@render content(side)}</a>
	{/if}
</nav>

<style>
	.tabbar {
		--paper: var(--surface-1-solid, var(--surface-1));
		position: fixed; z-index: 35; display: none; align-items: center; gap: .5rem;
		inset: auto .75rem calc(.5rem + env(safe-area-inset-bottom)); max-inline-size: 28rem; margin-inline: auto;
		/* The gap between the two lets a tap through to the page. */
		pointer-events: none;
	}
	@media (max-width: 767px) {
		.tabbar { display: flex; }
		/* Keep sticky controls and the last content of a page above the bar. */
		:global(html:has(.tabbar)) { --tabbar: 4.5rem; }
	}
	.ui-glass { pointer-events: auto; border-radius: var(--r-pill); }
	.rail { position: relative; display: flex; flex: 1; align-items: center; min-inline-size: 0; padding: .25rem; }
	.tab {
		position: relative; display: flex; flex: 1 1 0; flex-direction: column; align-items: center; justify-content: center; gap: .1875rem;
		min-inline-size: 3rem; min-block-size: 3.5rem; border-radius: var(--r-pill); color: var(--text); font: var(--t-footnote); font-weight: 600; text-decoration: none;
	}
	.tab[aria-current] { font-weight: 700; }
	.search { flex: 0 0 4rem; min-block-size: 4rem; }
	.search[aria-current] { background: var(--glass-hollow); }
	.word:not(.sr-only) { max-inline-size: calc(100% - .5rem); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
	.ic { position: relative; display: grid; place-items: center; flex: none; }
	.tab:focus-visible { outline: 2px solid currentColor; outline-offset: -3px; }
	.dot, .count { position: absolute; inset-block-start: -.0625rem; inset-inline-end: -.25rem; border-radius: var(--r-pill); box-shadow: 0 0 0 2px var(--paper); }
	.dot { inline-size: .5rem; block-size: .5rem; background: var(--wait); }
	.dot.bad { background: var(--fail); }
	.count { display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); font: var(--count-font); }
	/* The soft pill behind the lit tab slides to the next one. */
	.marker {
		position: absolute; inset-block: .25rem; pointer-events: none; border-radius: var(--r-pill); background: var(--glass-hollow);
		inline-size: calc((100% - .5rem) / var(--count)); inset-inline-start: calc(.25rem + (100% - .5rem) * var(--index) / var(--count));
	}
	@media (max-width: 22.5rem) {
		.tabbar { inset-inline: .5rem; gap: .375rem; }
		.tab { font-size: .6875rem; }
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(html:not([data-motion='reduce'])) .tab:active .ic { transform: scale(.94); }
		:global(html:not([data-motion='reduce'])) .marker { transition: inset-inline-start var(--dur) var(--ease-out); }
		:global(html:not([data-motion='reduce'])) .ic { transition: transform var(--dur-instant) var(--ease-out); }
	}
</style>
