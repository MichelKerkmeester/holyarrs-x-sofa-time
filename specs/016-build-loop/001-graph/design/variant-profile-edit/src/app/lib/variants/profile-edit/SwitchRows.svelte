<script lang="ts">
	// The five switches of what others on this server can see, in the order the
	// concept page shows them. Two looks: rows inside one card, or an open list
	// of plain statements on the page background. The switch itself is the app's
	// own control in both.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { ProfileEditState } from './edit-state.svelte.ts';

	let { edit, look = 'card' }: { edit: ProfileEditState; look?: 'card' | 'open' } = $props();
</script>

<div class="switches" class:open={look === 'open'} role="group" aria-label={t('profile.edit.others')}>
	<h2 class="switches-title">{t('profile.edit.others')}</h2>
	{#each edit.switches as s (s.key)}
		<label class="switch-row">
			<span class="switch-text">
				<span class="switch-title">{s.title}</span>
				<span class="switch-line" id="sw-{s.key}-{edit.formId}">{s.text}</span>
			</span>
			<span class="switch">
				<input
					type="checkbox"
					role="switch"
					checked={edit.draft?.[s.key] ?? false}
					onchange={(e) => edit.setSwitch(s.key, e.currentTarget.checked)}
					aria-label={s.title}
					aria-describedby="sw-{s.key}-{edit.formId}"
				/>
				<span class="sw" aria-hidden="true"></span>
			</span>
		</label>
	{/each}
</div>

<style>
	.switches { display: flex; flex-direction: column; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line)); overflow: hidden; }
	.switches-title { font: var(--t-headline); margin: 0; padding: var(--s-4) var(--s-4) var(--s-2); }
	.switch-row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); cursor: pointer; border-top: var(--border-w) solid var(--line); min-height: var(--tap); }
	.switch-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.switch-title { font: var(--t-callout); font-weight: 600; }
	.switch-line { color: var(--text-muted); font: var(--t-footnote); }
	/* Open: no card, the rows read as plain statements divided by hairlines. */
	.open { background: none; border-radius: 0; box-shadow: none; overflow: visible; }
	.open .switches-title { padding: 0 0 var(--s-2); }
	.open .switch-row { padding: var(--s-3) var(--s-2); border-top: var(--border-w) solid var(--line); }
	.open .switch-row:first-of-type { border-top: 0; }
	.open .switch-row:hover { background: var(--surface-1); }
	.open .switch-row:has(input:focus-visible) { box-shadow: var(--focus-ring); }
</style>
