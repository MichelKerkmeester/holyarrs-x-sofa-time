<script lang="ts">
	// Step 1: the header picture, the source cards and the Continue button.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { sourceNameKey, type ImportSource, type SourceStatus } from './historyimport.ts';

	let {
		posters,
		statuses,
		accounts,
		watchOff,
		canSettings,
		notice = '',
		selected = $bindable<ImportSource>('simkl'),
		oncontinue,
		onpickfile
	}: {
		posters: string[];
		statuses: Record<'simkl' | 'trakt', SourceStatus | null>;
		accounts: Partial<Record<'simkl' | 'trakt', string>>;
		watchOff: boolean;
		canSettings: boolean;
		notice?: string;
		selected?: ImportSource;
		oncontinue: (source: ImportSource) => void;
		onpickfile: () => void;
	} = $props();

	// A card is usable when the owner set the source up and watch history is on. A file needs neither.
	const usable = (s: ImportSource) => (s === 'sofa_time' ? true : !!statuses[s]?.client_id && !watchOff);
	const sourceName = (s: ImportSource) => t(sourceNameKey(s));
</script>

<header class="hero">
	{#if posters.length}
		<div class="art" aria-hidden="true">
			{#each posters as src, i (i)}<img {src} alt="" decoding="async" />{/each}
		</div>
		<div class="veil" aria-hidden="true"></div>
	{/if}
	<div class="head">
		<p class="step">{t('historyimport.step1')}</p>
		<h1 data-step-heading tabindex="-1">{t('historyimport.title')}</h1>
		<p class="moving">{t('historyimport.moving')}</p>
	</div>
</header>

<h2 class="where">{t('historyimport.where')}</h2>
<p class="hint">{t('historyimport.file.hint')}</p>

{#if notice}
	<p class="notice" role="status">
		<Icon name="info" size={18} />{notice}
	</p>
{/if}

{#if watchOff}
	<p class="watchoff" role="status">
		<Icon name="alert" size={18} />
		{#if canSettings}<a href="/settings/media-servers">{t('historyimport.historyOff')}</a>{:else}{t('historyimport.historyOff')}{/if}
	</p>
{/if}

<div class="cards" role="radiogroup" aria-label={t('historyimport.where')}>
	{#each ['sofa_time', 'simkl', 'trakt'] as s (s)}
		{@const st = s === 'sofa_time' ? null : statuses[s]}
		{@const off = !usable(s)}
		<label class="card" class:on={selected === s} class:off>
			<input type="radio" name="hi-source" value={s} checked={selected === s} disabled={off} onchange={() => (selected = s)} />
			<span class="dot" aria-hidden="true"></span>
			<span class="txt">
				<span class="name">
					{sourceName(s)}
					{#if s === 'simkl'}<span class="badge">{t('historyimport.recommended')}</span>{/if}
				</span>
				{#if s === 'sofa_time'}
					<span class="line wide">{t('historyimport.file.cardDesc')}</span>
					<span class="line short">{t('historyimport.file.cardDescShort')}</span>
				{:else if off && !st?.client_id}
					<span class="line">{t('historyimport.ownerLine')}</span>
				{:else}
					<span class="line">{t(s === 'simkl' ? 'historyimport.simklLine' : 'historyimport.traktLine')}</span>
				{/if}
				{#if s !== 'sofa_time' && st?.signed_in && accounts[s]}
					<span class="signed"><Icon name="check" size={15} />{t('historyimport.signedInAs', { name: accounts[s] ?? '' })}</span>
				{/if}
			</span>
		</label>
	{/each}
</div>

<div class="foot">
	{#if selected === 'sofa_time'}
		<Button variant="primary" size="lg" full onclick={onpickfile}>{t('historyimport.file.continue')}</Button>
	{:else}
		<Button variant="primary" size="lg" full disabled={!usable(selected)} onclick={() => oncontinue(selected)}>
			{t('historyimport.continueWith', { source: sourceName(selected) })}
		</Button>
	{/if}
</div>

<style>
	.hero { position: relative; margin: 0 0 var(--s-5); padding: var(--s-5) var(--s-4) var(--s-4); border-radius: var(--r-panel); overflow: hidden; background: var(--surface-1); }
	.art { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(8, 1fr); gap: var(--s-2); align-content: start; }
	.art img { width: 100%; aspect-ratio: var(--poster-ratio); object-fit: cover; border-radius: var(--r-sm); display: block; }
	.veil { position: absolute; inset: 0; background: linear-gradient(180deg, color-mix(in srgb, var(--bg) 85%, transparent), color-mix(in srgb, var(--bg) 95%, transparent) 60%, var(--bg)); }
	.head { position: relative; }
	.step { margin: 0 0 var(--s-2); color: var(--accent-text); font: var(--t-caption); letter-spacing: 0.08em; text-transform: uppercase; }
	h1 { margin: 0; font: var(--t-large-title); letter-spacing: var(--t-large-title-track); }
	.moving { margin: var(--s-2) 0 0; max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.where { margin: var(--s-5) 0 var(--s-3); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.hint { margin: 0 0 var(--s-3); max-width: 62ch; color: var(--text-muted); font: var(--t-body); }
	.notice { display: flex; align-items: flex-start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); font: var(--t-callout); }
	.watchoff { display: flex; align-items: flex-start; gap: var(--s-2); margin: 0 0 var(--s-3); padding: var(--s-3); border-radius: var(--r-btn); background: color-mix(in srgb, var(--wait) 12%, var(--surface-1)); color: var(--wait-text); font: var(--t-callout); }
	.watchoff a { color: inherit; }
	.cards { display: grid; gap: var(--s-3); }
	.card { position: relative; display: flex; align-items: flex-start; gap: var(--s-3); padding: var(--s-4); border: 1px solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.card:hover { background: var(--surface-2); }
	.card.on { border-color: var(--accent); background: var(--accent-soft); }
	.card.off { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.card input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
	.card.off input { cursor: not-allowed; }
	.card:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.dot { flex: none; width: 20px; height: 20px; margin-top: 2px; border: 2px solid var(--text-muted); border-radius: 50%; box-sizing: border-box; }
	.card.on .dot { border-color: var(--accent); background: radial-gradient(circle, var(--accent) 0 45%, transparent 50%); }
	.txt { display: block; min-width: 0; }
	.name { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); font: var(--t-headline); }
	.badge { padding: 2px var(--s-2); border-radius: var(--r-pill); background: var(--accent-fill); color: var(--text-on-red); font: var(--t-caption); }
	.line { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-callout); }
	.line.short { display: none; }
	.signed { display: flex; align-items: center; gap: var(--s-1); margin-top: var(--s-2); color: var(--ok-text); font: var(--t-callout); }
	.foot { margin-top: var(--s-4); }
	@media (max-width: 767px) {
		.art { grid-template-columns: repeat(4, 1fr); }
		.line.wide { display: none; }
		.line.short { display: block; }
		/* The button stays fixed at the bottom on a phone, above the tab bar. The page keeps room below its content for it. */
		.foot { position: fixed; inset-inline: 0; bottom: calc(var(--tabbar, 60px) + env(safe-area-inset-bottom, 0px)); z-index: 20; margin: 0; padding: var(--s-2) var(--gutter); background: var(--bg); border-top: 1px solid var(--line); }
	}
</style>
