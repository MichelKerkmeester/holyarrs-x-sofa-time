<script lang="ts">
	// The "..." sheet of a list page: the list name as the title and one row per action.
	// A picked viewer gets only Add titles. The own Watchlist gets no Rename or Delete list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import type { ListAnswer } from './personal-lists.ts';

	let {
		open = $bindable(false),
		list,
		onrename,
		oncover,
		onshare,
		ondelete
	}: {
		open?: boolean;
		list: ListAnswer;
		onrename?: () => void;
		oncover?: () => void;
		onshare?: () => void;
		ondelete?: () => void;
	} = $props();

	const own = $derived((list.owner_id ?? 0) === 0);
	const watchlist = $derived(list.kind === 'watchlist');
	// A Kid sees no Sharing entry.
	const kid = $derived(session.kid);
	const close = () => (open = false);
</script>

<Sheet bind:open title={list.name} size="sm" onclose={close}>
	<div class="rows">
		<a class="item" href={to(`/lists/${list.id}/add`)} onclick={close}>
			<span class="ic"><Icon name="plus" size={18} /></span>
			<span class="label">{t('requests.personalLists.addTitles')}</span>
		</a>
		{#if own}
			<a class="item" href={to(`/lists/${list.id}/order`)} onclick={close}>
				<span class="ic"><Icon name="sliders" size={18} /></span>
				<span class="label">{t('requests.personalLists.editOrder')}</span>
			</a>
			{#if !watchlist}
				<button class="item" type="button" onclick={() => { close(); onrename?.(); }}>
					<span class="ic"><Icon name="pencil" size={18} /></span>
					<span class="label">{t('requests.personalLists.renameList')}</span>
					<span class="hint">{list.name}</span>
				</button>
			{/if}
			<button class="item" type="button" onclick={() => { close(); oncover?.(); }}>
				<span class="ic"><Icon name="image" size={18} /></span>
				<span class="label">{t('requests.personalLists.changeCover')}</span>
			</button>
			{#if !kid}
				<button class="item" type="button" onclick={() => { close(); onshare?.(); }}>
					<span class="ic"><Icon name="people" size={18} /></span>
					<span class="label">{t('requests.personalLists.sharing')}</span>
					<span class="hint">{list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')}</span>
				</button>
			{/if}
			{#if !watchlist}
				<button class="item danger" type="button" onclick={() => { close(); ondelete?.(); }}>
					<span class="ic"><Icon name="trash" size={18} /></span>
					<span class="label">{t('requests.personalLists.deleteList')}</span>
				</button>
			{/if}
		{/if}
	</div>
</Sheet>

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.item {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		font: var(--t-subhead);
		text-align: start;
		text-decoration: none;
		cursor: pointer;
	}
	.item:hover {
		background: var(--surface-2);
	}
	.ic {
		display: grid;
		place-items: center;
		width: 24px;
		color: var(--text-muted);
	}
	.label {
		flex: 1;
		min-width: 0;
	}
	.hint {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		max-width: 40%;
	}
	.danger {
		color: var(--fail-text);
	}
	.danger .ic {
		color: inherit;
	}
</style>
