<!-- Variant D: no rows, a grid of poster tiles. The rank badge on the top
     corner doubles as the drag handle, a quiet remove x sits on the other
     corner, and the name and line stand under the art. A removed title leaves
     a ghost tile with Undo in its place. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Thumb from './Thumb.svelte';
	import type { ListItem } from '#lib/requests/personal-lists.ts';
	import DoneBar from './DoneBar.svelte';
	import EditorHead from './EditorHead.svelte';
	import { OrderState } from './order-state.svelte.ts';
	import type { OrderEditorProps } from './types.ts';

	let props: OrderEditorProps = $props();
	const state = new OrderState(props);
	const listHref = $derived(to(`/lists/${props.list.id}`));

	// The tiles, for the hit test that says which tile a drag is over.
	const tiles = new Map<number, HTMLElement>();
	function tile(el: HTMLElement, id: number) {
		tiles.set(id, el);
		return {
			destroy() {
				tiles.delete(id);
			}
		};
	}

	// A drag over another tile moves the title to that tile's place.
	function overGrid(e: PointerEvent, item: ListItem) {
		if (state.dragId !== item.id) return;
		for (const [id, el] of tiles) {
			if (id === item.id) continue;
			const r = el.getBoundingClientRect();
			if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
				state.move(item.id, state.index(id));
				break;
			}
		}
	}
</script>

<div class="view" class:inline={state.inline}>
	<EditorHead name={state.listName} busy={state.busy} readOnly={!state.canEdit} notice={state.noticeWord} doneHref={listHref} />

	<ul class="grid">
		{#each state.items as item, i (item.id)}
			{#if state.removed && state.removed.at === i}
				<li class="tile ghost" role="status">
					<span class="ghostart">
						<span class="ghostword">{t('requests.personalLists.removedShort')}</span>
					</span>
					<span class="name">{state.removed.item.name}</span>
					<span class="ghostact">
						<Button size="sm" variant="secondary" onclick={() => state.undo()}>{t('requests.personalLists.undo')}</Button>
						<IconButton icon="x" size="sm" variant="plain" label={t('requests.personalLists.dismiss')} tooltip={false} onclick={() => state.dismiss()} />
					</span>
				</li>
			{/if}
			<li class="tile" class:lifted={state.dragId === item.id} use:tile={item.id}>
				<span class="art">
					<Thumb src={item.poster} name={item.name} />
					{#if state.canEdit}
						<button
							class="badge"
							type="button"
							aria-label={t('requests.personalLists.dragName', { name: item.name })}
							onpointerdown={(e) => state.down(e, item)}
							onpointermove={(e) => overGrid(e, item)}
							onpointerup={() => state.up()}
							onpointercancel={() => state.up()}
							onkeydown={(e) => state.keyed(e, item)}
						>
							{i + 1}
						</button>
						<span class="act remove">
							<button
								class="tilex"
								type="button"
								aria-label={t('requests.personalLists.removeName', { name: item.name })}
								onclick={() => void state.remove(item)}
							>
								<Icon name="x" size={13} />
							</button>
						</span>
					{:else}
						<span class="badge still" aria-hidden="true">{i + 1}</span>
					{/if}
				</span>
				<span class="name">{item.name}</span>
				<span class="line">{state.line(item)}</span>
			</li>
		{/each}
		{#if state.removed && state.removed.at >= state.items.length}
			<li class="tile ghost" role="status">
				<span class="ghostart">
					<span class="ghostword">{t('requests.personalLists.removedShort')}</span>
				</span>
				<span class="name">{state.removed.item.name}</span>
				<span class="ghostact">
					<Button size="sm" variant="secondary" onclick={() => state.undo()}>{t('requests.personalLists.undo')}</Button>
					<IconButton icon="x" size="sm" variant="plain" label={t('requests.personalLists.dismiss')} tooltip={false} onclick={() => state.dismiss()} />
				</span>
			</li>
		{/if}
	</ul>

	<DoneBar href={listHref} inline={state.inline} />
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
	}
	.grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--s-4) var(--s-3);
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.tile.lifted {
		position: relative;
		z-index: 1;
	}
	.tile.lifted .art {
		box-shadow: var(--shadow-lift);
		border-radius: var(--r-sm);
	}
	.art {
		position: relative;
		display: block;
	}
	.badge {
		position: absolute;
		inset-block-start: var(--s-1);
		inset-inline-start: var(--s-1);
		display: grid;
		place-items: center;
		width: var(--s-6);
		height: var(--s-6);
		border: 0;
		border-radius: 50%;
		background: var(--surface-1);
		color: var(--text);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
		box-shadow: var(--shadow-card);
		cursor: grab;
		touch-action: none;
	}
	/* The finger gets the whole tap size, the eye keeps the small disc. */
	.badge::after {
		content: '';
		position: absolute;
		inset: calc((var(--s-6) - var(--tap)) / 2);
		border-radius: 50%;
	}
	.badge:active {
		cursor: grabbing;
	}
	.badge:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	/* A member sees the rank as a plain disc, not a handle. */
	.badge.still {
		cursor: default;
		touch-action: auto;
	}
	.badge.still::after {
		content: none;
	}
	.act {
		position: absolute;
		inset-block-start: var(--s-1);
		inset-inline-end: var(--s-1);
		display: inline-flex;
	}
	/* The remove disc pairs with the rank badge: small to the eye, a full tap
	   to the finger, and quiet until it is pressed. */
	.tilex {
		position: relative;
		display: grid;
		place-items: center;
		width: var(--s-6);
		height: var(--s-6);
		border: 0;
		border-radius: 50%;
		background: var(--surface-1);
		color: var(--text-muted);
		box-shadow: var(--shadow-card);
		cursor: pointer;
	}
	.tilex::after {
		content: '';
		position: absolute;
		inset: calc((var(--s-6) - var(--tap)) / 2);
		border-radius: 50%;
	}
	.tilex:hover {
		color: var(--fail-text);
	}
	.tilex:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.ghostart {
		display: grid;
		place-items: center;
		aspect-ratio: var(--poster-ratio);
		border: 1px dashed var(--line-strong);
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
	.ghostword {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.ghostact {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		margin-top: var(--s-1);
	}
	@media (max-width: 767px) {
		.view:not(.inline) {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
	}
</style>
