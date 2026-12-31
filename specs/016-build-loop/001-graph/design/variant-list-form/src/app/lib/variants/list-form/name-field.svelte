<!--
	The Name field every form shares: the app's Field part around the app's own
	.input look, with the test id the present sheet's input carries.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Field from '#lib/ui/Field.svelte';

	let { value, onname }: { value: string; onname?: (value: string) => void } = $props();
	let uid = $props.id();
</script>

<Field id="{uid}-name" label={t('requests.personalLists.nameLabel')}>
	<input
		id="{uid}-name"
		class="input"
		type="text"
		autocomplete="off"
		data-testid="new-list-name"
		{value}
		oninput={(e) => onname?.(e.currentTarget.value)}
	/>
</Field>
