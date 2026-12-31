<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	// The tab row of a title page (movie, show, artist): Overview, Library, History, Settings. Writes the open tab to ?tab=, sticky on phones.
	import { replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import './controls.css';
	import { tabUrl, type TitleTab, type TitleTabItem } from './title-tabs.ts';

	let {
		tabs,
		value,
		onchange,
		fallback = 'overview',
		landing,
		testid = 'own-tabs',
		label
	}: {
		tabs: TitleTabItem[];
		value: TitleTab;
		/** Asked to open a tab (the page may first ask a question, or refuse). */
		onchange: (v: TitleTab) => void;
		/** The tab the address leaves out. */
		fallback?: TitleTab;
		/** Scrolls the row into view when the page opens on a tab (the Library landing). */
		landing?: (node: HTMLElement) => void | { destroy: () => void };
		testid?: string;
		label?: string;
	} = $props();

	// Keeps the open tab in the address, so reload and Back land on the same tab. The first run only learns the start.
	let shown: TitleTab | null = null;
	$effect(() => {
		const v = value;
		if (shown === null) {
			shown = v;
			return;
		}
		if (v === shown) return;
		shown = v;
		replaceState(tabUrl(location.href, v, fallback), page.state);
	});

	function key(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -99 : e.key === 'End' ? 99 : 0;
		if (!d) return;
		e.preventDefault();
		const row = e.currentTarget as HTMLElement;
		const i = tabs.findIndex((x) => x.v === value);
		// In a right-to-left language the arrows swap.
		const step = Math.abs(d) === 1 && getComputedStyle(row).direction === 'rtl' ? -d : d;
		const next = Math.abs(step) === 99 ? tabs[step < 0 ? 0 : tabs.length - 1] : tabs[(i + step + tabs.length) % tabs.length];
		onchange(next.v);
		requestAnimationFrame(() => row.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
	}
	function land(node: HTMLElement) {
		return landing?.(node);
	}
</script>

{#if tabs.length > 1}
	<!-- svelte-ignore a11y_interactive_supports_focus, a11y_no_noninteractive_element_interactions -->
	<div use:land id="h-library" class="title-tabs" role="tablist" aria-label={label} data-testid={testid} onkeydown={key}>
		{#each tabs as tab (tab.v)}
			<button type="button" role="tab" aria-selected={value === tab.v} tabindex={value === tab.v ? 0 : -1} class:on={value === tab.v} data-tab={tab.v} onclick={() => onchange(tab.v)}>
				{tab.label}{#if tab.count}<span class="count">{tab.count}</span>{/if}{#if tab.alert}<span class="alert" data-testid="tab-alert">{tab.alert}</span><span class="sr-only">{t('discover.titlePage.needsAttention')}</span>{/if}
			</button>
		{/each}
	</div>
{/if}

<style>
	.title-tabs { display: flex; gap: .125rem; width: fit-content; max-width: 100%; padding: .25rem; border-radius: var(--r-ctl); background: var(--ctl-track); scroll-margin-top: calc(var(--topbar, 3.5rem) + 1rem); overflow-x: auto; scrollbar-width: none; }
	.title-tabs::-webkit-scrollbar { display: none; }
	button { position: relative; flex: none; display: inline-flex; align-items: center; gap: .375rem; height: var(--ctl-md); padding: 0 var(--s-4); border: 0; border-radius: calc(var(--r-ctl) - 4px); background: none; color: var(--ctl-ink-soft); font: 600 .875rem/1 var(--font-ui); letter-spacing: -0.01em; cursor: pointer; transition: color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	@media (hover: hover) { button:not(.on):hover { background: var(--ctl-track); } }
	button:hover, button.on { color: var(--ctl-ink); }
	button.on { background: var(--ctl-thumb); box-shadow: 0 1px .125rem rgb(0 0 0 / 10%); }
	button:focus-visible { outline: none; box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ctl-ink) 45%, transparent); }
	.count { display: inline-flex; align-items: center; height: var(--tag-h); margin-inline-end: -.25rem; padding: var(--tag-pad); border-radius: var(--r-pill); background: var(--ctl-track); color: var(--ctl-ink-soft); font: var(--tag-font); font-variant-numeric: tabular-nums; }
	/* Failed downloads and imports. */
	.alert { display: inline-flex; align-items: center; background: var(--fail-soft); color: var(--fail-text); white-space: nowrap; height: var(--tag-h); margin-inline-end: -.25rem; padding: var(--tag-pad); border-radius: var(--r-pill); font: var(--tag-font); }
	/* Phones: the row stays under the top bar while the page scrolls, on a solid field so nothing shows through. */
	@media (max-width: 767px) {
		button { padding: 0 .625rem; }
		.title-tabs { position: sticky; top: calc(var(--topbar, 3.5rem) + .375rem); z-index: 5; background: linear-gradient(var(--ctl-track), var(--ctl-track)), var(--bg); }
	}
	@media (pointer: coarse) { button { height: 2.5rem; } }
</style>
