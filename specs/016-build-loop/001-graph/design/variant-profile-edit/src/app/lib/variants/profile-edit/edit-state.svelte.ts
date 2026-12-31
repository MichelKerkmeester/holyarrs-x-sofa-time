// The shared state of every form of Edit profile: the load, the draft, the save
// order (name, picture, then settings), the crop sheet and the Levels and badges
// switch that saves at once. The present form and the five variants all run on
// this, so a variant changes only the form, never the facts or the actions.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { session } from '#lib/core/session.svelte.ts';
import { profile, saveDisplayName, loadProfile } from '#lib/accounts/index.ts';
import { displayNameError } from '#lib/accounts/profile.ts';
import { personName } from '#lib/core/plain.ts';
import { api, message } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { onMount } from 'svelte';
import { changed, draftOf, loadProfileSettings, saveProfileSettings, type CoverChoice, type ProfileDraft, type ProfileSettings } from '#lib/profile/profile-settings.ts';
import { loadLevelSettings, saveLevelSettings } from '#lib/profile/profile-level.ts';
import { DEMO_LONG_NAME, DEMO_REFUSED_NAME, type DemoState, type SaveReport } from './types.ts';

const AVATAR_MAX = 5 * 1024 * 1024;

// Unique form ids, so several forms can stand on one catalog page.
let seq = 0;

export function useProfileEdit(onstate?: (s: SaveReport) => void, formId?: string, demo?: DemoState) {
	const id = formId ?? `profile-edit-form-${++seq}`;

	let settings = $state<ProfileSettings | null>(null);
	let failed = $state(demo === 'failed');
	let draft = $state<ProfileDraft | null>(null);
	let saving = $state(demo === 'saving');
	let savedName = $state('');

	// The Levels and badges switch, on by default until the answer comes.
	let levelOn = $state(true);
	let levelBusy = $state(false);

	// The picture: a picked file opens the crop in a sheet, done puts it in the draft.
	let cropping = $state<File | null>(null);
	let cropOpen = $state(false);

	const kid = $derived(demo === 'kid' ? true : session.kid);
	const nameError = $derived(draft ? displayNameError(draft.name) : '');
	const dirty = $derived(draft && settings ? changed(draft, settings, savedName) : false);
	const ready = $derived(!!settings && !!draft);
	const shownName = $derived(draft?.name.trim() || personName(session.s.name, t('frame.layout.you')));
	const picUrl = $derived(draft?.picture?.url ?? session.s.avatar);
	// The cover the draft would save: the picked choice's picture, else the saved one.
	const coverUrl = $derived.by(() => {
		if (!settings || !draft) return null;
		const choice = settings.cover_choices.find((c) => c.tmdb_id === draft.cover?.tmdb_id);
		return choice?.backdrop ?? settings.cover_url;
	});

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

	// The catalog states stand on the loaded data with one change each.
	function applyDemo() {
		if (!draft || !settings) return;
		if (demo === 'long-name') draft.name = DEMO_LONG_NAME;
		else if (demo === 'refused-name') draft.name = DEMO_REFUSED_NAME;
		else if (demo === 'saving') draft.totals = !settings.totals;
	}

	onMount(() => {
		if (demo === 'failed') return;
		void load().then(applyDemo);
		void loadLevelSettings()
			.then((r) => (levelOn = r.enabled))
			.catch(() => {});
	});

	function pickPic(e: Event) {
		const input = e.currentTarget as HTMLInputElement;
		const f = input.files?.[0];
		if (!f) return;
		input.value = '';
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
	}

	function cropCancelled() {
		cropOpen = false;
		cropping = null;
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

	// The Levels and badges switch saves at once. A failed save puts it back.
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

	return {
		get formId() {
			return id;
		},
		get settings() {
			return settings;
		},
		get failed() {
			return failed;
		},
		get draft() {
			return draft;
		},
		get saving() {
			return saving;
		},
		get levelOn() {
			return levelOn;
		},
		get levelBusy() {
			return levelBusy;
		},
		get cropping() {
			return cropping;
		},
		get cropOpen() {
			return cropOpen;
		},
		set cropOpen(v: boolean) {
			cropOpen = v;
		},
		get kid() {
			return kid;
		},
		get nameError() {
			return nameError;
		},
		get dirty() {
			return dirty;
		},
		get ready() {
			return ready;
		},
		get shownName() {
			return shownName;
		},
		get picUrl() {
			return picUrl;
		},
		get coverUrl() {
			return coverUrl;
		},
		get switches() {
			return switches;
		},
		load,
		pickPic,
		cropped,
		cropCancelled,
		pickCover,
		setSwitch,
		discard,
		toggleLevel,
		save
	};
}

export type ProfileEditState = ReturnType<typeof useProfileEdit>;
