<!-- Variant A: a rank number in a small disc leads every row, so the order
     reads as positions. Flat rows with hairlines, a quiet trash and the drag
     handle at the end, and a removed title leaves a strip in its place. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Thumb from './Thumb.svelte';
	import DoneBar from './DoneBar.svelte';
	import EditorHead from './EditorHead.svelte';
	import RemovedStrip from './RemovedStrip.svelte';
	import { OrderState } from './order-state.svelte.ts';
	import type { OrderEditorProps } from './types.ts';

	let props: OrderEditorProps = $props();
	const state = new OrderState(props);
	const listHref = $derived(to(`/lists/${props.list.id}`));
</script>

<div class="view" class:inline={state.inline}>
	<EditorHead name={state.listName} busy={state.busy} readOnly={!state.canEdit} notice={state.noticeWord} doneHref={listHref} />

	<ol class="orderrows">
		{#each state.items as item, i (item.id)}
			{#if state.removed && state.removed.at === i}
				<li class="stripitem">
					<RemovedStrip
						text={t('requests.personalLists.removed', { name: state.removed.item.name })}
						onundo={() => state.undo()}
						ondismiss={() => state.dismiss()}
					/>
				</li>
			{/if}
			<li class="orderrow" class:lifted={state.dragId === item.id}>
				<span class="rank" aria-hidden="true">{i + 1}</span>
				<span class="poster">
					<Thumb src={item.poster} name={item.name} />
				</span>
				<span class="text">
					<span class="name">{item.name}</span>
					<span class="line">{state.line(item)}</span>
				</span>
				{#if state.canEdit}
					<span class="act remove">
						<IconButton
							icon="trash"
							size="sm"
							variant="plain"
							label={t('requests.personalLists.removeName', { name: item.name })}
							tooltip={false}
							onclick={() => void state.remove(item)}
						/>
					</span>
					<button
						class="handle"
						type="button"
						aria-label={t('requests.personalLists.dragName', { name: item.name })}
						onpointerdown={(e) => state.down(e, item)}
						onpointermove={(e) => state.over(e, item)}
						onpointerup={() => state.up()}
						onpointercancel={() => state.up()}
						onkeydown={(e) => state.keyed(e, item)}
					>
						<Icon name="menu" size={18} />
					</button>
				{/if}
			</li>
		{/each}
		{#if state.removed && state.removed.at >= state.items.length}
			<li class="stripitem">
				<RemovedStrip
					text={t('requests.personalLists.removed', { name: state.removed.item.name })}
					onundo={() => state.undo()}
					ondismiss={() => state.dismiss()}
				/>
			</li>
		{/if}
	</ol>

	<DoneBar href={listHref} inline={state.inline} />
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
	}
	.orderrows {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
	}
	.stripitem {
		display: block;
		list-style: none;
	}
	.orderrow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-2);
		border-bottom: 1px solid var(--line);
	}
	.orderrow.lifted {
		background: var(--surface-2);
		border-radius: var(--r-btn);
		border-bottom-color: transparent;
		box-shadow: var(--shadow-lift);
	}
	.rank {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--s-6);
		height: var(--s-6);
		border-radius: 50%;
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
	}
	.poster {
		flex: none;
		display: block;
		width: 48px;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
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
	.act {
		flex: none;
		display: inline-flex;
	}
	.remove :global(.ui-ibtn) {
		color: var(--text-muted);
	}
	.remove :global(.ui-ibtn):hover {
		color: var(--fail-text);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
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
	.handle:hover {
		background: var(--surface-2);
		color: var(--text);
	}
	.handle:active {
		cursor: grabbing;
	}
	.handle:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	@media (max-width: 767px) {
		.view:not(.inline) {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
	}
</style>
