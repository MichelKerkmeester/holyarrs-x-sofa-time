<script lang="ts">
	// Form E, a full page on the phone: under the phone width the sheet takes the whole
	// screen, with its own top bar (a back chevron that closes, then the title in the
	// page's larger size), the fields scrolling between the bars with more air than a
	// sheet gives them, and the actions pinned in one row at the bottom above the safe
	// area. On desktop it stays a centred dialog and the bar closes with a cross. The
	// fields keep the app's classic look. Undo is the wide quiet button of the bottom
	// bar on the added half.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import Words from '#lib/ui/Words.svelte';
	import { to } from '#lib/core/paths.ts';
	import SelectField from './SelectField.svelte';
	import CheckLine from './CheckLine.svelte';
	import type { AddMovieSheetProps } from './types.ts';

	let {
		half,
		name,
		chrome = true,
		rules,
		rulesOptions,
		gate,
		gateOptions,
		canUndo = false,
		notSearching = false,
		undoBusy = false,
		folder = '',
		folderOptions = [],
		placeNote = '',
		tags = [],
		keep = true,
		search = true,
		more = false,
		follow = true,
		moreName = '',
		moreRules = '',
		moreFolder = '',
		moreFolderOptions,
		moreSameFolder,
		loading = false,
		late = false,
		foldersFailed = false,
		handsOff = false,
		noFolders = false,
		error = '',
		busy = false,
		blocked = false,
		onrules,
		ongate,
		onundo,
		onclose,
		onfolder,
		ontags,
		onkeep,
		onsearch,
		onmore,
		onfollow,
		onversion,
		oncancel,
		onlater,
		onadd,
		onretry
	}: AddMovieSheetProps = $props();

	const title = $derived(half === 'added' ? t('library.movieAdd.title', { name }) : t('requests.add.title', { name }));
	const gateHelp = $derived(gateOptions.find((g) => g.value === gate)?.help ?? '');
	const ruleOpts = $derived(rulesOptions.map((r) => ({ value: r, label: r })));
	const gateOpts = $derived(gateOptions.map((g) => ({ value: g.value, label: g.label })));
	const folderOpts = $derived(folderOptions.map((f) => ({ value: f, label: f })));
	const moreFolderOpts = $derived((moreFolderOptions ?? folderOptions).map((f) => ({ value: f, label: f })));
	const sameFolder = $derived(moreSameFolder ?? moreFolder === folder);
	let uid = $props.id();
</script>

{#snippet skeleton()}
	<div class="e-skbox" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn)"></span>
		{/each}
	</div>
{/snippet}

