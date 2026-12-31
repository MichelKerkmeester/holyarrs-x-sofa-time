<!-- The app tick for a title, or a dash where a title has none. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { hasTick, partialOf } from '#lib/requests/personal-lists.ts';
	import type { ListItemProps } from './types.ts';

	let { item, kid = false, busy = false, ontick }: Pick<ListItemProps, 'item' | 'kid' | 'busy' | 'ontick'> = $props();
</script>

{#if hasTick(item, kid)}
	<PlayTick
		pressed={item.watched}
		pending={busy}
		partial={partialOf(item)}
		label={item.watched ? t('requests.personalLists.unmarkName', { name: item.name }) : t('requests.personalLists.markWatched', { name: item.name })}
		ontick={() => ontick?.(item)}
	/>
{:else}
	<span class="no-tick" aria-hidden="true"><Icon name="dash" size={16} /></span>
{/if}

<style>
	.no-tick {
		flex: none;
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		color: var(--text-faint);
	}
</style>
