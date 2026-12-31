<!-- Variant B: the drag handle leads in its own narrow gutter, the title row
     follows and a quiet remove x ends the row. On the desk the fact line takes
     its own column, so the facts line up down the page like a table. The head
     stays pinned, with Done at the top on the phone too. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Thumb from './Thumb.svelte';
	import EditorHead from './EditorHead.svelte';
	import RemovedStrip from './RemovedStrip.svelte';
	import { OrderState } from './order-state.svelte.ts';
	import type { OrderEditorProps } from './types.ts';

	let props: OrderEditorProps = $props();
	const state = new OrderState(props);
	const listHref = $derived(to(`/lists/${props.list.id}`));
</script>

<div class="view" class:inline={state.inline}>
	<EditorHead
		name={state.listName}
		busy={state.busy}
		readOnly={!state.canEdit}
		notice={state.noticeWord}
		doneHref={listHref}
		pinned={!state.inline}
		keepDoneTop
	/>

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
				{#if state.canEdit}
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
						<Icon name="equal" size={18} />
					</button>
				{:else}
					<span class="handle phantom" aria-hidden="true"></span>
				{/if}
				<span class="poster">
					<Thumb src={item.poster} name={item.name} />
				</span>
				<span class="text">
					<span class="name">{item.name}</span>
					<span class="line">{state.line(item)}</span>
				</span>
				<span class="fact">{state.line(item)}</span>
				{#if state.canEdit}
					<span class="act remove">
						<IconButton
							icon="x"
							size="sm"
							variant="plain"
							label={t('requests.personalLists.removeName', { name: item.name })}
							tooltip={false}
							onclick={() => void state.remove(item)}
						/>
					</span>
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
	.handle {
		flex: none;
		display: grid;
		place-items: center;
		width: var(--tap);
		height: var(--tap);
		margin-inline-start: calc(var(--s-2) * -1);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text-faint);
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
	.handle.phantom {
		visibility: hidden;
		pointer-events: none;
	}
	.handle:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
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
	.fact {
		display: none;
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
	@media (hover: hover) {
		.orderrow:hover {
			background: var(--surface-2);
			border-radius: var(--r-btn);
		}
		.orderrow.lifted:hover {
			background: var(--surface-2);
		}
	}
	/* The desk reads the rows as a table: the fact takes its own column. */
	@media (min-width: 768px) {
		.orderrow {
			display: grid;
			grid-template-columns: auto auto minmax(0, 1fr) 190px auto;
		}
		.text .line {
			display: none;
		}
		.fact {
			display: block;
			font: var(--t-footnote);
			color: var(--text-muted);
			overflow-wrap: anywhere;
		}
	}
</style>
