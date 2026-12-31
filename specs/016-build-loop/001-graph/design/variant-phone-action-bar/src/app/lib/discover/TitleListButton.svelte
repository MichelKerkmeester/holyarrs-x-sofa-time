<script lang="ts">
	// The lists button of the title page (phase 008 of feature 02). The pill
	// reads Add to list, 1 list or N lists, and its bookmark fills from one
	// list up. It opens the picker: a popover on desktop, the sheet on the
	// phone. The picker lists every list with its size, ticks the title in
	// and out, and creates a new list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { sized } from '#lib/core/tmdb-image.ts';
	import type { TitleMarks, ListMembership } from './title-marks.svelte.ts';
	import type { BarFace } from '#lib/variants/phone-action-bar/types.ts';

	let {
		marks,
		kind,
		tmdb,
		name,
		poster,
		phone = false,
		watched = false,
		compact = false,
		face = 'icon'
	}: {
		marks: TitleMarks;
		kind: string;
		tmdb: string;
		name: string;
		poster?: string | null;
		phone?: boolean;
		watched?: boolean;
		compact?: boolean;
		face?: BarFace;
	} = $props();

	const counted = $derived(marks.counted(watched));
	const count = $derived(counted.length);
	const label = $derived(
		count === 0 ? t('discover.titleLists.addToList') : count === 1 ? t('discover.titleLists.oneList') : t('discover.titleLists.nLists', { n: count })
	);
	// The control hides when the lists read failed, as the Kid rule says.
	const shown = $derived(marks.loaded && !!marks.lists);
	const line = $derived(
		count === 0
			? t('discover.titleLists.isOnNone', { title: name })
			: count === 1
				? t('discover.titleLists.isOnOne', { title: name })
				: t('discover.titleLists.isOn', { title: name, n: count })
	);

	let popOpen = $state(false);
	let sheetOpen = $state(false);
	let newOpen = $state(false);
	let newName = $state('');

	// The Watchlist row and button use the message word, never the stored name.
	function listName(l: ListMembership) {
		return l.kind === 'watchlist' ? t('discover.titleLists.watchlist') : l.name;
	}

	// A watched title reads unticked on the Watchlist, though its stored item
	// stays. Only the owner unticks a shared list.
	function rowOn(l: ListMembership) {
		return l.present && !(l.kind === 'watchlist' && watched);
	}

	function rowDisabled(l: ListMembership) {
		if (l.kind === 'watchlist' && watched) return true;
		if (l.owner_id > 0 && l.present) return true;
		return false;
	}

	function sizeWord(l: ListMembership) {
		const just = marks.justAdded[l.list_id];
		if (just !== undefined) return t('discover.titleLists.justAdded', { n: just });
		const s = marks.sizes[l.list_id];
		if (!s) return '';
		return s.allShows ? t('discover.titleLists.nShows', { n: s.count }) : t('discover.titleLists.nTitles', { n: s.count });
	}

	async function toggleRow(l: ListMembership) {
		if (rowDisabled(l)) return;
		if (l.present) await marks.untick(l);
		else await marks.tick(l, kind, tmdb);
	}

	async function saveNew() {
		const word = newName.trim();
		if (!word) return;
		try {
			await marks.newList(word, kind, tmdb);
			newName = '';
			newOpen = false;
		} catch {
			// The typed name stays, so a failed save can be pressed again.
		}
	}
</script>

