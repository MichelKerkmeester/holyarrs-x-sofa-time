<script lang="ts">
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import FileSheet from './FileSheet.svelte';
	import SignInSheet from './SignInSheet.svelte';
	import { SOURCES, sourceIcon, sourceLine, sourceName, signedInLine, usable } from './shared.ts';
	import type { ImportSourceProps } from './types.ts';
	import type { ImportSource } from '#lib/historyimport/historyimport.ts';

	let {
		layout, posters,
		statuses,
		accounts,
		watchOff,
		canSettings,
		notice = '',
		selected = $bindable<ImportSource>('simkl'),
		oncontinue,
		onpickfile,
		fileOpen,
		limitBytes,
		onuploaded,
		onfileclose,
		signOpen = $bindable(false),
		device,
		signBusy,
		signError,
		expired,
		onstart,
		onsignclose
	}: ImportSourceProps & { layout: 'A' | 'B' | 'C' | 'D' | 'E' } = $props();

	const off = (s: ImportSource) => !usable(s, statuses, watchOff);

	const group = $props.id();
	const options = $derived(SOURCES.map(s => ({ value: s, label: sourceName(s), disabled: off(s) })));
	// Keep the sign-in source intact while the page polls. Only a deliberate choice changes it.
	const active = $derived<ImportSource>(off(selected) ? 'sofa_time' : selected);
	const first = $derived<ImportSource>(off('simkl') ? 'sofa_time' : 'simkl');
	const order = $derived(layout === 'D' ? [first, ...SOURCES.filter(s => s !== first)] : SOURCES);
	let collapsed = $state<ImportSource | null>(null);

	function go(s: ImportSource) {
		if (off(s)) return;
		selected = s;
		if (s === 'sofa_time') onpickfile();
		else oncontinue(s);
	}
</script>

