<!-- Variant C: the poster leads, large, with the name in title type beside it.
     The rows sit calm on the page without separators, a quiet trash and the
     drag handle wait at the end, and a removed title leaves a strip. -->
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
		gap: var(--s-1);
	}
	.stripitem {
		display: block;
		list-style: none;
	}
	.orderrow {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		padding: var(--s-2);
		border-radius: var(--r-card);
	}
	.orderrow.lifted {
		background: var(--surface-2);
		box-shadow: var(--shadow-lift);
	}
	.poster {
		flex: none;
		display: block;
		width: 72px;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.name {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.line {
		font: var(--t-callout);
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
	@media (hover: hover) {
		.orderrow:hover {
			background: var(--surface-2);
		}
	}
	@media (max-width: 767px) {
		.view:not(.inline) {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
		.poster {
			width: 56px;
		}
		.orderrow {
			gap: var(--s-3);
		}
	}
</style>
