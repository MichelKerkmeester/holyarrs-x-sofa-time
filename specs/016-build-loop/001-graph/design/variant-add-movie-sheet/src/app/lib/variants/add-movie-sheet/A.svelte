<script lang="ts">
	// Form A, value rows: every setting is one row with its name at the start and its
	// current value at the end, and a press opens the app's own menu with the choices,
	// the chosen one checked. The on-off settings are rows with a switch at the end.
	// One calm column with hairlines and no fills. Undo is the last row of the group,
	// under its own hairline, so it stands beside the ordinary choices without being
	// the main action. The form's three actions sit in one row that never wraps.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Button from '#lib/ui/Button.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import Words from '#lib/ui/Words.svelte';
	import { to } from '#lib/core/paths.ts';
	import SheetHead from './SheetHead.svelte';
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
	const gateWord = $derived(gateOptions.find((g) => g.value === gate)?.label ?? gate);
	const gateHelp = $derived(gateOptions.find((g) => g.value === gate)?.help ?? '');
	const ruleItems = $derived<MenuItem[]>(rulesOptions.map((label, i) => ({ label, checked: label === rules, onselect: () => onrules?.(i) })));
	const gateItems = $derived<MenuItem[]>(gateOptions.map((g) => ({ label: g.label, sub: g.help, checked: g.value === gate, onselect: () => ongate?.(g.value) })));
	const folderItems = $derived<MenuItem[]>(folderOptions.map((label, i) => ({ label, checked: label === folder, onselect: () => onfolder?.(i) })));
	const moreFolderItems = $derived<MenuItem[]>((moreFolderOptions ?? folderOptions).map((label) => ({ label, checked: label === moreFolder, onselect: () => onversion?.('folder', label) })));
	const sameFolder = $derived(moreSameFolder ?? moreFolder === folder);
</script>