{#snippet failedNotice()}
	<p class="e-nbox" role="alert">
		<span>{t('library.import.foldersFailed')}</span>
		<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
	</p>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}{@render failedNotice()}{:else if handsOff}<p class="e-nbox">{t('requests.add.handsOff')}</p>{:else if error}<p class="e-err" role="alert">{error}</p>{/if}
{:else}
	<div class="e-page">
		<header class="e-top">
			<IconButton icon="chevronLeft" label={t('frame.top.back')} variant="tinted" size="sm" tooltip={false} class="e-back" onclick={() => onclose?.()} />
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} class="e-close" onclick={() => onclose?.()} />
			<h2>{title}</h2>
		</header>
		<div class="e-scroll">
			{#if half === 'added'}
				{#if loading}
					{@render skeleton()}
				{:else}
					<p class="e-added" role="status">{t('library.movieAdd.added', { name })}</p>
					{#if notSearching}<p class="e-hintline">{t('library.movieAdd.notSearching')}</p>{/if}
					<SelectField id="{uid}-quality-added" label={t('library.movieAdd.quality')} value={rules} options={ruleOpts} onpick={(v) => onrules?.(rulesOptions.indexOf(v))} />
					<SelectField id="{uid}-gate-added" label={t('library.movieAdd.startLooking')} value={gate} options={gateOpts} onpick={(v) => ongate?.(v)} />
				{/if}
			{:else if loading}
				{@render skeleton()}
			{:else}
				{#if late}<p class="e-hintline" role="status">{t('requests.add.defaultsLate')}</p>{/if}
				{#if foldersFailed}
					{@render failedNotice()}
				{:else if noFolders}
					<p class="e-nbox"><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="e-ul" /></p>
				{:else}
					{#if !handsOff}
						<SelectField id="{uid}-folder" label={t('requests.add.folder')} value={folder} options={folderOpts} hint={placeNote} onpick={(v) => onfolder?.(folderOptions.indexOf(v))} />
					{:else}
						<p class="e-nbox">{t('requests.add.handsOff')}</p>
					{/if}
					<SelectField id="{uid}-rules" label={t('requests.add.rules')} value={rules} options={ruleOpts} hint={t('requests.add.rulesHint')} onpick={(v) => onrules?.(rulesOptions.indexOf(v))} />
					<div class="e-field">
						<span class="e-lbl">{t('requests.add.tags')}</span>
						<TagInput id="{uid}-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
					</div>
					<SelectField id="{uid}-gate" label={t('requests.addMovie.gate')} value={gate} options={gateOpts} hint={gateHelp} onpick={(v) => ongate?.(v)} />
					<CheckLine label={t('requests.add.keep')} hint={t('requests.addMovie.keepHint')} on={keep} onchange={(v) => onkeep?.(v)} />
					<CheckLine label={t('requests.add.search')} hint={t('requests.addMovie.searchHint')} on={search} onchange={(v) => onsearch?.(v)} />
					<CheckLine label={t('requests.add.more')} hint={t('requests.addMovie.moreHint')} on={more} onchange={(v) => onmore?.(v)} />
					{#if more}
						<fieldset class="e-more">
							<legend class="e-legend">{t('requests.add.moreLegend')}</legend>
							<div class="e-field">
								<label class="e-lbl" for="{uid}-more-name">{t('requests.add.moreName')}</label>
								<input id="{uid}-more-name" class="input" value={moreName} maxlength="40" oninput={(e) => onversion?.('name', e.currentTarget.value)} />
							</div>
							<SelectField id="{uid}-more-rules" label={t('requests.add.moreRules')} value={moreRules} options={ruleOpts} onpick={(v) => onversion?.('rules', v)} />
							{#if folderOptions.length}
								<SelectField id="{uid}-more-folder" label={t('requests.add.moreFolder')} value={moreFolder} options={moreFolderOpts} hint={sameFolder ? t('requests.addMovie.sameFolder', { label: moreName.trim() || '4K' }) : ''} onpick={(v) => onversion?.('folder', v)} />
							{/if}
						</fieldset>
						{/if}
					{/if}
					<CheckLine label={t('requests.add.follow')} hint={t('requests.add.followHint')} on={follow} onchange={(v) => onfollow?.(v)} />
					{#if error}<p class="e-err" role="alert">{error}</p>{/if}
				{/if}
			</div>
			{#if half === 'form' || canUndo}
				<footer class="e-bar">
					{#if half === 'added'}
						<Button variant="plain" size="sm" full onclick={() => onundo?.()} busy={undoBusy}>{t('library.movieAdd.undo')}</Button>
					{:else}
						<Button variant="plain" size="sm" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
						<Button variant="secondary" size="sm" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
						<Button variant="primary" size="sm" class="e-grow" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
					{/if}
				</footer>
			{/if}
	</div>
{/if}

<style>
	.e-page {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.e-top {
		position: sticky;
		top: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4);
		border-bottom: var(--border-w) solid var(--line);
		background: var(--surface-1);
	}
	.e-top h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		color: var(--text);
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
		overflow-wrap: anywhere;
	}
	/* A phone page goes back with a chevron; a desktop dialog closes with a cross.
	   The buttons are the IconButton part's own elements, so the rules go global. */
	.e-top :global(.e-close) {
		display: none;
	}
	@media (min-width: 768px) {
		.e-top :global(.e-back) {
			display: none;
		}
		.e-top :global(.e-close) {
			display: inline-grid;
		}
	}
	/* The back button keeps a full touch target on a phone. */
	@media (pointer: coarse) {
		.e-top :global(.ui-ibtn) {
			width: var(--tap);
			height: var(--tap);
		}
	}
	.e-scroll {
		display: flex;
		flex-direction: column;
		gap: var(--s-5);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-5);
	}
	.e-added {
		margin: 0;
		color: var(--text);
		font: var(--t-body);
	}
	.e-field {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.e-lbl {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.e-more {
		margin: 0;
		padding: var(--s-3) 0 var(--s-1) var(--s-4);
		border: 0;
		border-inline-start: var(--border-w) solid var(--line-strong);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.e-legend {
		padding: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	.e-nbox {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--s-2);
		margin: 0;
		padding: var(--s-3) var(--s-4);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-callout);
	}
	.e-nbox :global(.e-ul) {
		text-decoration: underline;
		color: var(--text);
	}
	.e-hintline {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.e-err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.e-skbox {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.e-bar {
		position: sticky;
		bottom: 0;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
		background: var(--surface-1);
	}
	/* The three actions keep one row on a phone: the buttons give up inline padding. */
	@media (max-width: 767px) {
		.e-bar :global(.ui-btn) {
			padding-inline: var(--s-3);
		}
	}
	.e-bar :global(.e-grow) {
		flex: 1;
		min-width: 0;
	}
</style>
