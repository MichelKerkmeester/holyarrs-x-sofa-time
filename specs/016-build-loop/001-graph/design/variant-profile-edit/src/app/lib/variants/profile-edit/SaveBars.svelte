<script lang="ts">
	// The two Save bars every form of Edit profile carries: pinned at the bottom
	// edge on a phone (also while nothing changed), and on desktop only the guard
	// that asks before leaving with changes. The header Save is the page's own.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import SaveBar from '#lib/ui/SaveBar.svelte';
	import type { ProfileEditState } from './edit-state.svelte.ts';

	let { edit }: { edit: ProfileEditState } = $props();
</script>

<!-- Phone: the bar stays at the bottom edge, also while nothing changed. Desktop: no bar, only the leave guard. -->
<div class="phone-save"><SaveBar dirty={edit.dirty} form={edit.formId} saving={edit.saving} disabled={!!edit.nameError} ondiscard={edit.discard} label={t('profile.edit.save')} variant="pinned" /></div>
<div class="desktop-save"><SaveBar dirty={edit.dirty} form={edit.formId} saving={edit.saving} disabled={!!edit.nameError} ondiscard={edit.discard} label={t('profile.edit.save')} variant="guard" /></div>

<style>
	.phone-save { display: block; }
	.desktop-save { display: none; }
	@media (min-width: 768px) {
		.phone-save { display: none; }
		.desktop-save { display: block; }
	}
</style>