{#snippet rowMenu(label: string, value: string, items: MenuItem[])}
	<Menu {label} {items} variant="row" align="start" width={280}>
		{#snippet trigger()}
			<span class="a-lbl">{label}</span>
			<span class="a-val">{value}<Icon name="chevronDown" size={16} /></span>
		{/snippet}
	</Menu>
{/snippet}

{#snippet switchRow(label: string, hint: string, on: boolean, flip: (v: boolean) => void)}
	<label class="a-srow">
		<span class="a-slbl"><b>{label}</b><span class="a-shint">{hint}</span></span>
		<span class="switch"><input type="checkbox" checked={on} onchange={(e) => flip(e.currentTarget.checked)} /><span class="sw"></span></span>
	</label>
{/snippet}

{#snippet skeleton()}
	<div class="a-skbox" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn)"></span>
		{/each}
	</div>
{/snippet}

{#snippet failedNotice()}
	<p class="a-nbox" role="alert">
		<span>{t('library.import.foldersFailed')}</span>
		<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
	</p>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}{@render failedNotice()}{:else if handsOff}<p class="a-nbox">{t('requests.add.handsOff')}</p>{:else if error}<p class="a-err" role="alert">{error}</p>{/if}
{:else}
	<div class="a-root">
		<SheetHead {title} {onclose} />
		<div class="a-body">
		{#if half === 'added'}
			{#if loading}
				{@render skeleton()}
			{:else}
				<p class="a-added" role="status">{t('library.movieAdd.added', { name })}</p>
				<div class="a-group">
					<div class="a-row">{@render rowMenu(t('library.movieAdd.quality'), rules, ruleItems)}</div>
					<div class="a-row">{@render rowMenu(t('library.movieAdd.startLooking'), gateWord, gateItems)}</div>
					{#if canUndo}
						<div class="a-row">
							<button class="a-undo" type="button" onclick={() => onundo?.()} disabled={undoBusy} aria-busy={undoBusy || undefined}>
								<span>{t('library.movieAdd.undo')}</span>
							</button>
						</div>
					{/if}
				</div>
			{/if}
		{:else if loading}
			{@render skeleton()}
		{:else}
			{#if late}<p class="a-hintline" role="status">{t('requests.add.defaultsLate')}</p>{/if}
			<div class="a-group">
				{#if foldersFailed}
					<div class="a-row a-nrow" role="alert">
						<span>{t('library.import.foldersFailed')}</span>
						<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
					</div>
				{:else if noFolders}
					<div class="a-row a-nrow"><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="a-ul" /></div>
				{:else}
					{#if !handsOff}
						<div class="a-row a-col">
							{@render rowMenu(t('requests.add.folder'), folder, folderItems)}
							{#if placeNote}<p class="a-note">{placeNote}</p>{/if}
						</div>
					{:else}
						<div class="a-row a-nrow"><span>{t('requests.add.handsOff')}</span></div>
					{/if}
					<div class="a-row a-col">
						{@render rowMenu(t('requests.add.rules'), rules, ruleItems)}
						<p class="a-note">{t('requests.add.rulesHint')}</p>
					</div>
					<div class="a-row a-col a-tags">
						<span class="a-lbl">{t('requests.add.tags')}</span>
						<TagInput id="add-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
					</div>
					<div class="a-row a-col">
						{@render rowMenu(t('requests.addMovie.gate'), gateWord, gateItems)}
						{#if gateHelp}<p class="a-note">{gateHelp}</p>{/if}
					</div>
					{@render switchRow(t('requests.add.keep'), t('requests.addMovie.keepHint'), keep, (v) => onkeep?.(v))}
					{@render switchRow(t('requests.add.search'), t('requests.addMovie.searchHint'), search, (v) => onsearch?.(v))}
					{@render switchRow(t('requests.add.more'), t('requests.addMovie.moreHint'), more, (v) => onmore?.(v))}
					{#if more}
						<div class="a-more">
							<div class="a-row a-col a-pad">
								<label class="a-lbl" for="a-more-name">{t('requests.add.moreName')}</label>
								<input id="a-more-name" class="input" value={moreName} maxlength="40" oninput={(e) => onversion?.('name', e.currentTarget.value)} />
							</div>
							<div class="a-row">{@render rowMenu(t('requests.add.moreRules'), moreRules, ruleItems)}</div>
							<div class="a-row a-col">
								{@render rowMenu(t('requests.add.moreFolder'), moreFolder, moreFolderItems)}
								{#if sameFolder}<p class="a-note">{t('requests.addMovie.sameFolder', { label: moreName.trim() || '4K' })}</p>{/if}
							</div>
						</div>
					{/if}
				{/if}
				{@render switchRow(t('requests.add.follow'), t('requests.add.followHint'), follow, (v) => onfollow?.(v))}
			</div>
			{#if error}<p class="a-err" role="alert">{error}</p>{/if}
		{/if}
	</div>
	{#if half === 'form'}
			<footer class="a-foot">
				<Button variant="plain" size="sm" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
				<Button variant="secondary" size="sm" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
				<Button variant="primary" size="sm" class="a-grow" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
			</footer>
		{/if}
	</div>
{/if}

<style>
	.a-root {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.a-body {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.a-added {
		margin: 0;
		color: var(--text);
		font: var(--t-body);
	}
	.a-group {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
	}
	.a-row + .a-row,
	.a-row + .a-srow,
	.a-srow + .a-row,
	.a-srow + .a-srow,
	.a-more + .a-srow,
	.a-srow + .a-more {
		border-top: var(--border-w) solid var(--line);
	}
	.a-row {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	/* A notice takes the place of a row inside the group, with its own action. */
	.a-nrow {
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		font: var(--t-callout);
		overflow-wrap: anywhere;
	}
	.a-row :global(.ui-pop) {
		display: flex;
		width: 100%;
	}
	.a-row :global(.trigger.row) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		border-radius: 0;
		text-align: start;
	}
	.a-row :global(.trigger.row:hover) {
		background: var(--surface-2);
	}
	.a-lbl {
		flex: none;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	/* The value sits at the end of the row; when the name and the value do not fit
	   on one line, the value takes the next line whole and stays at the end. */
	.a-val {
		display: inline-flex;
		align-items: center;
		justify-content: flex-end;
		flex: 1 1 auto;
		gap: var(--s-1);
		min-width: 0;
		color: var(--text-muted);
		font: var(--t-callout);
		text-align: end;
		overflow-wrap: anywhere;
	}
	.a-val :global(svg) {
		flex: none;
		color: var(--text-faint);
	}
	.a-note {
		margin: 0;
		padding: 0 var(--s-4) var(--s-2);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.a-tags {
		gap: var(--s-2);
		padding: var(--s-2) var(--s-4);
	}
	.a-srow {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-4);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		cursor: pointer;
	}
	.a-slbl {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.a-slbl b {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.a-shint {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.a-undo {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		cursor: pointer;
		text-align: start;
	}
	.a-undo:hover {
		background: var(--surface-2);
	}
	.a-undo:focus-visible {
		outline: none;
		box-shadow: inset var(--focus-ring);
	}
	.a-undo:disabled {
		opacity: var(--disabled-opacity);
		cursor: not-allowed;
	}
	.a-more {
		border-top: var(--border-w) solid var(--line);
		border-inline-start: var(--s-1) solid var(--line-strong);
		margin-inline-start: var(--s-4);
	}
	.a-pad {
		gap: var(--s-2);
		padding: var(--s-2) var(--s-4);
	}
	.a-nbox {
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
	.a-nbox :global(.a-ul) {
		text-decoration: underline;
		color: var(--text);
	}
	.a-hintline {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.a-err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.a-skbox {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.a-foot {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
	/* The three actions keep one row on a phone: the buttons give up inline padding. */
	@media (max-width: 767px) {
		.a-foot :global(.ui-btn) {
			padding-inline: var(--s-3);
		}
	}
	.a-foot :global(.a-grow) {
		flex: 1;
		min-width: 0;
	}
</style>
