<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { NavItem } from './nav.ts';

	let { items, path, link, lists }: {
		items: NavItem[]; path: string; link: (href: string) => string; lists: boolean;
	} = $props();
	const current = $derived(path === '/library'
		? path + '?kind=' + (page.shallow?.url ?? page.url).searchParams.get('kind') : path);
	const places = $derived<NavItem[]>(lists
		? [...items, { href: '/lists', label: t('requests.personalLists.title'), icon: 'list', need: null }]
		: items);
	// On Watch the line lies over the large picture.
	const art = $derived(path === '/watch');
	let rail: HTMLElement;

	// Move only this line. Restoring a page must never scroll the document to its heading.
	$effect(() => {
		const selected = places.findIndex(item => item.href === current);
		const active = rail.children[selected];
		if (!active) return;
		function reveal() {
			const box = rail.getBoundingClientRect();
			const tab = active.getBoundingClientRect();
			rail.scrollBy({ left: tab.left - box.left + (tab.width - box.width) / 2 });
		}
		const observer = new ResizeObserver(reveal);
		observer.observe(rail);
		observer.observe(active);
		return () => observer.disconnect();
	});
</script>

<div class="places" class:art>
	<nav bind:this={rail} aria-label={t('frame.nav.library')}>
		{#each places as item (item.href)}
			{@const here = current === item.href}
			<a href={link(item.href)} aria-current={here ? 'page' : undefined}>
				<span class="pill" class:ui-glass={art && !here} data-on={art ? 'art' : undefined}>{item.label}</span>
			</a>
		{/each}
	</nav>
</div>

<style>
	.places { --ink: var(--text); --paper: var(--bg); margin-block-end: .625rem; }
	nav {
		display: flex; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; overscroll-behavior-inline: contain;
		margin-inline: calc(-1 * var(--gutter)); padding-inline: calc(var(--gutter) - .1875rem);
	}
	/* The link is the tap area and the pill in it is what you see. The links touch, so the space between two pills can be tapped too. */
	a { display: grid; place-items: center; flex: 0 0 auto; min-block-size: 3rem; min-inline-size: 2.75rem; padding-inline: .1875rem; text-decoration: none; }
	.pill {
		display: grid; place-items: center; min-block-size: 2rem; padding: .25rem .875rem; border-radius: var(--r-pill);
		max-inline-size: 80vw; overflow-wrap: anywhere; text-align: center; font: var(--t-subhead); font-weight: 600; color: var(--ink);
	}
	.places:not(.art) .pill { background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); }
	.places a[aria-current] .pill { background: var(--ink); color: var(--paper); box-shadow: none; }
	a:focus-visible { outline: none; }
	a:focus-visible .pill { outline: 2px solid var(--ink); outline-offset: 2px; }
	.art { --ink: var(--on-art); --paper: var(--on-art-ink); position: relative; z-index: 2; block-size: 0; margin: 0; inset-block-start: calc(.25rem + env(safe-area-inset-top)); }
	/* Only the line, as a shadow would fall on the pill beside it. */
	.art a:not([aria-current]) .pill { --glass-spill: 1.5rem; box-shadow: 0 0 0 1px var(--glass-line); }
	.places:has(+ :global(.library)) { margin-block-end: .375rem; }
	.places + :global(.library .toolbar) { --tb: 2.75rem; background: transparent; border: 0; box-shadow: none; gap: .375rem; }
	.places + :global(.library .toolbar :is(.t-kinds, .t-find)) { display: none; }
	.places + :global(.library .toolbar .count.quiet) { position: static; width: auto; height: auto; clip-path: none; }
	.places + :global(.library .toolbar :is(.ui-ibtn, .trigger.icon)) { border-radius: var(--r-pill); min-width: 2.75rem; min-height: 2.75rem; }
</style>
