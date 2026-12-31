<script lang="ts">
	// The present component, redrawn for the variant part page: the real AddMovieDialog
	// opens the real Sheet part as an overlay, which a cropped picture cannot capture,
	// so this copy draws the same two halves inline, driven by the shared props. Its
	// markup keeps the present file's own classes on purpose, so the now picture shows
	// the present form exactly, footer wrap included. The header copies the Sheet
	// part's own header, its close button size included.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import TagInput from '#lib/ui/TagInput.svelte';
	import Words from '#lib/ui/Words.svelte';
	import { to } from '#lib/core/paths.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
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
	<div class="form-sk" aria-busy="true" aria-label={t('requests.add.loadingDefaults')}>
		{#each [0, 1, 2] as i (i)}
			<span class="sk sk-line" style="width: 30%"></span>
			<span class="sk" style="height: var(--tap); border-radius: var(--r-btn); margin-bottom: var(--s-2)"></span>
		{/each}
	</div>
{/snippet}

{#if !chrome}
	{#if loading}{@render skeleton()}{:else if foldersFailed}
		<p class="notice warn failed" role="alert"><span>{t('library.import.foldersFailed')}</span><Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button></p>
	{:else if handsOff}<p class="notice warn">{t('requests.add.handsOff')}</p>{:else if error}<p class="form-error" role="alert">{error}</p>{/if}
{:else}
	<div class="now-root">
		<header class="now-head">
			<h2>{title}</h2>
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => onclose?.()} />
		</header>
		{#if half === 'added'}
			<div class="now-body">
			{#if loading}
				{@render skeleton()}
			{:else}
				<p class="mv-status" role="status">{t('library.movieAdd.added', { name })}</p>
				{#if notSearching}<p class="hint">{t('library.movieAdd.notSearching')}</p>{/if}
				<div class="field">
					<label for="{uid}-quality">{t('library.movieAdd.quality')}</label>
					<select id="{uid}-quality" class="input" value={rules} onchange={(e) => onrules?.(rulesOptions.indexOf(e.currentTarget.value))}>
						{#each ruleOpts as o (o.value)}<option value={o.value} selected={o.value === rules}>{o.label}</option>{/each}
					</select>
				</div>
				<div class="field">
					<label for="{uid}-gate">{t('library.movieAdd.startLooking')}</label>
					<select id="{uid}-gate" class="input" value={gate} onchange={(e) => ongate?.(e.currentTarget.value)}>
						{#each gateOpts as o (o.value)}<option value={o.value} selected={o.value === gate}>{o.label}</option>{/each}
					</select>
				</div>
			{/if}
		</div>
		{#if canUndo}
			<footer class="now-foot">
				<Button variant="secondary" onclick={() => onundo?.()} busy={undoBusy}>{t('library.movieAdd.undo')}</Button>
			</footer>
		{/if}
	{:else}
		<div class="now-body">
			{#if loading}
				{@render skeleton()}
			{:else}
				<form class="sheet-form" onsubmit={(e) => e.preventDefault()}>
					{#if late}<p class="hint" role="status">{t('requests.add.defaultsLate')}</p>{/if}
					{#if foldersFailed}
						<p class="notice warn failed" role="alert"><span>{t('library.import.foldersFailed')}</span><Button size="sm" onclick={() => onretry?.()}>{t('discover.titleLibrary.tryAgain')}</Button></p>
					{:else if noFolders}
						<p class="notice warn"><span><Words key="requests.add.noFolder.movie" links={{ a: to('/settings/library-folders') }} linkClass="ul" /></span></p>
					{:else}
						{#if handsOff}
							<p class="hint">{t('requests.add.handsOff')}</p>
						{:else}
							<div class="field">
								<label for="{uid}-folder">{t('requests.add.folder')}</label>
								<select id="{uid}-folder" class="input" value={folder} onchange={(e) => onfolder?.(folderOptions.indexOf(e.currentTarget.value))}>
									{#each folderOpts as o (o.value)}<option value={o.value} selected={o.value === folder}>{o.label}</option>{/each}
								</select>
								{#if placeNote}<span class="hint">{placeNote}</span>{/if}
							</div>
						{/if}
						<div class="field">
							<label for="{uid}-rules">{t('requests.add.rules')}</label>
							<select id="{uid}-rules" class="input" value={rules} onchange={(e) => onrules?.(rulesOptions.indexOf(e.currentTarget.value))}>
								{#each ruleOpts as o (o.value)}<option value={o.value} selected={o.value === rules}>{o.label}</option>{/each}
							</select>
							<span class="hint">{t('requests.add.rulesHint')}</span>
						</div>
					<div class="field">
						<label for="{uid}-tags">{t('requests.add.tags')}</label>
						<TagInput id="{uid}-tags" bind:value={() => tags, (v) => ontags?.(v)} testid="add-tags" />
					</div>
					<div class="field">
						<label for="{uid}-formgate">{t('requests.addMovie.gate')}</label>
						<select id="{uid}-formgate" class="input" value={gate} onchange={(e) => ongate?.(e.currentTarget.value)}>
							{#each gateOpts as o (o.value)}<option value={o.value} selected={o.value === gate}>{o.label}</option>{/each}
						</select>
						<span class="hint">{gateHelp}</span>
					</div>
					<label class="checkline">
						<input type="checkbox" checked={keep} onchange={(e) => onkeep?.(e.currentTarget.checked)} />
						<span><b>{t('requests.add.keep')}</b><br /><span class="hint">{t('requests.addMovie.keepHint')}</span></span>
					</label>
					<label class="checkline">
						<input type="checkbox" checked={search} onchange={(e) => onsearch?.(e.currentTarget.checked)} />
						<span><b>{t('requests.add.search')}</b><br /><span class="hint">{t('requests.addMovie.searchHint')}</span></span>
					</label>
					<label class="checkline">
						<input type="checkbox" checked={more} onchange={(e) => onmore?.(e.currentTarget.checked)} />
						<span><b>{t('requests.add.more')}</b><br /><span class="hint">{t('requests.addMovie.moreHint')}</span></span>
					</label>
					{#if more}
						<fieldset class="more">
							<legend class="sr-only">{t('requests.add.moreLegend')}</legend>
							<div class="field">
								<label for="{uid}-more-name">{t('requests.add.moreName')}</label>
								<input id="{uid}-more-name" class="input" value={moreName} maxlength="40" oninput={(e) => onversion?.('name', e.currentTarget.value)} />
							</div>
							<div class="field">
								<label for="{uid}-more-rules">{t('requests.add.moreRules')}</label>
								<select id="{uid}-more-rules" class="input" value={moreRules} onchange={(e) => onversion?.('rules', e.currentTarget.value)}>
									{#each ruleOpts as o (o.value)}<option value={o.value} selected={o.value === moreRules}>{o.label}</option>{/each}
								</select>
							</div>
							{#if folderOptions.length}
								<div class="field">
									<label for="{uid}-more-folder">{t('requests.add.moreFolder')}</label>
									<select id="{uid}-more-folder" class="input" value={moreFolder} onchange={(e) => onversion?.('folder', e.currentTarget.value)}>
										{#each moreFolderOpts as o (o.value)}<option value={o.value} selected={o.value === moreFolder}>{o.label}</option>{/each}
									</select>
									{#if sameFolder}<span class="hint">{t('requests.addMovie.sameFolder', { label: moreName.trim() || '4K' })}</span>{/if}
								</div>
							{/if}
						</fieldset>
					{/if}
					{/if}
					<label class="checkline">
						<input type="checkbox" checked={follow} onchange={(e) => onfollow?.(e.currentTarget.checked)} />
						<span><b>{t('requests.add.follow')}</b><br /><span class="hint">{t('requests.add.followHint')}</span></span>
					</label>
					{#if error}<p class="form-error" role="alert">{error}</p>{/if}
				</form>
			{/if}
		</div>
		<footer class="now-foot">
			<Button variant="plain" onclick={() => oncancel?.()}>{t('requests.add.cancel')}</Button>
			<Button variant="secondary" onclick={() => onlater?.()} disabled={busy || blocked} title={t('requests.add.laterHint')}>{t('requests.add.later')}</Button>
			<Button variant="primary" onclick={() => onadd?.()} disabled={blocked} busy={busy}>{t('requests.add.submit')}</Button>
		</footer>
		{/if}
	</div>
{/if}

<style>
	/* The present sheet's own look: the Sheet part's body padding and footer row. */
	.now-root {
		display: flex;
		flex-direction: column;
		flex: 1 1 auto;
		min-height: 0;
	}
	.now-head {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-4) var(--s-4) var(--s-2) var(--s-5);
	}
	.now-head h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		padding-top: var(--s-1);
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		overflow-wrap: anywhere;
	}
	.now-body {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		flex: 1 1 auto;
		min-height: 0;
		overflow: auto;
		padding: var(--s-2) var(--s-5) var(--s-5);
	}
	.mv-status {
		margin: 0 0 var(--s-3);
		color: var(--text);
		font: var(--t-body);
	}
	.failed {
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
	}
	/* The present file's own overrides of the global notice and error lines. */
	.now-root :global(.notice) {
		gap: var(--s-2);
		margin: 0;
		padding: var(--s-3);
		border: 0;
		font: var(--t-callout);
	}
	.now-root :global(.notice.warn) {
		color: var(--text);
	}
	.now-root :global(.form-error) {
		margin: var(--s-2) 0 0;
		color: var(--fail);
		font: var(--t-callout);
	}
	.sheet-form {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.more {
		margin: var(--s-3) 0 0;
		padding: var(--s-3) 0 0 var(--s-4);
		border: 0;
		border-inline-start: calc(var(--border-w) * 2) solid var(--line-strong);
	}
	.form-sk {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.now-foot {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: var(--s-2);
		padding: var(--s-3) var(--s-5) calc(var(--s-4) + env(safe-area-inset-bottom));
		border-top: var(--border-w) solid var(--line);
	}
</style>
