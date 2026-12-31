<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs, registerPageTopbar } from '#lib/core/top-crumbs.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { page } from '$app/state';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import { onMount } from 'svelte';
	import ProfileOther from '#lib/profile/ProfileOther.svelte';
	import { bannerWords, listsOf, type OtherProfile } from '#lib/profile/profile-other.ts';
	import { loadMyLists, loadListPeople, type PersonalList } from '#lib/requests/personal-lists.ts';

	const id = $derived(Number(page.params.id));
	const own = $derived(session.s.id === id);
	const validId = $derived(Number.isInteger(id) && id > 0);

	let profile = $state<OtherProfile | null>(null);
	let lists = $state<PersonalList[]>([]);
	let people = $state<{ id: number; display_name: string; avatar_url: string }[]>([]);
	let notFound = $state(false);
	let failed = $state(false);
	let loading = $state(true);

	// The banner names the other adults who can sign in.
	const names = $derived(bannerWords(people));

	async function load() {
		if (!validId) {
			notFound = true;
			loading = false;
			return;
		}
		loading = true;
		failed = false;
		notFound = false;
		try {
			const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
			const r = await api.get<OtherProfile>(`/users/${id}/profile?tz=${encodeURIComponent(tz)}`);
			profile = r;
			if (own) {
				setTopCrumbs({ label: t('profile.title'), href: to('/profile') }, t('profile.other.asOthers'));
				try {
					people = await loadListPeople();
				} catch {
					people = [];
				}
			}
			if (r.shared_lists) {
				try {
					lists = listsOf(await loadMyLists(), id, own);
				} catch {
					lists = [];
				}
			}
		} catch (err) {
			const status = (err as { status?: number })?.status;
			if (status === 404) notFound = true;
			else failed = true;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load();
	});

	function closePreview() {
		history.back();
	}
	// The word of the top bar and the tab: the name once it is known, else a neutral word.
	const title = $derived(profile ? profile.name || t('profile.other.noName') : notFound ? t('profile.other.notFoundTitle') : t('profile.title'));
</script>

<svelte:head><title>{title} · HolyArrs</title></svelte:head>

<!-- Phone top bar with a back button and the name. It stands above the banner. -->
<div class="phone-topbar" use:registerPageTopbar>
	<IconButton icon="back" label={t('frame.top.back')} onclick={() => history.back()} />
	<span class="topbar-name">{profile ? profile.name || t('profile.other.noName') : ''}</span>
</div>

{#if own && !notFound && !failed}
	<div class="preview-banner" role="note">
		<Icon name="eye" size={18} />
		<span>{t('profile.other.banner', { names })}</span>
		<span class="delay">{t('profile.other.bannerDelay')}</span>
		<Button variant="plain" size="sm" onclick={closePreview}>{t('profile.other.close')}</Button>
	</div>
{/if}

{#if loading}
	<div class="other-skeleton" aria-hidden="true">
		<Skeleton shape="block" height="200px" />
		<div class="sk-row"><Skeleton shape="circle" /><Skeleton shape="line" width="160px" height="28px" /></div>
		<Skeleton shape="line" width="200px" />
		<div class="sk-grid">{#each Array(6) as _}<Skeleton shape="poster" />{/each}</div>
	</div>
{:else if notFound}
	<EmptyState
		page
		icon="eyeOff"
		title={t('profile.other.notFoundTitle')}
		text={t('profile.other.notFoundText')}
		action={{ label: t('profile.other.notFoundLink'), href: to('/profile') }}
	/>
{:else if failed}
	<LoadError hasData={false} onretry={load} />
{:else if profile}
	<ProfileOther {profile} {lists} {own} />
{/if}

<style>
	.preview-banner { display: flex; align-items: center; flex-wrap: wrap; gap: var(--s-2) var(--s-3); padding: var(--s-3) var(--s-4); margin-bottom: var(--s-4); border-radius: var(--r-panel); background: var(--surface-2); font: var(--t-callout); }
	.preview-banner :global(.icon) { color: var(--text-muted); flex: none; }
	.delay { color: var(--text-muted); font: var(--t-footnote); flex-basis: 100%; }
	.preview-banner :global(.ui-btn) { margin-inline-start: auto; }
	.phone-topbar { display: flex; align-items: center; gap: var(--s-2); margin-bottom: var(--s-3); }
	.topbar-name { flex: 1; text-align: center; font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.other-skeleton { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; }
	.sk-row { display: flex; align-items: center; gap: var(--s-3); }
	.sk-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-3); }
	@media (min-width: 768px) {
		.phone-topbar { display: none; }
		.sk-grid { grid-template-columns: repeat(6, 1fr); }
	}
</style>
