<script lang="ts">
	// The Edit order page body: rows with a red minus and a drag handle. Every drop and every
	// removal saves at once; there is no Save button. A refused save reloads the list and says so.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { itemLine, removeItem, saveOrder, type ListAnswer, type ListItem } from './personal-lists.ts';

	let { list, onreload }: { list: ListAnswer; onreload?: () => void } = $props();

	let items = $state<ListItem[]>(list.items.map((i) => ({ ...i })));
	let dragId = $state<number | null>(null);
	let startY = 0;
	let busy = $state(false);

	const listHref = $derived(to(`/lists/${list.id}`));
	const line = (item: ListItem) => (item.watched && item.last_watched_at ? t('requests.personalLists.watchedDate', { date: date(item.last_watched_at) }) : itemLine(item, t));

	async function save() {
		if (busy) return;
		busy = true;
		try {
			await saveOrder(list.id, items.map((i) => i.id));
		} catch {
			// The list changed elsewhere: reload it and say so.
			toasts.push(t('requests.personalLists.listChanged'), 'fail');
			onreload?.();
		} finally {
			busy = false;
		}
	}

	function swap(i: number, j: number) {
		if (j < 0 || j >= items.length) return;
		const next = [...items];
		[next[i], next[j]] = [next[j], next[i]];
		items = next;
	}

	function down(e: PointerEvent, item: ListItem) {
		dragId = item.id;
		startY = e.clientY;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}
	function drag(e: PointerEvent, item: ListItem) {
		if (dragId !== item.id) return;
		const dy = e.clientY - startY;
		if (Math.abs(dy) < 72) return;
		const i = items.findIndex((x) => x.id === item.id);
		swap(i, i + (dy > 0 ? 1 : -1));
		startY = e.clientY;
	}
	function up() {
		if (dragId === null) return;
		dragId = null;
		void save();
	}
	function keyed(e: KeyboardEvent, item: ListItem) {
		if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
		e.preventDefault();
		const i = items.findIndex((x) => x.id === item.id);
		swap(i, i + (e.key === 'ArrowDown' ? 1 : -1));
		void save();
	}

	async function remove(item: ListItem) {
		const at = items.findIndex((x) => x.id === item.id);
		try {
			await removeItem(list.id, item.id);
		} catch {
			toasts.push(t('requests.personalLists.removeFailed'), 'fail');
			return;
		}
		items = items.filter((x) => x.id !== item.id);
		toasts.push(t('requests.personalLists.removed', { name: item.name }), 'ok', {
			action: {
				label: t('requests.personalLists.undo'),
				run: () => {
					const next = [...items];
					next.splice(Math.min(at, next.length), 0, item);
					items = next;
					void save();
				}
			}
		});
		void save();
	}
</script>

<div class="view">
<header class="head">
	<span class="back">
		<IconButton icon="back" label={t('frame.top.back')} href={listHref} variant="tinted" />
	</span>
	<div class="titles">
		<h1>{t('requests.personalLists.editOrder')}</h1>
		<p>{list.name}</p>
	</div>
	<span class="done-top">
		<Button variant="primary" href={listHref}>{t('requests.personalLists.done')}</Button>
	</span>
</header>

<p class="hint">{t('requests.personalLists.orderHint')}</p>

<div class="rows">
	{#each items as item (item.id)}
		<div class="orow" class:lifted={dragId === item.id}>
			<button class="minus" type="button" aria-label={t('requests.personalLists.removeName', { name: item.name })} onclick={() => void remove(item)}>
				<Icon name="dash" size={16} />
			</button>
			<span class="poster">
				{#if item.poster}<img src={item.poster} alt="" />{:else}<ArtPlaceholder name={item.name} shape="poster" />{/if}
			</span>
			<span class="text">
				<span class="name">{item.name}</span>
				<span class="line">{line(item)}</span>
			</span>
			<button
				class="handle"
				type="button"
				aria-label={t('requests.personalLists.dragName', { name: item.name })}
				onpointerdown={(e) => down(e, item)}
				onpointermove={(e) => drag(e, item)}
				onpointerup={up}
				onpointercancel={up}
				onkeydown={(e) => keyed(e, item)}
			>
				<span class="grip" aria-hidden="true"><Icon name="more" size={18} /></span>
			</button>
		</div>
	{/each}
</div>

<div class="done-bottom">
	<Button variant="primary" full href={listHref}>{t('requests.personalLists.done')}</Button>
</div>
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	.back {
		display: none;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.titles p {
		margin-top: var(--s-1);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.hint {
		margin: 0 0 var(--s-4);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.done-bottom {
		display: none;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.orow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-height: 72px;
	}
	.orow.lifted {
		box-shadow: var(--shadow-lift);
		border-color: var(--line-strong);
		background: var(--surface-2);
	}
	.minus {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border: 0;
		border-radius: 50%;
		background: color-mix(in srgb, var(--fail) 14%, transparent);
		color: var(--fail-text);
		cursor: pointer;
	}
	.poster {
		position: relative;
		flex: none;
		width: 48px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.handle {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text-muted);
		cursor: grab;
		touch-action: none;
	}
	.handle:active {
		cursor: grabbing;
	}
	.grip {
		display: grid;
		place-items: center;
		transform: rotate(90deg);
	}
	@media (max-width: 767px) {
		.view {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
		.back {
			display: inline-flex;
		}
		.done-top {
			display: none;
		}
		.done-bottom {
			display: block;
			position: sticky;
			bottom: calc(var(--tabbar, 56px) + env(safe-area-inset-bottom));
			margin-top: auto;
			padding-top: var(--s-4);
			padding-bottom: var(--s-3);
			background: var(--bg);
		}
		.done-bottom::before {
			content: '';
			position: absolute;
			bottom: 100%;
			left: 0;
			right: 0;
			height: var(--s-4);
			background: linear-gradient(to top, var(--bg), transparent);
			pointer-events: none;
		}
		h1 {
			font: var(--t-title3);
			letter-spacing: var(--t-title3-track);
			text-align: center;
		}
		.titles p {
			text-align: center;
		}
		.head {
			position: relative;
		}
		.back {
			position: absolute;
			inset-inline-start: 0;
			top: 50%;
			transform: translateY(-50%);
		}
	}
</style>
