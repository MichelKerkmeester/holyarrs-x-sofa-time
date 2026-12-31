<script lang="ts">
	// The Levels and badges card: its own card in every form, set apart from the
	// changes that wait for Save, because its switch saves the moment it flips.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { ProfileEditState } from './edit-state.svelte.ts';

	let { edit }: { edit: ProfileEditState } = $props();
</script>

<div class="level-card">
	<label class="switch-row">
		<span class="switch-text">
			<span class="switch-title">{t('profile.level.switch')}</span>
			<span class="switch-line" id="sw-level-{edit.formId}">{t('profile.level.switchHint')}</span>
		</span>
		<span class="switch">
			<input
				type="checkbox"
				role="switch"
				checked={edit.levelOn}
				disabled={edit.levelBusy}
				onchange={edit.toggleLevel}
				aria-label={t('profile.level.switch')}
				aria-describedby="sw-level-{edit.formId}"
			/>
			<span class="sw" aria-hidden="true"></span>
		</span>
	</label>
</div>

<style>
	.level-card { display: flex; flex-direction: column; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line)); overflow: hidden; }
	.switch-row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); cursor: pointer; min-height: var(--tap); }
	.switch-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.switch-title { font: var(--t-callout); font-weight: 600; }
	.switch-line { color: var(--text-muted); font: var(--t-footnote); }
	.switch-row:has(input:focus-visible) { box-shadow: var(--focus-ring); }
</style>
