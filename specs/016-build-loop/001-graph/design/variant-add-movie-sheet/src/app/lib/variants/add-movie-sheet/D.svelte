<script lang="ts">
	// Form D, segmented pills: a choice whose names are short sits in the app's own
	// segmented control, one pill per option, the chosen one filled. A choice whose
	// names are long keeps the app's select, because pills would cut the words. The
	// on-off settings keep the app's classic check lines. Undo sits at the start of
	// the footer as a quiet button, and the form's three actions sit in one row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import Words from '#lib/ui/Words.svelte';
	import { to } from '#lib/core/paths.ts';
	import SheetHead from './SheetHead.svelte';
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
	<div class="d-skbox" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn)"></span>
		{/each}
	</div>
{/snippet}

{#snippet failedNotice()}
	<p class="d-nbox" role="alert">
		<span>{t('library.import.foldersFailed')}</span>
		<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
	</p>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}{@render failedNotice()}{:else if handsOff}<p class="d-nbox">{t('requests.add.handsOff')}</p>{:else if error}<p class="d-err" role="alert">{error}</p>{/if}
{:else}
	<div class="d-root">
		<SheetHead {title} {onclose} />
		<div class="d-body">
		{#if half === 'added'}
			{#if loading}
				{@render skeleton()}
			{:else}
				<p class="d-added" role="status">{t('library.movieAdd.added', { name })}</p>
				{#if notSearching}<p class="d-hintline">{t('library.movieAdd.notSearching')}</p>{/if}
				<div class="d-group">
					<span class="d-lbl">{t('library.movieAdd.quality')}</span>
					<SegmentedControl options={ruleOpts} bind:value={() => rules, (v) => onrules?.(rulesOptions.indexOf(v))} label={t('library.movieAdd.quality')} wrap />
				</div>
				<SelectField id="{uid}-gate-added" label={t('library.movieAdd.startLooking')} value={gate} options={gateOpts} onpick={(v) => ongate?.(v)} />
			{/if}
		{:else if loading}
			{@render skeleton()}
		{:else}
			{#if late}<p class="d-hintline" role="status">{t('requests.add.defaultsLate')}</p>{/if}
			{#if foldersFailed}
				{@render failedNotice()}
			{:else if noFolders}
				<p class="d-nbox"><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="d-ul" /></p>
			{:else}
				{#if !handsOff}
					<SelectField id="{uid}-folder" label={t('requests.add.folder')} value={folder} options={folderOpts} hint={placeNote} onpick={(v) => onfolder?.(folderOptions.indexOf(v))} />
				{:else}
					<p class="d-nbox">{t('requests.add.handsOff')}</p>
				{/if}
				<div class="d-group">
					<span class="d-lbl">{t('requests.add.rules')}</span>
					<SegmentedControl options={ruleOpts} bind:value={() => rules, (v) => onrules?.(rulesOptions.indexOf(v))} label={t('requests.add.rules')} wrap />
					<span class="d-hint">{t('requests.add.rulesHint')}</span>
				</div>
				<div class="d-field">
					<span class="d-lbl">{t('requests.add.tags')}</span>
					<TagInput id="{uid}-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
				</div>
				<SelectField id="{uid}-gate" label={t('requests.addMovie.gate')} value={gate} options={gateOpts} hint={gateHelp} onpick={(v) => ongate?.(v)} />
				<CheckLine label={t('requests.add.keep')} hint={t('requests.addMovie.keepHint')} on={keep} onchange={(v) => onkeep?.(v)} />
				<CheckLine label={t('requests.add.search')} hint={t('requests.addMovie.searchHint')} on={search} onchange={(v) => onsearch?.(v)} />
				<CheckLine label={t('requests.add.more')} hint={t('requests.addMovie.moreHint')} on={more} onchange={(v) => onmore?.(v)} />
				{#if more}
					<fieldset class="d-more">
						<legend class="d-legend">{t('requests.add.moreLegend')}</legend>
						<div class="d-field">
							<label class="d-lbl" for="{uid}-more-name">{t('requests.add.moreName')}</label>
							<input id="{uid}-more-name" class="input" value={moreName} maxlength="40" oninput={(e) => onversion?.('name', e.currentTarget.value)} />
						</div>
						<div class="d-group">
							<span class="d-lbl">{t('requests.add.moreRules')}</span>
							<SegmentedControl options={ruleOpts} bind:value={() => moreRules, (v) => onversion?.('rules', v)} label={t('requests.add.moreRules')} wrap />
						</div>
						{#if folderOptions.length}
							<SelectField id="{uid}-more-folder" label={t('requests.add.moreFolder')} value={moreFolder} options={moreFolderOpts} hint={sameFolder ? t('requests.addMovie.sameFolder', { label: moreName.trim() || '4K' }) : ''} onpick={(v) => onversion?.('folder', v)} />
						{/if}
					</fieldset>
					{/if}
				{/if}
				<CheckLine label={t('requests.add.follow')} hint={t('requests.add.followHint')} on={follow} onchange={(v) => onfollow?.(v)} />
				{#if error}<p class="d-err" role="alert">{error}</p>{/if}
			{/if}
		</div>
		{#if half === 'form' || canUndo}
			<footer class="d-foot">
				{#if half === 'added'}
					<Button variant="plain" size="sm" class="d-undo" onclick={() => onundo?.()} busy={undoBusy}>{t('library.movieAdd.undo')}</Button>
				{:else}
					<Button variant="plain" size="sm" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
					<Button variant="secondary" size="sm" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
					<Button variant="primary" size="sm" class="d-grow" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
				{/if}
			</footer>
		{/if}
	</div>
{/if}

<style>
	.d-root {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.d-body {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.d-added {
		margin: 0;
		color: var(--text);
		font: var(--t-body);
	}
	.d-group {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.d-lbl {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.d-hint {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.d-field {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.d-more {
		margin: 0;
		padding: var(--s-3) 0 var(--s-1) var(--s-4);
		border: 0;
		border-inline-start: var(--border-w) solid var(--line-strong);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.d-legend {
		padding: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	.d-nbox {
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
	.d-nbox :global(.d-ul) {
		text-decoration: underline;
		color: var(--text);
	}
	.d-hintline {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.d-err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.d-skbox {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.d-foot {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
	/* Undo sits at the start of the bar, away from the commit actions. */
	.d-foot :global(.d-undo) {
		margin-inline-end: auto;
	}
	/* The three actions keep one row on a phone: the buttons give up inline padding. */
	@media (max-width: 767px) {
		.d-foot :global(.ui-btn) {
			padding-inline: var(--s-3);
		}
	}
	.d-foot :global(.d-grow) {
		flex: 1;
		min-width: 0;
	}
</style>
