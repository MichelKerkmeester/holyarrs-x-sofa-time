<script lang="ts">
	// The choices on a wide screen: one list under a search field, with a heading per group, and a
	// button that shows the result. The panel is as wide as its longest text.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import WatchFilterRow from './WatchFilterRow.svelte';
	import type { FilterForm } from './watch-filter.ts';
	let { groups, count, left, total, label, pick, clear, onopen }: FilterForm = $props();

	let query = $state('');
	// The hidden copy of every text gives the width, so the panel keeps it while someone searches or picks.
	let natural = $state(0);
	const MAX = 320;
	const width = $derived(natural ? Math.min(Math.ceil(natural) + 2, MAX) : MAX);
	const found = $derived.by(() => {
		const q = query.trim().toLocaleLowerCase();
		return groups.map((g) => ({ ...g, options: g.options.filter((o) => o.word.toLocaleLowerCase().includes(q)) })).filter((g) => g.options.length);
	});
</script>

<Popover {label} variant="button" {width} room={320} align="end" panelClass="filter-search" onopen={(panel) => { query = ''; onopen(); panel.querySelector('input')?.focus({ preventScroll: true }); }}>
	{#snippet trigger()}
		<Icon name="sliders" size={18} />
		<span>{t('watch.filter.button')}</span>
		{#if count}<b class="count" aria-hidden="true">{count}</b>{:else}<Icon name="chevronDown" size={14} />{/if}
	{/snippet}
	{#snippet children(close)}
		<label class="search">
			<Icon name="search" size={16} />
			<input type="search" bind:value={query} placeholder={t('discover.search.search')} aria-label={t('discover.search.search')} autocomplete="off" />
		</label>
		<div class="list" data-form>
			{#each found as g (g.key)}
				<div class="section" role="group" aria-label={g.name}>
					<p aria-hidden="true">{g.name}</p>
					{#each g.options as o (o.value)}<WatchFilterRow option={o} onpick={() => pick(g.key, o.value)} />{/each}
				</div>
			{:else}
				<p class="none" role="status">{t('watch.filter.none')}</p>
			{/each}
		</div>
		<div class="foot">
			{#if count}<Button variant="plain" size="sm" onclick={clear}>{t('watch.filter.clear')}</Button>{/if}
			<span class="done"><Button size="sm" onclick={close}>{tn('watch.filter.show', left)}</Button></span>
		</div>
		<div class="size" bind:offsetWidth={natural} inert aria-hidden="true">
			<div class="size-list">{#each groups as g (g.key)}<p>{g.name}</p>{#each g.options as o (o.value)}<WatchFilterRow option={{ ...o, on: true }} onpick={() => {}} />{/each}{/each}</div>
			<div class="foot">
				<Button variant="plain" size="sm">{t('watch.filter.clear')}</Button>
				<span class="done"><Button size="sm">{tn('watch.filter.show', total)}</Button></span>
			</div>
		</div>
	{/snippet}
</Popover>

<style>
	:global(.panel.filter-search) { display: flex; flex-direction: column; overflow: hidden; padding: 0; }
	.count { display: inline-grid; place-items: center; min-width: 1.25rem; height: 1.25rem; padding-inline: .25rem; border-radius: var(--r-ctl); background: var(--ctl-bright); color: var(--ctl-bright-ink); font: 700 .75rem/1 var(--font-ui); }
	.size { position: absolute; inset-block-start: 0; inset-inline-start: 0; width: max-content; height: 0; overflow: hidden; visibility: hidden; }
	.size-list { padding-inline: .375rem; }
	.search { display: flex; flex: none; align-items: center; gap: .625rem; min-height: 3rem; padding-inline: 1rem; border-block-end: 1px solid var(--line); color: var(--text-muted); }
	.search:focus-within { color: var(--text); border-color: var(--control-edge); }
	input { flex: 1; min-width: 0; border: 0; outline: none; background: none; color: var(--text); font: 500 .875rem/1.25 var(--font-ui); }
	input::placeholder { color: var(--text-muted); }
	.list { min-height: 0; overflow: auto; overscroll-behavior: contain; padding: 0 .375rem .375rem; }
	.section + .section { margin-block-start: .375rem; border-block-start: 1px solid var(--line); }
	p { padding: .75rem .625rem .25rem; color: var(--text-muted); font: 600 .75rem/1.3 var(--font-ui); }
	.none { padding-block: 1.25rem; }
	.foot::before { content: ''; position: absolute; inset-inline: 0; inset-block-end: 100%; height: 1.25rem; background: linear-gradient(to top, var(--surface-1), transparent); pointer-events: none; }
	.foot { position: relative; display: flex; flex: none; align-items: center; gap: .5rem; padding: .625rem 1rem .625rem .125rem; }
	.done { display: inline-flex; margin-inline-start: auto; }
</style>
