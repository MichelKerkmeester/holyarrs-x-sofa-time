<script lang="ts">
	// Form C, choice rows: no dropdowns anywhere. Every choice is its own row with the
	// name, its consequence line under it where one exists, and the chosen row marked
	// with a check at the side on a soft fill. The on-off settings are ticked rows in
	// the same language. One calm column with hairlines. Undo is a quiet full-width
	// button under the choices, and the form's three actions sit in one row.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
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
	const moreFolders = $derived(moreFolderOptions ?? folderOptions);
	const sameFolder = $derived(moreSameFolder ?? moreFolder === folder);
	let uid = $props.id();
</script>

{#snippet skeleton()}
	<div class="c-skbox" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn)"></span>
		{/each}
	</div>
{/snippet}

{#snippet failedNotice()}
	<p class="c-nbox" role="alert">
		<span>{t('library.import.foldersFailed')}</span>
		<Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button>
	</p>
{/snippet}

{#snippet pickRows(groupLabel: string, name: string, options: { value: string; label: string; help?: string }[], chosen: string, pick: (value: string) => void)}
	<div class="c-group" role="radiogroup" aria-label={groupLabel}>
		<p class="c-lbl">{groupLabel}</p>
		{#each options as o (o.value)}
			<label class="c-row" class:c-on={o.value === chosen}>
				<input type="radio" name="{uid}-{name}" value={o.value} checked={o.value === chosen} onchange={() => pick(o.value)} />
				<span class="c-name">{o.label}{#if o.help}<span class="c-help">{o.help}</span>{/if}</span>
				{#if o.value === chosen}<span class="c-check"><Icon name="check" size={18} /></span>{/if}
			</label>
		{/each}
	</div>
{/snippet}

{#snippet tickRow(label: string, hint: string, on: boolean, flip: (v: boolean) => void)}
	<label class="c-row c-tick">
		<input type="checkbox" checked={on} onchange={(e) => flip(e.currentTarget.checked)} />
		<span class="c-name"><b>{label}</b><span class="c-help">{hint}</span></span>
	</label>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}{@render failedNotice()}{:else if handsOff}<p class="c-nbox">{t('requests.add.handsOff')}</p>{:else if error}<p class="c-err" role="alert">{error}</p>{/if}
{:else}
	<div class="c-root">
		<SheetHead {title} {onclose} />
		<div class="c-body">
		{#if half === 'added'}
			{#if loading}
				{@render skeleton()}
			{:else}
				<p class="c-added" role="status">{t('library.movieAdd.added', { name })}</p>
				{#if notSearching}<p class="c-hintline">{t('library.movieAdd.notSearching')}</p>{/if}
				{@render pickRows(t('library.movieAdd.quality'), 'quality', rulesOptions.map((r) => ({ value: r, label: r })), rules, (v) => onrules?.(rulesOptions.indexOf(v)))}
				{@render pickRows(t('library.movieAdd.startLooking'), 'gate', gateOptions.map((g) => ({ value: g.value, label: g.label })), gate, (v) => ongate?.(v))}
			{/if}
		{:else if loading}
			{@render skeleton()}
		{:else}
			{#if late}<p class="c-hintline" role="status">{t('requests.add.defaultsLate')}</p>{/if}
			{#if foldersFailed}
				{@render failedNotice()}
			{:else if noFolders}
				<p class="c-nbox"><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="c-ul" /></p>
			{:else}
				{#if !handsOff}
					{@render pickRows(t('requests.add.folder'), 'folder', folderOptions.map((f) => ({ value: f, label: f })), folder, (v) => onfolder?.(folderOptions.indexOf(v)))}
					{#if placeNote}<p class="c-note">{placeNote}</p>{/if}
				{:else}
					<p class="c-nbox">{t('requests.add.handsOff')}</p>
				{/if}
				{@render pickRows(t('requests.add.rules'), 'rules', rulesOptions.map((r) => ({ value: r, label: r })), rules, (v) => onrules?.(rulesOptions.indexOf(v)))}
				<p class="c-note">{t('requests.add.rulesHint')}</p>
				<div class="c-field">
					<span class="c-lbl">{t('requests.add.tags')}</span>
					<TagInput id="c-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
				</div>
				{@render pickRows(t('requests.addMovie.gate'), 'formgate', gateOptions.map((g) => ({ value: g.value, label: g.label, help: g.help })), gate, (v) => ongate?.(v))}
				<div class="c-ticks">
					{@render tickRow(t('requests.add.keep'), t('requests.addMovie.keepHint'), keep, (v) => onkeep?.(v))}
					{@render tickRow(t('requests.add.search'), t('requests.addMovie.searchHint'), search, (v) => onsearch?.(v))}
					{@render tickRow(t('requests.add.more'), t('requests.addMovie.moreHint'), more, (v) => onmore?.(v))}
				</div>
				{#if more}
					<div class="c-more">
						<div class="c-field">
							<label class="c-lbl" for="c-more-name">{t('requests.add.moreName')}</label>
							<input id="c-more-name" class="input" value={moreName} maxlength="40" oninput={(e) => onversion?.('name', e.currentTarget.value)} />
						</div>
						{@render pickRows(t('requests.add.moreRules'), 'morerules', rulesOptions.map((r) => ({ value: r, label: r })), moreRules, (v) => onversion?.('rules', v))}
						{#if folderOptions.length}
							{@render pickRows(t('requests.add.moreFolder'), 'morefolder', moreFolders.map((f) => ({ value: f, label: f })), moreFolder, (v) => onversion?.('folder', v))}
							{#if sameFolder}<p class="c-note">{t('requests.addMovie.sameFolder', { label: moreName.trim() || '4K' })}</p>{/if}
						{/if}
					</div>
					{/if}
				{/if}
				<div class="c-ticks">
					{@render tickRow(t('requests.add.follow'), t('requests.add.followHint'), follow, (v) => onfollow?.(v))}
				</div>
				{#if error}<p class="c-err" role="alert">{error}</p>{/if}
			{/if}
		</div>
		{#if half === 'form' || canUndo}
			<footer class="c-foot">
				{#if half === 'added'}
					<Button variant="plain" size="sm" full onclick={() => onundo?.()} busy={undoBusy}>{t('library.movieAdd.undo')}</Button>
				{:else}
					<Button variant="plain" size="sm" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
					<Button variant="secondary" size="sm" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
					<Button variant="primary" size="sm" class="c-grow" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
				{/if}
			</footer>
		{/if}
	</div>
{/if}

<style>
	.c-root {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.c-body {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.c-added {
		margin: 0;
		color: var(--text);
		font: var(--t-body);
	}
	.c-group {
		display: flex;
		flex-direction: column;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
	}
	.c-lbl {
		margin: 0;
		padding: var(--s-2) var(--s-4) 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
	}
	.c-row {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		cursor: pointer;
	}
	.c-row + .c-row {
		border-top: var(--border-w) solid var(--line);
	}
	.c-lbl + .c-row {
		border-top: 0;
	}
	.c-row:hover {
		background: var(--surface-2);
	}
	.c-row input {
		position: absolute;
		opacity: 0;
		width: var(--s-5);
		height: var(--s-5);
		margin: 0;
		pointer-events: none;
	}
	.c-row:has(input:focus-visible) {
		outline: none;
		box-shadow: inset var(--focus-ring);
	}
	.c-on {
		background: var(--surface-2);
	}
	.c-name {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		color: var(--text);
		font: var(--t-callout);
		overflow-wrap: anywhere;
	}
	.c-name b {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.c-help {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.c-check {
		flex: none;
		display: grid;
		place-items: center;
		color: var(--accent-text);
	}
	.c-tick input {
		position: static;
		opacity: 1;
		flex: none;
		width: var(--s-5);
		height: var(--s-5);
		accent-color: var(--ha-red-press);
		pointer-events: auto;
	}
	.c-ticks {
		display: flex;
		flex-direction: column;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
	}
	.c-note {
		margin: calc(-1 * var(--s-3)) 0 0;
		padding: 0 var(--s-1);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.c-field {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.c-field .c-lbl {
		padding: 0;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.c-more {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		padding: var(--s-3) 0 var(--s-1) var(--s-4);
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	.c-nbox {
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
	.c-nbox :global(.c-ul) {
		text-decoration: underline;
		color: var(--text);
	}
	.c-hintline {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
	.c-err {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.c-skbox {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.c-foot {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-4) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
	/* The three actions keep one row on a phone: the buttons give up inline padding. */
	@media (max-width: 767px) {
		.c-foot :global(.ui-btn) {
			padding-inline: var(--s-3);
		}
	}
	.c-foot :global(.c-grow) {
		flex: 1;
		min-width: 0;
	}
</style>