{#snippet facts(s: ImportSource)}
	{@const signed = signedInLine(s, statuses, accounts)}
	<span class="facts">
		<span class="name">
			{sourceName(s)}
			{#if s === 'simkl'}<span class="badge">{t('historyimport.recommended')}</span>{/if}
		</span>
		<span class="line">{sourceLine(s, statuses, watchOff)}</span>
		{#if signed}<span class="signed"><Icon name="check" size={16} /><bdi>{signed}</bdi></span>{/if}
	</span>
{/snippet}

{#snippet action(s: ImportSource, quiet = false)}
	<Button variant={quiet ? 'plain' : 'primary'} size="lg" disabled={off(s)} onclick={() => go(s)}
		iconAfter={quiet ? 'chevronRight' : undefined}>
		{t('historyimport.continueWith', { source: sourceName(s) })}
	</Button>
{/snippet}

<div class="frame">
	<div class="picker {layout}">
		<header>
			{#if layout === 'C' && posters.length}
				<div class="covers" aria-hidden="true">
					{#each posters.slice(0, 3) as src, i (i)}
						<img {src} alt="" decoding="async" />
					{/each}
				</div>
			{/if}
			<p class="step">{t('historyimport.step1')}<span aria-hidden="true"></span></p>
			<h1 data-step-heading tabindex="-1">{t('historyimport.title')}</h1>
			<p class="moving">{t('historyimport.moving')}</p>
		</header>
		<section>
			<h2>{t('historyimport.where')}</h2>
			<p class="hint">{t('historyimport.file.hint')}</p>
			{#if notice}
				<p class="notice" role="status"><Icon name="info" size={18} />{notice}</p>
			{/if}

			{#if watchOff}
				<p class="watchoff" role="status">
					<Icon name="alert" size={18} />
					{#if canSettings}<a href="/settings/media-servers">{t('historyimport.historyOff')}</a>{:else}{t('historyimport.historyOff')}{/if}
				</p>
			{/if}

			{#if layout === 'A' || layout === 'B'}
				<div class="choices" role="radiogroup" aria-label={t('historyimport.where')}>
					{#each SOURCES as s (s)}
						<label class:on={active === s} class:off={off(s)}>
							<input type="radio" name={group} value={s} checked={active === s} disabled={off(s)} onchange={() => (selected = s)} />
							{#if layout === 'A'}
								<span class="symbol"><Icon name={sourceIcon(s)} size={20} /></span>
							{:else}
								<span class="stamp" aria-hidden="true">
									{#if s === 'sofa_time'}<Icon name="archive" size={26} />{:else}{sourceName(s).slice(0, 1)}{/if}
								</span>
							{/if}
							{@render facts(s)}
							{#if layout === 'A' || active === s}
								<span class="mark" aria-hidden="true">{#if active === s}<Icon name="check" size={16} />{/if}</span>
							{/if}
						</label>
					{/each}
				</div>
				<div class="foot">{@render action(active)}</div>
			{:else if layout === 'C'}
				<div class="sources">
					<SegmentedControl {options} bind:value={() => active, (s) => (selected = s)} label={t('historyimport.where')} wrap />
				</div>
				<div class="detail" aria-live="polite">
					{@render facts(active)}
					{@render action(active)}
				</div>
				{#each SOURCES as s (s)}
					{#if off(s) && s !== active}
						<div class="unavailable">{@render facts(s)}</div>
					{/if}
				{/each}
			{:else}
				<ul>
					{#each order as s (s)}
						{@const expanded = collapsed !== s && active === s}
						<li class:off={off(s)} class:featured={layout === 'D' && s === first} class:open={layout === 'E' && expanded}>
							{#if layout === 'D'}
								<div class="summary">
									<span class="symbol"><Icon name={sourceIcon(s)} size={22} /></span>
									{@render facts(s)}
								</div>
								{#if !off(s)}{@render action(s, s !== first)}{/if}
							{:else}
								<button type="button" class="summary" aria-expanded={expanded} disabled={off(s)}
									onclick={() => { collapsed = expanded ? s : null; selected = s; }}>
									{@render facts(s)}
									{#if !off(s)}<span class="chevron"><Icon name="chevronDown" size={20} /></span>{/if}
								</button>
								{#if expanded}<div class="inside">{@render action(s)}</div>{/if}
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
		</section>
	</div>
</div>

<FileSheet open={fileOpen} {limitBytes} {onuploaded} onclose={onfileclose} />
<SignInSheet bind:open={signOpen} source={selected} {device} busy={signBusy} error={signError} {expired} {onstart} onclose={onsignclose} />

<style>
	.frame { container-type: inline-size; }
	.picker { max-inline-size: 58rem; overflow-wrap: anywhere; color: var(--text); }
	header { margin-block-end: var(--s-6); }
	section { min-inline-size: 0; }
	p, h1, h2, ul { margin: 0; }
	.step { display: flex; align-items: center; gap: var(--s-3); font: var(--t-caption); text-transform: uppercase; letter-spacing: .08em; color: var(--accent-text); margin-block-end: var(--s-2); }
	.step span { inline-size: var(--s-12); block-size: var(--s-1); border-radius: var(--r-pill); background: linear-gradient(to right, var(--accent) 48%, transparent 48% 54%, var(--line-strong) 54%); }
	.step:dir(rtl) span { transform: scaleX(-1); }
	h1 { font: var(--t-large-title); letter-spacing: var(--t-large-title-track); text-wrap: balance; }
	h1:focus { outline: none; }
	h2 { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.moving { margin-block-start: var(--s-2); color: var(--text-muted); font: var(--t-body); text-wrap: pretty; }
	.hint { color: var(--text-muted); font: var(--t-callout); margin-block: var(--s-1) var(--s-4); }
	.notice { display: flex; align-items: flex-start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
	.watchoff { display: flex; align-items: center; text-align: start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: color-mix(in srgb, var(--wait) 12%, var(--surface-1)); color: var(--wait-text); font: var(--t-callout); }
	.watchoff :global(svg) { flex: none; }
	.watchoff a { display: grid; align-items: center; min-block-size: var(--tap); color: inherit; }
	.facts { display: grid; gap: var(--s-1); min-inline-size: 0; text-align: start; }
	.name, .signed { display: flex; align-items: center; flex-wrap: wrap; gap: var(--s-2); }
	.name { font: var(--t-headline); }
	.badge { padding: var(--s-1) var(--s-2); border-radius: var(--r-pill); color: var(--accent-text); background: var(--accent-soft); font: var(--t-caption); }
	.line { color: var(--text-muted); font: var(--t-callout); }
	.signed { font: var(--t-subhead); color: var(--ok-text); gap: var(--s-1); flex-wrap: nowrap; }
	.signed :global(svg) { flex: none; }
	.off { color: var(--text-muted); cursor: not-allowed; }
	.off :is(.symbol,.stamp,.mark,.badge) { opacity: var(--disabled-opacity); }
	.symbol, .stamp, .mark, .chevron { display: grid; place-items: center; flex: none; }
	.symbol { inline-size: var(--s-10); block-size: var(--s-10); background: var(--surface-2); border-radius: var(--r-card); color: var(--text-muted); }
	.on:not(.off) .symbol, .featured:not(.off) .symbol { background: var(--accent-soft); color: var(--accent-text); }
	.picker :global(.ui-btn) { max-inline-size: 100%; white-space: normal; }
	.foot { display: flex; margin-block-start: var(--s-4); }
	label, .summary { display: flex; gap: var(--s-3); align-items: center; position: relative; }
	label, button.summary { cursor: pointer; min-block-size: var(--tap); }
	input { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; opacity: 0; margin: 0; cursor: inherit; }
	label:has(:focus-visible), button.summary:focus-visible { outline: calc(2 * var(--border-w)) solid var(--accent); outline-offset: calc(-1 * var(--s-1)); border-radius: var(--r-card); }
	.mark { margin-inline-start: auto; inline-size: var(--s-5); block-size: var(--s-5); border: var(--border-w) solid var(--line-strong); border-radius: var(--r-pill); }
	.on .mark { color: var(--text-on-red); background: var(--accent-fill); border-color: var(--accent-fill); }
	.A .choices, .B label, .E li { background: var(--surface-1); border-radius: var(--r-panel); border: var(--border-w) solid var(--line); }
	.A .choices { overflow: hidden; }
	.A label { padding: var(--s-4); }
	.A label + label { border-block-start: var(--border-w) solid var(--line); }
	.A .foot :global(.ui-btn) { flex: 1; }
	@container (min-width: 46rem) {
		.A { display: grid; grid-template-columns: 2fr 3fr; gap: var(--s-10); padding-block-start: var(--s-5); }
		.A header { padding-inline-end: var(--s-4); }
	}
	.B .choices { display: grid; gap: var(--s-3); grid-template-columns: repeat(3,minmax(0,1fr)); }
	.B label { align-items: start; flex-direction: column; padding: var(--s-5); gap: var(--s-4); }
	.B .on { border-color: var(--accent); box-shadow: inset 0 0 0 var(--border-w) var(--accent); }
	.B .mark { position: absolute; inset-block-start: var(--s-3); inset-inline-end: var(--s-3); }
	.stamp { inline-size: var(--s-12); block-size: var(--s-12); border-radius: var(--r-card); font: var(--t-title2); background: var(--surface-2); }
	.B label:last-child .stamp { border-radius: var(--r-pill); }
	.B .on .stamp { background: var(--accent-fill); color: var(--text-on-red); }
	.B .name { font: var(--t-title3); }
	.B .facts { gap: var(--s-2); }
	@container (max-width: 40rem) {
		.B .choices { grid-template-columns: repeat(2,minmax(0,1fr)); }
		.B label { padding: var(--s-3); gap: var(--s-3); }
		.B label:first-child { grid-column: 1 / -1; flex-direction: row; align-items: center; }
		.B label:first-child .facts { flex: 1; }
		.B label:first-child.on .name { padding-inline-end: var(--s-6); }
		.B .name { flex-direction: column; align-items: start; gap: var(--s-1); }
		.B .line { font: var(--t-subhead); }
		.B .signed { display: block; }
		.B .signed :global(svg) { display: none; }
	}
	.C { max-inline-size: 30rem; margin-inline: auto; text-align: center; }
	.covers { display: flex; align-items: center; justify-content: center; padding-block: var(--s-3) var(--s-6); }
	.covers img { inline-size: min(28%, 7rem); aspect-ratio: var(--poster-ratio); object-fit: cover; border-radius: var(--r-card); box-shadow: var(--shadow-lift); }
	.covers img:nth-child(2) { z-index: 1; margin-inline: -4%; transform: translateY(-6%); }
	.covers img:first-child:not(:only-child) { rotate: -9deg; }
	.covers img:last-child:not(:only-child) { rotate: 9deg; }
	.covers:dir(rtl) { flex-direction: row-reverse; }
	.C .step { justify-content: center; }
	.C .step span { display: none; }
	.sources { display: grid; grid-template-columns: minmax(0, 1fr); }
	.sources :global(.ui-seg) { inline-size: 100%; box-sizing: border-box; }
	.sources :global(.ui-seg button) { min-block-size: var(--tap); flex: 1 0 max-content; padding-inline: var(--s-1); }
	.detail, .unavailable { display: grid; gap: var(--s-4); padding-block-start: var(--s-4); }
	.C .facts { justify-items: center; text-align: center; }
	.unavailable { margin-block-start: var(--s-4); border-block-start: var(--border-w) solid var(--line); }
	ul { list-style: none; padding: 0; }
	.D { max-inline-size: 44rem; }
	.D li { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); padding: var(--s-4); }
	.D .featured { border-radius: var(--r-panel); background: var(--surface-1); border: var(--border-w) solid var(--line); box-shadow: var(--shadow-card); margin-block-end: var(--s-2); padding-block: var(--s-5); }
	.featured .name { font: var(--t-title3); }
	.D li:last-child { border-block-start: var(--border-w) solid var(--line); }
	.D :global(.ui-btn.plain) { padding-inline: 0; }
	.E { max-inline-size: 38rem; }
	.E ul { display: grid; gap: var(--s-2); }
	.E .summary { width: 100%; padding: var(--s-4); justify-content: space-between; color: inherit; }
	.E .summary:disabled { cursor: not-allowed; opacity: 1; }
	.E .open { border-inline-start: var(--s-1) solid var(--accent); box-shadow: var(--shadow-card); }
	.E .open .name { font: var(--t-title3); }
	.chevron { color: var(--text-muted); }
	.open .chevron { transform: rotate(180deg); color: var(--accent-text); }
	.inside { display: grid; padding: 0 var(--s-4) var(--s-4); }
	@media (hover: hover) {
		.A label:not(.off):hover, .E li:not(.off,.open):hover { background: var(--surface-2); }
		.B label:not(.off,.on):hover { border-color: var(--line-strong); box-shadow: var(--shadow-card); }
	}
	@container (max-width: 34rem) {
		h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
		header { margin-block-end: var(--s-5); }
		.picker:not(.C) :is(h2, .hint) { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); margin: 0; }
		.A label { padding: var(--s-3); gap: var(--s-2); }
		.A .symbol { inline-size: var(--s-8); block-size: var(--s-8); }
		.foot :global(.ui-btn) { flex: 1; }
		.D li { display: grid; grid-template-columns: minmax(0,1fr); gap: var(--s-1); padding-block: var(--s-3) var(--s-1); }
		.D .featured { gap: var(--s-4); padding-block: var(--s-4); }
		.D :global(.ui-btn.plain) { justify-self: start; max-inline-size: calc(100% - var(--s-10) - var(--s-3)); margin-inline-start: calc(var(--s-10) + var(--s-3)); }
	}
	@container (max-width: 17rem) {
		.B .choices { grid-template-columns: 1fr; }
		.B label:not(:first-child) { flex-direction: row; padding-inline-end: var(--s-10); }
		.A .symbol { display: none; }
	}
</style>
