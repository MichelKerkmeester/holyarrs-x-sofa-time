<script lang="ts">
	// The Edit profile form: picture, name, cover and the five switches, saved in one press.
	// Phase 013 adds the Levels and badges card below them, its switch saving at once.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { profile, saveDisplayName, loadProfile } from '#lib/accounts/index.ts';
	import { displayNameError } from '#lib/accounts/profile.ts';
	import { personName } from '#lib/core/plain.ts';
	import { api, message } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import SaveBar from '#lib/ui/SaveBar.svelte';
	import AvatarCrop from '#lib/accounts/AvatarCrop.svelte';
	import { onMount, tick, type Snippet } from 'svelte';
	import CoverPicker from './CoverPicker.svelte';
	import { changed, draftOf, loadProfileSettings, saveProfileSettings, type CoverChoice, type ProfileDraft, type ProfileSettings } from './profile-settings.ts';
	import { loadLevelSettings, saveLevelSettings } from './profile-level.ts';

	let { actions, onstate }: { actions?: Snippet; onstate?: (s: { dirty: boolean; saving: boolean; disabled: boolean }) => void } = $props();

	const AVATAR_MAX = 5 * 1024 * 1024;
	const formId = 'profile-edit-form';

	let settings = $state<ProfileSettings | null>(null);
	let failed = $state(false);
	let draft = $state<ProfileDraft | null>(null);
	let saving = $state(false);
	let savedName = $state('');

	// Phase 013: the Levels and badges switch, on by default until the answer comes.
	let levelOn = $state(true);
	let levelBusy = $state(false);

	// The picture: a picked file opens the crop in a sheet, done puts it in the draft.
	let picInput: HTMLInputElement | undefined = $state();
	let picWrap: HTMLElement | undefined = $state();
	let cropping = $state<File | null>(null);
	let cropOpen = $state(false);

	const kid = $derived(session.kid);
	const nameError = $derived(draft ? displayNameError(draft.name) : '');
	const dirty = $derived(draft && settings ? changed(draft, settings, savedName) : false);
	const shownName = $derived(draft?.name.trim() || personName(session.s.name, t('frame.layout.you')));
	const picUrl = $derived(draft?.picture?.url ?? session.s.avatar);

	// The header Save button reads this state.
	$effect(() => {
		onstate?.({ dirty, saving, disabled: !!nameError });
	});

	// The switch rows, in the order the concept page shows them.
	const switches = $derived(
		[
			{ key: 'favourites', title: t('profile.edit.favourites'), text: t('profile.edit.favouritesText') },
			{ key: 'shared_lists', title: t('profile.edit.lists'), text: t('profile.edit.listsText') },
			{ key: 'totals', title: t('profile.edit.totals'), text: t('profile.edit.totalsText') },
			{ key: 'activity', title: t('profile.edit.activity'), text: t('profile.edit.activityText') },
			{ key: 'scores', title: t('profile.edit.scores'), text: t('profile.edit.scoresText') }
		] as const
	);

	async function load() {
		failed = false;
		try {
			if (!profile.loaded) await loadProfile();
			settings = await loadProfileSettings();
			savedName = profile.displayName;
			draft = draftOf(settings, profile.displayName);
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
		void loadLevelSettings()
			.then((r) => (levelOn = r.enabled))
			.catch(() => {});
	});

	function pickPic(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f) return;
		if (picInput) picInput.value = '';
		if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
			toasts.push(t('accounts.account.picNotSupported'), 'fail', { body: t('accounts.account.picUse') });
			return;
		}
		if (f.size > AVATAR_MAX) {
			toasts.push(t('accounts.account.picBig'), 'fail', { body: t('accounts.account.picMax') });
			return;
		}
		cropping = f;
		cropOpen = true;
	}

	function cropped(blob: Blob, url: string) {
		if (draft?.picture) URL.revokeObjectURL(draft.picture.url);
		if (draft) draft.picture = { blob, url };
		cropOpen = false;
		cropping = null;
		void tick().then(() => picWrap?.querySelector('button')?.focus({ preventScroll: true }));
	}

	function cropCancelled() {
		cropOpen = false;
		cropping = null;
		void tick().then(() => picWrap?.querySelector('button')?.focus({ preventScroll: true }));
	}

	function pickCover(choice: CoverChoice) {
		if (draft) draft.cover = { kind: choice.kind, tmdb_id: choice.tmdb_id };
	}

	function setSwitch(key: 'favourites' | 'shared_lists' | 'totals' | 'activity' | 'scores', value: boolean) {
		if (draft) draft[key] = value;
	}

	function discard() {
		if (!settings) return;
		if (draft?.picture) URL.revokeObjectURL(draft.picture.url);
		draft = draftOf(settings, savedName);
	}

	// Phase 013: the switch saves at once. A failed save puts it back.
	async function toggleLevel(e: Event) {
		const want = (e.currentTarget as HTMLInputElement).checked;
		levelBusy = true;
		try {
			const r = await saveLevelSettings(want);
			levelOn = r.enabled;
		} catch {
			levelOn = !want;
			toasts.push(t('profile.level.switchFail'), 'fail');
		} finally {
			levelBusy = false;
		}
	}

	// Save order: name, picture, then the settings. A step that worked stays saved.
	async function save() {
		if (!draft || !settings || saving || nameError) return;
		saving = true;
		try {
			if (draft.name.trim() !== savedName.trim()) {
				try {
					savedName = await saveDisplayName(draft.name);
					draft.name = savedName;
				} catch (err) {
					toasts.push(t('profile.edit.failedName'), 'fail', { body: message(err) });
					return;
				}
			}
			if (draft.picture) {
				try {
					const r = await api.request<{ avatar: string | null }>('/account/avatar', { method: 'PUT', raw: draft.picture.blob });
					session.setAvatar(r.avatar);
					URL.revokeObjectURL(draft.picture.url);
					draft.picture = null;
				} catch (err) {
					toasts.push(t('profile.edit.failedPicture'), 'fail', { body: message(err) });
					return;
				}
			}
			try {
				settings = await saveProfileSettings(draft);
				draft = draftOf(settings, savedName);
				toasts.push(t('profile.edit.saved'), 'ok');
			} catch (err) {
				toasts.push(t('profile.edit.failed'), 'fail', { body: message(err) });
			}
		} finally {
			saving = false;
		}
	}
