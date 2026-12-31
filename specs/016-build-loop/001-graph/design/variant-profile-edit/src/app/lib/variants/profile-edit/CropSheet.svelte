<script lang="ts">
	// The crop sheet every form of Edit profile opens when a picture is picked:
	// the app's own Sheet with the app's own AvatarCrop inside.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import AvatarCrop from '#lib/accounts/AvatarCrop.svelte';
	import type { ProfileEditState } from './edit-state.svelte.ts';

	let { edit, onsettled }: { edit: ProfileEditState; onsettled?: () => void } = $props();

	function done(blob: Blob, url: string) {
		edit.cropped(blob, url);
		onsettled?.();
	}
	function cancel() {
		edit.cropCancelled();
		onsettled?.();
	}
</script>

<Sheet bind:open={edit.cropOpen} title={t('profile.edit.changePicture')} size="sm" onclose={cancel}>
	{#if edit.cropping}
		<AvatarCrop file={edit.cropping} size={220} oncancel={cancel} ondone={done} onfail={cancel} />
	{/if}
</Sheet>
