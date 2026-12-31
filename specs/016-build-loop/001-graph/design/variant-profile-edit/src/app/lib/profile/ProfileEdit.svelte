<script lang="ts">
	// The Edit profile form as it stands: picture, name, cover and the five
	// switches, saved in one press, with the Levels and badges card below them.
	// It runs on the same shared state as the five variants, so the catalog can
	// draw its states too; the form itself is unchanged.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { personName } from '#lib/core/plain.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import { tick } from 'svelte';
	import CoverPicker from './CoverPicker.svelte';
	import { useProfileEdit } from '#lib/variants/profile-edit/edit-state.svelte.ts';
	import type { ProfileEditProps } from '#lib/variants/profile-edit/types.ts';
	import EditSkeleton from '#lib/variants/profile-edit/EditSkeleton.svelte';
	import SaveBars from '#lib/variants/profile-edit/SaveBars.svelte';
	import CropSheet from '#lib/variants/profile-edit/CropSheet.svelte';
	import CropStill from '#lib/variants/profile-edit/CropStill.svelte';

	let { onstate, actions, formId, demo }: ProfileEditProps = $props();
	const edit = useProfileEdit(onstate, formId, demo);

	let picInput: HTMLInputElement | undefined = $state();
	let picWrap: HTMLElement | undefined = $state();

	// After the crop closes, focus returns to the Change picture button.
	function settled() {
		void tick().then(() => picWrap?.querySelector('button')?.focus({ preventScroll: true }));
	}
</script>

{#if edit.failed}
	<LoadError hasData={false} message={t('profile.edit.loadFailed')} onretry={edit.load} />
{:else if !edit.ready}
	<EditSkeleton />
{:else if demo === 'crop'}
	<CropStill {edit} />
{:else}
	{@const d = edit.draft}
	{@const s = edit.settings}
	<form id={edit.formId} class="edit" onsubmit={(e) => { e.preventDefault(); void edit.save(); }} novalidate>
		<div class="col start">
			<div class="pic-row">
				<span class="ring"><Avatar name={edit.shownName} src={edit.picUrl} size={96} /></span>
				<span bind:this={picWrap}>
					<Button variant="secondary" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
				</span>
				<input bind:this={picInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={edit.pickPic} />
			</div>

			<Field id="edit-name-{edit.formId}" label={t('profile.edit.name')} error={edit.nameError || undefined} hint={d?.name.trim() ? undefined : t('profile.edit.nameEmpty')}>
				<input
					id="edit-name-{edit.formId}"
					class="input"
					bind:value={d.name}
					maxlength="64"
					placeholder={personName(session.s.name, t('frame.layout.you'))}
					autocomplete="nickname"
					aria-invalid={edit.nameError ? true : undefined}
				/>
			</Field>

			<div class="cover-block">
				<h2>{t('profile.edit.cover')}</h2>
				<CoverPicker choices={s.cover_choices} value={d.cover} onpick={edit.pickCover} />
			</div>
		</div>

		<div class="col end">
			{#if !edit.kid}
				<div class="switches" role="group" aria-label={t('profile.edit.others')}>
					<h2 class="switches-title">{t('profile.edit.others')}</h2>
					{#each edit.switches as sw (sw.key)}
						<label class="switch-row">
							<span class="switch-text">
								<span class="switch-title">{sw.title}</span>
								<span class="switch-line" id="sw-{sw.key}-{edit.formId}">{sw.text}</span>
							</span>
							<span class="switch">
								<input
									type="checkbox"
									role="switch"
									checked={d[sw.key]}
									onchange={(e) => edit.setSwitch(sw.key, e.currentTarget.checked)}
									aria-label={sw.title}
									aria-describedby="sw-{sw.key}-{edit.formId}"
								/>
								<span class="sw" aria-hidden="true"></span>
							</span>
						</label>
					{/each}
				</div>
			{/if}

			<!-- Its own card below the others, saving at once, not with the form. A Kid gets it like anybody. -->
			<div class="switches level-card">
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
		</div>
	</form>

	{#if actions}<div class="edit-actions">{@render actions()}</div>{/if}

	<SaveBars {edit} />
	<CropSheet {edit} onsettled={settled} />
{/if}

<style>
	.edit { display: flex; flex-direction: column; gap: var(--s-5); }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.edit { padding-bottom: calc(var(--s-16) + var(--s-8)); }
	}
	.col { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; }
	.pic-row { display: flex; align-items: center; gap: var(--s-4); }
	.ring { display: grid; place-items: center; padding: var(--s-1); border-radius: 50%; background: var(--accent); flex: none; }
	.cover-block h2 { font: var(--t-headline); margin-bottom: var(--s-2); }
	.switches { display: flex; flex-direction: column; gap: 0; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 var(--border-w) var(--line)); overflow: hidden; }
	.switches-title { font: var(--t-headline); margin: 0; padding: var(--s-4) var(--s-4) var(--s-2); }
	.switch-row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); cursor: pointer; border-top: var(--border-w) solid var(--line); min-height: var(--tap); }
	/* The one row of the Levels and badges card starts the card, so it takes no line above it. */
	.level-card .switch-row { border-top: 0; }
	.switch-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.switch-title { font: var(--t-callout); font-weight: 600; }
	.switch-line { color: var(--text-muted); font: var(--t-footnote); }
	.edit-actions { margin-top: var(--s-4); }
	@media (min-width: 768px) {
		.edit { flex-direction: row; align-items: flex-start; gap: var(--s-6); }
		.col.start { flex: 1; }
		.col.end { flex: 1; }
	}
</style>
