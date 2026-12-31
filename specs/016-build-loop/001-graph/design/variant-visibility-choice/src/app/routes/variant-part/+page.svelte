<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Picker from '#lib/variants/visibility-choice/Picker.svelte';
	import type { VisibilityOption } from '#lib/variants/visibility-choice/types.ts';

	// The audience choices of a part row, as the settings page shows them.
	const audienceOptions: VisibilityOption[] = [
		{ value: 'only_me', label: t('profiles.audience.onlyMe'), icon: 'eyeOff' },
		{ value: 'this_server', label: t('profiles.audience.thisServer'), icon: 'people' },
		{ value: 'followers', label: t('profiles.audience.followers'), icon: 'user' },
		{ value: 'everyone', label: t('profiles.audience.everyone'), icon: 'globe' }
	];

	// The three level choices, as the top of the settings page shows them.
	const levelOptions: VisibilityOption[] = [
		{ value: 'private', label: t('profiles.visibility.private'), description: t('profiles.visibility.privateDesc'), icon: 'eyeOff' },
		{ value: 'server', label: t('profiles.visibility.server'), description: t('profiles.visibility.serverDesc'), icon: 'people' },
		{ value: 'public', label: t('profiles.visibility.public'), description: t('profiles.visibility.publicDesc'), icon: 'globe' }
	];

	// A long option name and a disabled option, to check wrapping and greying.
	const longOptions: VisibilityOption[] = [
		{ value: 'only_me', label: t('profiles.audience.onlyMe'), icon: 'eyeOff' },
		{ value: 'this_server', label: t('profiles.audience.thisServer'), icon: 'people' },
		{ value: 'followers', label: t('profiles.variants.longLabelText'), icon: 'user' },
		{ value: 'everyone', label: t('profiles.audience.everyone'), icon: 'globe', disabled: true }
	];

	let valueA = $state('this_server');
	let valueB = $state('only_me');
	let valueC = $state('followers');
	let levelValue = $state('server');
	let longValue = $state('followers');
</script>

<div class="vp-page">
	<div class="vp-box" data-part>
		<div class="vp-section">
			<p class="vp-label">{t('profiles.variants.listPart')}</p>
			<div class="vp-rows">
				<div class="vp-row">
					<span class="vp-row-name">{t('profiles.variants.partWatched')}</span>
					<Picker options={audienceOptions} value={valueA} label={t('profiles.variants.partWatched')} onchange={(val) => (valueA = val)} />
				</div>
				<div class="vp-row">
					<span class="vp-row-name">{t('profiles.variants.partScores')}</span>
					<Picker options={audienceOptions} value={valueB} label={t('profiles.variants.partScores')} onchange={(val) => (valueB = val)} />
				</div>
				<div class="vp-row">
					<span class="vp-row-name">{t('profiles.variants.partLists')}</span>
					<Picker options={audienceOptions} value={valueC} label={t('profiles.variants.partLists')} onchange={(val) => (valueC = val)} />
				</div>
			</div>
		</div>
		<div class="vp-section">
			<p class="vp-label">{t('profiles.variants.singlePart')}</p>
			<Picker options={levelOptions} value={levelValue} label={t('profiles.visibility.title')} onchange={(val) => (levelValue = val)} />
		</div>
	</div>

	<div class="vp-states">
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.chosen')}</p>
			<Picker options={audienceOptions} value="followers" label={t('profiles.variants.chosen')} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.busy')}</p>
			<Picker options={audienceOptions} value="this_server" label={t('profiles.variants.busy')} disabled />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.disabledOption')}</p>
			<Picker options={longOptions} value="followers" label={t('profiles.variants.disabledOption')} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.longLabel')}</p>
			<Picker options={longOptions} value={longValue} label={t('profiles.variants.longLabel')} onchange={(val) => (longValue = val)} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.kid')}</p>
			<p class="vp-kid-note">{t('profiles.variants.kidNotice')}</p>
		</div>
	</div>
</div>

<style>
	.vp-page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); max-width: 720px; }
	.vp-box { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); background: var(--bg); border-radius: var(--r-panel); box-shadow: 0 0 0 1px var(--line); }
	.vp-section { display: flex; flex-direction: column; gap: var(--s-3); }
	.vp-label { font: var(--t-footnote); font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
	.vp-rows { display: flex; flex-direction: column; }
	.vp-row { display: flex; align-items: center; justify-content: space-between; gap: var(--s-4); padding: var(--s-3) 0; border-bottom: 1px solid var(--line); }
	.vp-row:last-child { border-bottom: none; }
	.vp-row-name { font: var(--t-callout); font-weight: 600; color: var(--text); flex: none; }
	.vp-states { display: flex; flex-direction: column; gap: var(--s-5); }
	.vp-state { display: flex; flex-direction: column; gap: var(--s-2); }
	.vp-kid-note { font: var(--t-callout); color: var(--text-muted); }
	@media (max-width: 767px) {
		.vp-row { flex-direction: column; align-items: stretch; gap: var(--s-2); }
	}
</style>