</script>

{#if failed}
	<LoadError hasData={false} message={t('profile.edit.loadFailed')} onretry={load} />
{:else if !settings || !draft}
	<div class="edit-skeleton" aria-hidden="true">
		<div class="sk-row"><Skeleton shape="circle" width="102px" height="102px" /><Skeleton shape="line" width="140px" height="20px" /></div>
		<Skeleton shape="line" width="120px" />
		<Skeleton shape="block" height="44px" />
		<Skeleton shape="line" width="180px" />
		<div class="sk-row">{#each Array(3) as _}<Skeleton shape="wide" />{/each}</div>
		<Skeleton shape="line" width="220px" />
		{#each Array(5) as _}<Skeleton shape="block" height="56px" />{/each}
	</div>
{:else}
	<form id={formId} class="edit" onsubmit={(e) => { e.preventDefault(); void save(); }} novalidate>
		<div class="col start">
			<div class="pic-row">
				<span class="ring"><Avatar name={shownName} src={picUrl} size={96} /></span>
				<span bind:this={picWrap}>
					<Button variant="secondary" icon="image" onclick={() => picInput?.click()}>{t('profile.edit.changePicture')}</Button>
				</span>
				<input bind:this={picInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onchange={pickPic} />
			</div>

			<Field id="edit-name" label={t('profile.edit.name')} error={nameError || undefined} hint={draft.name.trim() ? undefined : t('profile.edit.nameEmpty')}>
				<input
					id="edit-name"
					class="input"
					bind:value={draft.name}
					maxlength="64"
					placeholder={personName(session.s.name, t('frame.layout.you'))}
					autocomplete="nickname"
					aria-invalid={nameError ? true : undefined}
				/>
			</Field>

			<div class="cover-block">
				<h2>{t('profile.edit.cover')}</h2>
				<CoverPicker choices={settings.cover_choices} value={draft.cover} onpick={pickCover} />
			</div>
		</div>

		<div class="col end">
			{#if !kid}
				<div class="switches" role="group" aria-label={t('profile.edit.others')}>
					<h2 class="switches-title">{t('profile.edit.others')}</h2>
					{#each switches as s (s.key)}
						<label class="switch-row">
							<span class="switch-text">
								<span class="switch-title">{s.title}</span>
								<span class="switch-line" id="sw-{s.key}">{s.text}</span>
							</span>
							<span class="switch">
								<input
									type="checkbox"
									role="switch"
									checked={draft[s.key]}
									onchange={(e) => setSwitch(s.key, e.currentTarget.checked)}
									aria-label={s.title}
									aria-describedby="sw-{s.key}"
								/>
								<span class="sw" aria-hidden="true"></span>
							</span>
						</label>
					{/each}
				</div>
			{/if}

			<!-- Phase 013: its own card below the others, saving at once, not with the form. A Kid gets it like anybody. -->
			<div class="switches level-card">
				<label class="switch-row">
					<span class="switch-text">
						<span class="switch-title">{t('profile.level.switch')}</span>
						<span class="switch-line" id="sw-level">{t('profile.level.switchHint')}</span>
					</span>
					<span class="switch">
						<input
							type="checkbox"
							role="switch"
							checked={levelOn}
							disabled={levelBusy}
							onchange={toggleLevel}
							aria-label={t('profile.level.switch')}
							aria-describedby="sw-level"
						/>
						<span class="sw" aria-hidden="true"></span>
					</span>
				</label>
			</div>
		</div>
	</form>

	{#if actions}<div class="edit-actions">{@render actions()}</div>{/if}

	<!-- Phone: the bar stays at the bottom edge, also while nothing changed. Desktop: no bar, only the leave guard. -->
	<div class="phone-save"><SaveBar dirty={dirty} form={formId} saving={saving} disabled={!!nameError} ondiscard={discard} label={t('profile.edit.save')} variant="pinned" /></div>
	<div class="desktop-save"><SaveBar dirty={dirty} form={formId} saving={saving} disabled={!!nameError} ondiscard={discard} label={t('profile.edit.save')} variant="guard" /></div>
{/if}

<Sheet bind:open={cropOpen} title={t('profile.edit.changePicture')} size="sm" onclose={cropCancelled}>
	{#if cropping}
		<AvatarCrop file={cropping} size={220} oncancel={cropCancelled} ondone={cropped} onfail={cropCancelled} />
	{/if}
</Sheet>

<style>
	.edit { display: flex; flex-direction: column; gap: var(--s-5); }
	/* Room below the form for the pinned Save bar on a phone. */
	@media (max-width: 767px) {
		.edit { padding-bottom: 96px; }
	}
	.col { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; }
	.pic-row { display: flex; align-items: center; gap: var(--s-4); }
	.ring { display: grid; place-items: center; padding: 3px; border-radius: 50%; background: var(--accent); flex: none; }
	.cover-block h2 { font: var(--t-headline); margin-bottom: var(--s-2); }
	.switches { display: flex; flex-direction: column; gap: 0; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	.switches-title { font: var(--t-headline); margin: 0; padding: var(--s-4) var(--s-4) var(--s-2); }
	.switch-row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); cursor: pointer; border-top: 1px solid var(--line); min-height: var(--tap); }
	/* The one row of the Levels and badges card starts the card, so it takes no line above it. */
	.level-card .switch-row { border-top: 0; }
	.switch-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	.switch-title { font: var(--t-callout); font-weight: 600; }
	.switch-line { color: var(--text-muted); font: var(--t-footnote); }
	.edit-skeleton { display: flex; flex-direction: column; gap: var(--s-4); max-width: 640px; }
	.sk-row { display: flex; gap: var(--s-3); align-items: center; }
	.sk-row > :global(*) { flex: 1; }
	/* The picture is a circle of its own size, so the mark never stretches to an oval. */
	.sk-row > :global(.circle) { flex: none; }
	.edit-actions { margin-top: var(--s-4); }
	.phone-save { display: block; }
	.desktop-save { display: none; }
	@media (min-width: 768px) {
		.edit { flex-direction: row; align-items: flex-start; gap: var(--s-6); }
		.col.start { flex: 1; }
		.col.end { flex: 1; }
		.phone-save { display: none; }
		.desktop-save { display: block; }
	}
</style>
