<!-- The small mark of a message kind, same in every variant that draws one. -->
<script lang="ts">
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import type { MessageKind } from './types.ts';

	let { kind, size = 16 }: { kind: MessageKind; size?: number } = $props();

	const name: Record<MessageKind, IconName> = { follow_request: 'people', follow_accepted: 'check', recommended: 'film' };
</script>

<Icon name={name[kind]} {size} />