{#snippet rows()}
	<div class="lp-rows">
		{#each marks.lists ?? [] as l (l.list_id)}
			{@const just = marks.justAdded[l.list_id] !== undefined}
			<button
				type="button"
				class="lp-row"
				class:just
				role="checkbox"
				aria-checked={rowOn(l)}
				disabled={rowDisabled(l)}
				onclick={() => void toggleRow(l)}
				data-testid={`list-row-${l.list_id}`}
			>
				<span class="lp-box" class:on={rowOn(l)} aria-hidden="true">{#if rowOn(l)}<Icon name="check" size={13} />{/if}</span>
				<span class="lp-name">
					{listName(l)}
					{#if l.owner_id > 0}<small>{l.owner_display_name}</small>{/if}
					{#if l.kind === 'watchlist' && watched}<small>{t('discover.titleLists.watchlistNote')}</small>{/if}
				</span>
				<span class="lp-size" class:just>{sizeWord(l)}</span>
			</button>
		{/each}
		<button type="button" class="lp-row" onclick={() => (newOpen = !newOpen)} data-testid="list-new">
			<span class="lp-box new" aria-hidden="true"><Icon name="plus" size={13} /></span>
			<span class="lp-name">{t('discover.titleLists.newList')}</span>
		</button>
		{#if newOpen}
			<div class="lp-new">
				<input
					bind:value={newName}
					placeholder={t('discover.titleLists.newList')}
					aria-label={t('discover.titleLists.newList')}
					onkeydown={(e) => { if (e.key === 'Enter') void saveNew(); else if (e.key === 'Escape') newOpen = false; }}
					data-testid="list-new-name"
				/>
				<Button variant="primary" size="sm" onclick={() => void saveNew()} data-testid="list-new-save">{t('discover.titleLists.create')}</Button>
			</div>
		{/if}
	</div>
{/snippet}

{#if shown}
	{#if compact && face === 'row'}
		<button type="button" class="lp-row-face" onclick={() => { sheetOpen = true; void marks.openPicker(); }} data-testid="hero-lists-phone">
			<Icon name="bookmark" size={18} filled={count > 0} /><span>{label}</span>
		</button>
	{:else if compact && face === 'label'}
		<button type="button" class="lp-label" onclick={() => { sheetOpen = true; void marks.openPicker(); }} data-testid="hero-lists-phone">
			<Icon name="bookmark" size={20} filled={count > 0} /><span class="w">{label}</span>
		</button>
	{:else if compact}
		<button type="button" class="lp-compact" aria-label={label} onclick={() => { sheetOpen = true; void marks.openPicker(); }} data-testid="hero-lists-phone">
			<Icon name="bookmark" filled={count > 0} />
		</button>
	{:else if phone}
		<ActionButton icon="bookmark" pill {label} caption={label} onclick={() => { sheetOpen = true; void marks.openPicker(); }} data-testid="hero-lists">
			{#snippet glyph()}<Icon name="bookmark" size={18} filled={count > 0} />{/snippet}
		</ActionButton>
	{:else}
		<span class="lp-pop" data-testid="hero-lists">
			<Popover {label} width={330} portal panelClass="lists-pop" bind:open={popOpen} onopen={() => void marks.openPicker()}>
				{#snippet trigger()}
					<Icon name="bookmark" size={18} filled={count > 0} />
					<span class="cap">{label}</span>
				{/snippet}
				<div class="lp-head">
					<h2>{t('discover.titleLists.yourLists')}</h2>
					<p>{line}</p>
				</div>
				{@render rows()}
			</Popover>
		</span>
	{/if}
{/if}

<!-- The phone picker: the same rows in a sheet, with the poster and Done. -->
<Sheet bind:open={sheetOpen} title={t('discover.titleLists.yourLists')} hideTitle size="sm" placement="auto">
	<div class="lp-sheet-head">
		{#if poster}<img class="lp-poster" src={sized(poster, 'poster', 92)} alt="" />{/if}
		<div class="lp-titles">
			<h2>{t('discover.titleLists.yourLists')}</h2>
			<p>{line}</p>
		</div>
		<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (sheetOpen = false)} />
	</div>
	{@render rows()}
	{#snippet footer()}
		<Button variant="primary" full onclick={() => (sheetOpen = false)} data-testid="lists-done">{t('discover.titleLists.done')}</Button>
	{/snippet}
</Sheet>

<style>
	.lp-compact { display: grid; place-items: center; width: var(--tap); height: var(--tap); padding: 0; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); cursor: pointer; }
	.lp-compact:hover { background: var(--surface-3); }
	.lp-compact:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* The labelled faces keep the same word and the same sheet as the icon. */
	.lp-label { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); min-width: var(--tap); min-height: var(--tap); padding: var(--s-1) var(--s-2); border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-caption); cursor: pointer; }
	.lp-label:hover { background: var(--surface-3); }
	.lp-label:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.lp-label .w { max-width: 100%; text-align: center; }
	.lp-row-face { display: flex; align-items: center; gap: var(--s-3); width: 100%; min-height: var(--tap); padding: 0 var(--s-3); border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-headline); text-align: start; cursor: pointer; }
	.lp-row-face:hover { background: var(--surface-2); }
	.lp-row-face:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* The desktop trigger is the hero pill, drawn with the on-art tokens. */
	.lp-pop { display: inline-flex; flex: none; }
	.lp-pop :global(.ui-pop > .trigger) {
		display: inline-flex; align-items: center; justify-content: flex-start; gap: var(--s-2); width: auto;
		height: var(--hero-btn, var(--tap)); min-width: var(--hero-btn, var(--tap)); padding: 0 var(--s-5) 0 var(--s-4);
		border: var(--border-w) solid var(--on-art-ring); border-radius: var(--r-btn); background: var(--on-art-fill); color: var(--on-art);
		font: var(--t-headline); white-space: nowrap;
	}
	.lp-pop :global(.ui-pop > .trigger:hover) { background: var(--on-art-fill-hover); color: var(--on-art); }
	.lp-pop :global(.ui-pop > .trigger .cap) { min-width: 0; overflow: clip visible; text-overflow: ellipsis; }
	.lp-head { padding: var(--s-2) var(--s-3); }
	.lp-head h2 { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.lp-head p { margin: var(--s-1) 0 0; color: var(--text-muted); font: var(--t-footnote); }
	.lp-rows { display: flex; flex-direction: column; gap: var(--s-1); padding: 0 var(--s-1) var(--s-1); }
	.lp-row {
		display: flex; align-items: center; gap: var(--s-2); width: 100%; min-height: var(--tap); padding: var(--s-1) var(--s-2);
		border-radius: var(--r-btn); background: none; color: var(--text); text-align: start; cursor: pointer;
	}
	.lp-row:hover { background: var(--surface-2); }
	.lp-row:disabled { opacity: var(--disabled-opacity); cursor: default; }
	.lp-row:disabled:hover { background: none; }
	.lp-row.just { background: color-mix(in srgb, var(--ok) 14%, transparent); }
	.lp-row.just:hover { background: color-mix(in srgb, var(--ok) 20%, transparent); }
	/* The tick box copies KeepTick's look; the row is one button, so the box is a span. */
	.lp-box {
		flex: none; display: grid; place-items: center; width: var(--s-6); height: var(--s-6);
		border: var(--border-w) solid color-mix(in srgb, var(--text) 50%, transparent); border-radius: var(--r-sm);
		background: none; color: transparent;
	}
	.lp-box.on { border-color: var(--ok); background: var(--ok); color: var(--text-on-red); }
	.lp-box.new { border-style: dashed; color: var(--text-muted); }
	.lp-name { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); font: var(--t-callout); font-weight: 600; }
	.lp-name small { color: var(--text-muted); font: var(--t-footnote); }
	.lp-size { flex: none; color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; }
	.lp-size.just { color: var(--ok-text); font-weight: 600; }
	.lp-new { display: flex; align-items: center; gap: var(--s-2); padding: var(--s-1) var(--s-2); }
	.lp-new input {
		flex: 1; min-width: 0; min-height: var(--tap); padding: 0 var(--s-2);
		border: var(--border-w) solid var(--line-strong); border-radius: var(--r-btn); background: var(--surface-1); color: var(--text); font: var(--t-callout);
	}
	.lp-sheet-head { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-1) 0 var(--s-3); }
	.lp-poster { width: var(--s-12); height: var(--s-16); object-fit: cover; border-radius: var(--r-btn); flex: none; }
	.lp-titles { flex: 1; min-width: 0; }
	.lp-titles h2 { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.lp-titles p { margin: var(--s-1) 0 0; color: var(--text-muted); font: var(--t-callout); }
</style>
