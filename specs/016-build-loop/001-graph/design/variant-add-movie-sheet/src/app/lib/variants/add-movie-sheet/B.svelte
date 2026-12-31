<script lang="ts">
	// Form B, poster band: the sheet opens with a tinted band that holds the film, its
	// poster beside the title and the line that says it is in the Library under it, so
	// the art says what the sheet is about before the first action. The fields keep the
	// app's classic look, one per row with its line under it. Undo stands apart in its
	// own zone under the fields, a quiet button and not the main action. The form's
	// three actions sit in one row that never wraps.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import Words from '#lib/ui/Words.svelte';
	import { to } from '#lib/core/paths.ts';
	import SelectField from './SelectField.svelte';
	import CheckLine from './CheckLine.svelte';
	import type { AddMovieSheetProps } from './types.ts';

	let {
		half,
		name,
		poster = '',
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
	// The Poster part takes root-relative or https addresses; the demo server names
	// its pictures with a full http address, so the scheme comes off and the browser
	// resolves the address over the page's own scheme.
	const src = $derived(poster.replace(/^https?:/, ''));
	const gateHelp = $derived(gateOptions.find((g) => g.value === gate)?.help ?? '');
	const ruleOpts = $derived(rulesOptions.map((r) => ({ value: r, label: r })));
	const gateOpts = $derived(gateOptions.map((g) => ({ value: g.value, label: g.label })));
	const folderOpts = $derived(folderOptions.map((f) => ({ value: f, label: f })));
	const moreFolderOpts = $derived((moreFolderOptions ?? folderOptions).map((f) => ({ value: f, label: f })));
	const sameFolder = $derived(moreSameFolder ?? moreFolder === folder);
	let uid = $props.id();
</script>

{#snippet skeleton()}
	<div class="b-skbox" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn)"></span>
		{/each}
	</div>
{/snippet}

{#snippet failedNotice()}
	<p class="b-nbox" role="alert">
		<span>{t('library.import.foldersFailed')}</span>
		<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
	</p>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}{@render failedNotice()}{:else if handsOff}<p class="b-nbox">{t('requests.add.handsOff')}</p>{:else if error}<p class="b-err" role="alert">{error}</p>{/if}
{:else}
	<div class="b-root">
		<header class="b-head">
		{#if src}
			<div class="b-poster"><Poster {src} {name} /></div>
		{/if}
		<div class="b-titles">
			<h2>{title}</h2>
			{#if half === 'added'}<p class="b-status" role="status">{t('library.movieAdd.added', { name })}</p>{/if}
		</div>
		<IconButton icon="x" label={t('ui.sheet.close')} variant="plain" size="sm" tooltip={false} onclick={() => onclose?.()} />
	</header>
	<div class="b-body">
		{#if half === 'added'}
			{#if loading}
				{@render skeleton()}
			{:else}
				{#if notSearching}<p class="b-hintline">{t('library.movieAdd.notSearching')}</p>{/if}
				<SelectField id="{uid}-quality-added" label={t('library.movieAdd.quality')} value={rules} options={ruleOpts} onpick={(v) => onrules?.(rulesOptions.indexOf(v))} />
				<SelectField id="{uid}-gate-added" label={t('library.movieAdd.startLooking')} value={gate} options={gateOpts} onpick={(v) => ongate?.(v)} />
			{/if}
		{:else if loading}
			{@render skeleton()}
		{:else}
			{#if late}<p class="b-hintline" role="status">{t('requests.add.defaultsLate')}</p>{/if}
			{#if foldersFailed}
				{@render failedNotice()}
			{:else if noFolders}
				<p class="b-nbox"><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="b-ul" /></p>
			{:else}
				{#if !handsOff}
					<SelectField id="{uid}-folder" label={t('requests.add.folder')} value={folder} options={folderOpts} hint={placeNote} onpick={(v) => onfolder?.(folderOptions.indexOf(v))} />
				{:else}
					<p class="b-nbox">{t('requests.add.handsOff')}</p>
				{/if}
				<SelectField id="{uid}-rules" label={t('requests.add.rules')} value={rules} options={ruleOpts} hint={t('requests.add.rulesHint')} onpick={(v) => onrules?.(rulesOptions.indexOf(v))} />
				<div class="b-field">
					<span class="b-lbl">{t('requests.add.tags')}</span>
					<TagInput id="{uid}-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
				</div>
				<SelectField id="{uid}-gate" label={t('requests.addMovie.gate')} value={gate} options={gateOpts} hint={gateHelp} onpick={(v) => ongate?.(v)} />
				<CheckLine label={t('requests.add.keep')} hint={t('requests.addMovie.keepHint')} on={keep} onchange={(v) => onkeep?.(v)} />
				<CheckLine label={t('requests.add.search')} hint={t('requests.addMovie.searchHint')} on={search} onchange={(v) => onsearch?.(v)} />
				<CheckLine label={t('requests.add.more')} hint={t('requests.addMovie.moreHint')} on={more} onchange={(v) => onmore?.(v)} />
					{#if more}
					<fieldset class="b-more">
						<legend class="b-legend">{t('requests.add.moreLegend')}</legend>
						<div class="b-field">
							<label class="b-lbl" for="{uid}-more-name">{t('requests.add.moreName')}</label>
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
				{#if error}<p class="b-err" role="alert">{error}</p>{/if}
			{/if}
		</div>
		{#if half === 'form'}
			<footer class="b-foot">
				<Button variant="plain" size="sm" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
				<Button variant="secondary" size="sm" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
				<Button variant="primary" size="sm" class="b-grow" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
			</footer>
		{:else if canUndo}
			<div class="b-undozone">
				<Button variant="plain" size="sm" onclick={() => onundo?.()} busy={undoBusy}>{t('library.movieAdd.undo')}</Button>
			</div>
		{/if}
	</div>
{/if}

<style>
	.b-root {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.b-head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-4) var(--s-4) var(--s-4) var(--s-5);
		background: var(--surface-2);
		border-bottom: var(--border-w) solid var(--line);
	}
	.b-poster {
		flex: none;
		width: 64px;
	}
	.b-titles {
		flex: 1;
		min-width: 0;
	}
	.b-titles h2 {
		margin: 0;
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		overflow-wrap: anywhere;
	}
	.b-status {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	/* The close button keeps a full touch target on a phone. */
	@media (pointer: coarse) {
		.b-head :global(.ui-ibtn) {
			width: var(--tap);
			height: var(--tap);
		}
	}
	.b-body {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.b-field {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.b-lbl {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.b-more {
		margin: 0;
		padding: var(--s-3) 0 var(--s-1) var(--s-4);
		border: 0;
		border-inline-start: var(--border-w) solid var(--line-strong);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.b-legend {
		padding: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	.b-nbox {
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
	.b-nbox :global(.b-ul) {
		text-decoration: underline;
		color: var(--text);
	}
	.b-hintline {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.b-err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.b-skbox {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.b-foot {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
	/* The three actions keep one row on a phone: the buttons give up inline padding. */
	@media (max-width: 767px) {
		.b-foot :global(.ui-btn) {
			padding-inline: var(--s-3);
		}
	}
	/* Undo stands apart from the choices in its own zone under them. */
	.b-undozone {
		display: flex;
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
	.b-foot :global(.b-grow) {
		flex: 1;
		min-width: 0;
	}
</style>
