<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Badge from '#lib/ui/Badge.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Field from '#lib/ui/Field.svelte';
	import MessageSwitches from '#lib/profiles/MessageSwitches.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { onMount } from 'svelte';
	import { to } from '#lib/core/paths.ts';

	type Audience = 'only_me' | 'this_server' | 'followers' | 'everyone';
	type Level = 'private' | 'server' | 'public';
	type PartKey = 'profile' | 'watched' | 'ratings' | 'favourites' | 'lists' | 'title_follows' | 'totals';

	type ListRow = { list_id: number; name: string; kind: string; audience: Audience };
	type Visibility = {
		level: Level;
		handle: string;
		enabled: boolean;
		approve_followers: boolean;
		show_people: boolean;
		bio: string;
		can_publish: boolean;
		parts: Record<PartKey, Audience>;
		lists: ListRow[];
	};

	const PART_ORDER: PartKey[] = ['favourites', 'totals', 'watched', 'ratings', 'title_follows', 'lists'];
	const PART_LABEL: Record<PartKey, string> = {
		profile: 'profiles.panel.namePictureBio',
		favourites: 'profiles.panel.favourites',
		totals: 'profiles.panel.totals',
		watched: 'profiles.panel.watched',
		ratings: 'profiles.panel.scores',
		title_follows: 'profiles.panel.titleFollows',
		lists: 'profiles.panel.lists'
	};
	const PART_DESC: Record<PartKey, string> = {
		profile: 'profiles.panel.namePictureBioDesc',
		favourites: 'profiles.panel.favouritesDesc',
		totals: 'profiles.panel.totalsDesc',
		watched: 'profiles.panel.watchedDesc',
		ratings: 'profiles.panel.scoresDesc',
		title_follows: 'profiles.panel.titleFollowsDesc',
		lists: 'profiles.panel.listsDesc'
	};

	let loading = $state(true);
	let loadError = $state(false);
	let vis = $state<Visibility | null>(null);
	let ownerSwitch = $state<boolean | null>(null);
	let featureOff = $state(false);
	let isKid = $state(false);
	let waitingCount = $state(0);
	let busy = $state(false);

	// Handle dialog state
	let handleOpen = $state(false);
	let handleText = $state('');
	let handleSuggestion = $state('');
	let handleStatus = $state<'idle' | 'checking' | 'free' | 'taken' | 'invalid'>('idle');
	let handleBusy = $state(false);

	// Go-private dialog state
	let goPrivateOpen = $state(false);

	// Lists sheet state
	let listsOpen = $state(false);

	// Bio field
	let bioText = $state('');
	let bioSaved = $state('');

	const isOwner = $derived(session.s.role === 'owner');
	const level = $derived(vis?.level ?? 'private');
	const isPublic = $derived(level === 'public');
	const isServer = $derived(level === 'server');

	const audienceOptions = $derived<
		{ value: Audience; label: string; disabled?: boolean }[]
	>([
		{ value: 'only_me', label: t('profiles.audience.onlyMe') },
		{ value: 'this_server', label: t('profiles.audience.thisServer') },
		{ value: 'followers', label: t('profiles.audience.followers') },
		{ value: 'everyone', label: t('profiles.audience.everyone'), disabled: isServer }
	]);

	async function load() {
		loading = true;
		loadError = false;
		featureOff = false;
		try {
			const v = await api.get<Visibility>('/my/profile-visibility');
			if (!v.can_publish) {
				isKid = true;
				vis = v;
				return;
			}
			isKid = false;
			vis = v;
			bioText = v.bio;
			bioSaved = v.bio;
			try {
				const r = await api.get<{ requests: unknown[] }>('/my/profile-visibility/requests');
				waitingCount = r.requests.length;
			} catch {
				waitingCount = 0;
			}
			if (isOwner) {
				try {
					const o = await api.get<{ enabled: boolean }>('/settings/profile-visibility');
					ownerSwitch = o.enabled;
				} catch {
					ownerSwitch = null;
				}
			}
		} catch (e) {
			if (e instanceof ApiError && e.status === 404 && (e.body as { code?: string }).code === 'feature_off') {
				featureOff = true;
				if (isOwner) {
					try {
						const o = await api.get<{ enabled: boolean }>('/settings/profile-visibility');
						ownerSwitch = o.enabled;
					} catch {
						ownerSwitch = null;
					}
				}
			} else {
				loadError = true;
			}
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load();
	});

	async function pickLevel(next: Level) {
		if (!vis || busy) return;
		if (next === 'public') {
			// Open the handle step. Nothing is saved before Continue.
			handleText = vis.handle || '';
			handleStatus = 'idle';
			handleOpen = true;
			try {
				const s = await api.get<{ handle: string }>('/my/profile-visibility/handle/suggestion');
				handleSuggestion = s.handle;
				if (!handleText) {
					handleText = s.handle;
					await checkHandle(s.handle);
				}
			} catch {
				handleSuggestion = '';
			}
			return;
		}
		if (next === 'private') {
			goPrivateOpen = true;
			return;
		}
		// This server only: save at once.
		busy = true;
		try {
			const v = await api.put<Visibility>('/my/profile-visibility/level', { level: next });
			vis = v;
			if (v.level === 'server') {
				const hadEveryone = Object.values(v.parts).some((a) => a === 'everyone');
				if (hadEveryone) toasts.push(t('profiles.errors.everyoneLowered'), 'ok');
			}
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function checkHandle(text: string) {
		if (!text || text.length < 3) {
			handleStatus = 'idle';
			return;
		}
		handleStatus = 'checking';
		try {
			const r = await api.get<{ handle: string; available: boolean; code: string }>(
				`/my/profile-visibility/handle/check?handle=${encodeURIComponent(text)}`
			);
			if (r.available) handleStatus = 'free';
			else handleStatus = r.code === 'bad_handle' ? 'invalid' : 'taken';
		} catch {
			handleStatus = 'idle';
		}
	}

	async function saveHandle() {
		if (handleStatus !== 'free' || handleBusy) return;
		handleBusy = true;
		try {
			await api.put('/my/profile-visibility/handle', { handle: handleText });
			const v = await api.put<Visibility>('/my/profile-visibility/level', { level: 'public' });
			vis = v;
			handleOpen = false;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			handleBusy = false;
		}
	}

	async function newSuggestion() {
		try {
			const s = await api.get<{ handle: string }>('/my/profile-visibility/handle/suggestion');
			handleSuggestion = s.handle;
			handleText = s.handle;
			await checkHandle(s.handle);
		} catch {
			// Keep the old text.
		}
	}

	async function goPrivate() {
		goPrivateOpen = false;
		busy = true;
		try {
			await api.del('/my/profile-visibility');
			await load();
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function setPartAudience(part: PartKey, audience: Audience) {
		if (!vis || busy) return;
		busy = true;
		try {
			const v = await api.put<Visibility>(`/my/profile-visibility/parts/${part}`, { audience });
			vis = v;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
			await load();
		} finally {
			busy = false;
		}
	}

	async function setListAudience(listId: number, audience: Audience) {
		if (!vis || busy) return;
		busy = true;
		try {
			const v = await api.put<Visibility>(`/my/profile-visibility/lists/${listId}`, { audience });
			vis = v;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
			await load();
		} finally {
			busy = false;
		}
	}

	async function togglePublicProfile(on: boolean) {
		if (!vis || busy) return;
		if (!on) {
			goPrivateOpen = true;
			return;
		}
		busy = true;
		try {
			const v = await api.put<Visibility>('/my/profile-visibility/options', {
				enabled: true,
				approve_followers: vis.approve_followers,
				show_people: vis.show_people,
				bio: vis.bio
			});
			vis = v;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function toggleApproveFollowers(on: boolean) {
		if (!vis || busy) return;
		busy = true;
		try {
			const v = await api.put<Visibility>('/my/profile-visibility/options', {
				enabled: vis.enabled,
				approve_followers: on,
				show_people: vis.show_people,
				bio: vis.bio
			});
			vis = v;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function toggleShowPeople(on: boolean) {
		if (!vis || busy) return;
		busy = true;
		try {
			const v = await api.put<Visibility>('/my/profile-visibility/options', {
				enabled: vis.enabled,
				approve_followers: vis.approve_followers,
				show_people: on,
				bio: vis.bio
			});
			vis = v;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function toggleOwnerSwitch(on: boolean) {
		if (busy) return;
		busy = true;
		try {
			const o = await api.put<{ enabled: boolean }>('/settings/profile-visibility', { enabled: on });
			ownerSwitch = o.enabled;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	async function saveBio() {
		if (!vis || busy || bioText === bioSaved) return;
		busy = true;
		try {
			const v = await api.put<Visibility>('/my/profile-visibility/options', {
				enabled: vis.enabled,
				approve_followers: vis.approve_followers,
				show_people: vis.show_people,
				bio: bioText
			});
			vis = v;
			bioSaved = v.bio;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busy = false;
		}
	}

	const publicListCount = $derived(vis ? vis.lists.filter((l) => (isServer ? l.audience !== 'only_me' : l.audience === 'everyone')).length : 0);
	const totalListCount = $derived(vis?.lists.length ?? 0);
</script>

<svelte:head><title>{t('profiles.visibility.title')} · HolyArrs</title></svelte:head>

<PageHeader title={t('profiles.visibility.title')} />

{#if loading}
	<div class="pv-loading">
		<Skeleton width="100%" height="120px" />
		<Skeleton width="100%" height="200px" />
		<Skeleton width="100%" height="80px" />
	</div>
{:else if loadError}
	<LoadError hasData={false} onretry={load} />
{:else if featureOff}
	<EmptyState icon="eyeOff" title={t('profiles.visibility.featureOff')} page />
	{#if isOwner && ownerSwitch !== null}
		<SettingsCard title={t('profiles.visibility.ownerSwitch')} icon="shield">
			<label class="switch">
				<input type="checkbox" checked={ownerSwitch} disabled={busy} aria-label={t('profiles.visibility.ownerSwitch')} onchange={(e) => toggleOwnerSwitch(e.currentTarget.checked)} />
				<span class="sw" aria-hidden="true"></span>
				<span><span class="hint">{t('profiles.visibility.ownerSwitchCalendar')}</span></span>
			</label>
		</SettingsCard>
	{/if}
{:else if isKid}
	<EmptyState icon="user" title={t('profiles.visibility.kidNotice')} page />
{:else if vis}
	<!-- Level cards -->
	<div class="level-cards" role="radiogroup" aria-label={t('profiles.visibility.title')}>
		<button
			type="button"
			role="radio"
			aria-checked={level === 'private'}
			class="level-card"
			class:selected={level === 'private'}
			onclick={() => pickLevel('private')}
			disabled={busy}
		>
			<span class="lc-icon"><Icon name="eyeOff" size={22} /></span>
			<span class="lc-body">
				<span class="lc-title">{t('profiles.visibility.private')} <Badge label={t('profiles.visibility.default')} /></span>
				<span class="lc-desc">{t('profiles.visibility.privateDesc')}</span>
			</span>
		</button>
		<button
			type="button"
			role="radio"
			aria-checked={level === 'server'}
			class="level-card"
			class:selected={level === 'server'}
			onclick={() => pickLevel('server')}
			disabled={busy}
		>
			<span class="lc-icon"><Icon name="people" size={22} /></span>
			<span class="lc-body">
				<span class="lc-title">{t('profiles.visibility.server')}</span>
				<span class="lc-desc">{t('profiles.visibility.serverDesc')}</span>
			</span>
		</button>
		<button
			type="button"
			role="radio"
			aria-checked={level === 'public'}
			class="level-card"
			class:selected={level === 'public'}
			onclick={() => pickLevel('public')}
			disabled={busy}
		>
			<span class="lc-icon"><Icon name="globe" size={22} /></span>
			<span class="lc-body">
				<span class="lc-title">{t('profiles.visibility.public')}</span>
				<span class="lc-desc">{t('profiles.visibility.publicDesc')}</span>
			</span>
		</button>
	</div>

	<div class="pv-columns">
		<div class="pv-main">
			<!-- What still works in private -->
			{#if level === 'private'}
				<SettingsCard title={t('profiles.visibility.stillWorks')} icon="check">
					<ul class="still-list">
						<li><Icon name="check" size={16} /><span>{t('profiles.visibility.stillTrack')}</span></li>
						<li><Icon name="check" size={16} /><span>{t('profiles.visibility.stillOpen')}</span></li>
						<li><Icon name="check" size={16} /><span>{t('profiles.visibility.stillKeep')}</span></li>
					</ul>
					<p class="no-data"><Icon name="eyeOff" size={16} /><span>{t('profiles.visibility.noDataLeaves')}</span></p>
				</SettingsCard>
			{/if}

			<!-- Public profile panel -->
			{#if isPublic || isServer}
				<SettingsCard title={t('profiles.panel.title')} icon="globe">
					{#if isPublic}
						<label class="switch">
							<input type="checkbox" checked={vis.enabled} disabled={busy} onchange={(e) => togglePublicProfile(e.currentTarget.checked)} />
							<span class="sw" aria-hidden="true"></span>
							<span><b>{t('profiles.panel.publicSwitch')}</b><br /><span class="hint">{t('profiles.panel.publicSwitchDesc')}</span></span>
						</label>
					{/if}
					<label class="switch">
						<input type="checkbox" checked={vis.approve_followers} disabled={busy} onchange={(e) => toggleApproveFollowers(e.currentTarget.checked)} />
						<span class="sw" aria-hidden="true"></span>
						<span><b>{t('profiles.panel.approveSwitch')}</b><br /><span class="hint">{t('profiles.panel.approveSwitchDesc')}</span></span>
					</label>

					<a class="followers-row" href={to('/settings/profile-visibility/requests')}>
						<Icon name="people" size={18} />
						<span class="followers-text">
							<b>{t('profiles.requests.row')}</b>
							<span class="hint">{t('profiles.requests.rowDesc', { n: waitingCount })}</span>
						</span>
						<Icon name="chevronRight" size={16} />
					</a>

					<h3 class="who-heading">{t('profiles.panel.whoCanSee')}</h3>

					<!-- Name, picture and bio: always shown -->
					<div class="part-row">
						<div class="part-text">
							<b>{t('profiles.panel.namePictureBio')}</b>
							<span class="hint">{t('profiles.panel.namePictureBioDesc')}</span>
						</div>
						<span class="badge-fit"><Badge label={t('profiles.panel.alwaysShown')} /></span>
					</div>

					<!-- Part rows with audience pickers -->
					{#each PART_ORDER as part (part)}
						<div class="part-row">
							<div class="part-text">
								<b>{t(PART_LABEL[part])}</b>
								<span class="hint">{t(PART_DESC[part])}</span>
							</div>
							{#if part === 'lists'}
								<Button size="sm" variant="secondary" onclick={() => (listsOpen = true)}>
									{isServer
										? t('profiles.panel.listsShared', { n: publicListCount, m: totalListCount })
										: t('profiles.panel.listsPublic', { n: publicListCount, m: totalListCount })}
								</Button>
							{:else}
								<SegmentedControl
									label="{t(PART_LABEL[part])}, {t('profiles.panel.whoCanSee').toLowerCase()}"
									options={audienceOptions}
									value={vis.parts[part]}
									wrap
									onchange={(v) => setPartAudience(part, v)}
								/>
							{/if}
						</div>
					{/each}

					<!-- Bio field -->
					<Field id="bio" label={t('profiles.panel.bio')}>
						<textarea id="bio" bind:value={bioText} maxlength={160} rows={3}></textarea>
					</Field>
					{#if bioText !== bioSaved}
						<Button size="sm" variant="primary" onclick={saveBio} disabled={busy}>{t('profiles.panel.save')}</Button>
					{/if}

					{#if isPublic}
						<p class="never-public"><Icon name="eyeOff" size={16} /><span>{t('profiles.panel.neverPublic')}</span></p>
					{/if}
				</SettingsCard>
			{/if}

			<!-- Show people switch -->
			<SettingsCard title={t('profiles.visibility.showPeople')} icon="people">
				<label class="switch">
					<input type="checkbox" checked={vis.show_people} disabled={busy} aria-label={t('profiles.visibility.showPeople')} onchange={(e) => toggleShowPeople(e.currentTarget.checked)} />
					<span class="sw" aria-hidden="true"></span>
					<span><span class="hint">{t('profiles.visibility.showPeopleDesc')}</span></span>
				</label>
			</SettingsCard>

			<!-- Messages in the bell: every level, while people are shown -->
			{#if vis.show_people}
				<div data-testid="message-switches">
					<MessageSwitches {level} />
				</div>
			{/if}

			<!-- Owner switch -->
			{#if isOwner && ownerSwitch !== null}
				<SettingsCard title={t('profiles.visibility.ownerSwitch')} icon="shield">
					<label class="switch">
						<input type="checkbox" checked={ownerSwitch} disabled={busy} aria-label={t('profiles.visibility.ownerSwitch')} onchange={(e) => toggleOwnerSwitch(e.currentTarget.checked)} />
						<span class="sw" aria-hidden="true"></span>
						<span><span class="hint">{t('profiles.visibility.ownerSwitchCalendar')}</span></span>
					</label>
				</SettingsCard>
			{/if}

			<!-- Operator notice -->
			<p class="operator-notice"><Icon name="info" size={16} /><span>{t('profiles.visibility.operatorNotice')}</span></p>
		</div>

		<!-- Right column: How others see you -->
		{#if isPublic || isServer}
			<div class="pv-side">
				<SettingsCard title={t('profiles.panel.howOthersSee')} icon="eye">
					<div class="preview-card">
						<div class="preview-cover"></div>
						<div class="preview-avatar"><Avatar name={vis.handle || '?'} size={64} /></div>
						<div class="preview-name">{vis.handle || '—'}</div>
						<div class="preview-handle">@{vis.handle || '—'}</div>
						{#if vis.bio}<div class="preview-bio">{vis.bio}</div>{/if}
					</div>
				</SettingsCard>
				{#if isPublic}
					<Button variant="secondary" icon="eye" disabled full>
						{t('profiles.panel.checkPublic')}
					</Button>
					<p class="not-available">{t('profiles.handle.notAvailable')}</p>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<!-- Handle dialog -->
<Sheet open={handleOpen} title={t('profiles.handle.title')} size="md" onclose={() => (handleOpen = false)}>
	<div class="handle-reasons">
		<div class="reason">
			<span class="reason-icon"><Icon name="globe" size={20} /></span>
			<div><b>{t('profiles.handle.reason1')}</b><p>{t('profiles.handle.reason1Desc')}</p></div>
		</div>
		<div class="reason">
			<span class="reason-icon"><Icon name="shield" size={20} /></span>
			<div><b>{t('profiles.handle.reason2')}</b><p>{t('profiles.handle.reason2Desc')}</p></div>
		</div>
		<div class="reason">
			<span class="reason-icon"><Icon name="eye" size={20} /></span>
			<div><b>{t('profiles.handle.reason3')}</b><p>{t('profiles.handle.reason3Desc')}</p></div>
		</div>
	</div>

	<Field id="handle" label={t('profiles.handle.field')}>
		<div class="handle-input">
			<span class="at">@</span>
			<input
				id="handle"
				bind:value={handleText}
				oninput={() => checkHandle(handleText)}
				placeholder={handleSuggestion}
				autocomplete="off"
			/>
			{#if handleStatus === 'free'}<span class="free-mark"><Icon name="check" size={14} />{t('profiles.handle.free')}</span>{/if}
			<button type="button" class="suggest-btn" onclick={newSuggestion} aria-label={t('profiles.handle.newSuggestion')}>
				<Icon name="refresh" size={16} />
			</button>
		</div>
	</Field>
	{#if handleStatus === 'taken'}<p class="field-error">{t('profiles.handle.taken')}</p>{/if}
	{#if handleStatus === 'invalid'}<p class="field-error">{t('profiles.handle.invalid')}</p>{/if}
	<p class="hint">{t('profiles.handle.madeUp')}</p>
	<p class="not-available"><Icon name="info" size={16} /><span>{t('profiles.handle.notAvailable')}</span></p>

	{#snippet footer()}
		<Button variant="secondary" onclick={() => (handleOpen = false)}>{t('profiles.handle.keepPrivate')}</Button>
		<Button variant="primary" onclick={saveHandle} disabled={handleStatus !== 'free' || handleBusy} busy={handleBusy}>
			{t('profiles.handle.continue')}
		</Button>
	{/snippet}
</Sheet>

<!-- Go private dialog -->
<Sheet open={goPrivateOpen} title={t('profiles.goPrivate.title')} size="md" onclose={() => (goPrivateOpen = false)}>
	<div class="handle-reasons">
		<div class="reason">
			<span class="reason-icon"><Icon name="x" size={20} /></span>
			<div><b>{t('profiles.goPrivate.copyDeleted')}</b><p>{t('profiles.goPrivate.copyDeletedDesc')}</p></div>
		</div>
		<div class="reason">
			<span class="reason-icon"><Icon name="people" size={20} /></span>
			<div><b>{t('profiles.goPrivate.followingStops')}</b><p>{t('profiles.goPrivate.followingStopsDesc')}</p></div>
		</div>
		<div class="reason">
			<span class="reason-icon"><Icon name="check" size={20} /></span>
			<div><b>{t('profiles.goPrivate.ownDataStays')}</b><p>{t('profiles.goPrivate.ownDataStaysDesc')}</p></div>
		</div>
	</div>
	<p class="saved-note"><Icon name="info" size={16} /><span>{t('profiles.goPrivate.savedPicture')}</span></p>

	{#snippet footer()}
		<Button variant="secondary" onclick={() => (goPrivateOpen = false)}>{isServer ? t('profiles.goPrivate.keepSharing') : t('profiles.goPrivate.stayPublic')}</Button>
		<Button variant="primary" onclick={goPrivate} busy={busy}>{t('profiles.goPrivate.makePrivate')}</Button>
	{/snippet}
</Sheet>

<!-- Lists sheet -->
<Sheet open={listsOpen} title={t('profiles.listsSheet.title')} size="md" onclose={() => (listsOpen = false)}>
	{#if vis}
		<p class="hint">{t('profiles.listsSheet.widerNote')}</p>
		<div class="part-row">
			<div class="part-text"><b>{t('profiles.listsSheet.allLists')}</b></div>
			<SegmentedControl
				label={t('profiles.listsSheet.allLists')}
				options={audienceOptions}
				value={vis.parts.lists}
				wrap
				onchange={(v) => setPartAudience('lists', v)}
			/>
		</div>
		{#each vis.lists as list (list.list_id)}
			<div class="part-row">
				<div class="part-text"><b>{list.name}</b></div>
				<SegmentedControl
					label={list.name}
					options={audienceOptions}
					value={list.audience}
					wrap
					onchange={(v) => setListAudience(list.list_id, v)}
				/>
			</div>
		{/each}
	{/if}
</Sheet>

<style>
	.pv-loading { display: flex; flex-direction: column; gap: 16px; }
	.level-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px; }
	.level-card {
		display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
		padding: 18px; border-radius: var(--r-panel); border: 1.5px solid var(--line);
		background: var(--surface-1); cursor: pointer; text-align: start;
		transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
	}
	.level-card:hover { border-color: var(--line-strong); }
	.level-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
	.level-card:disabled { opacity: 0.6; cursor: default; }
	.lc-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent-text); }
	.lc-body { display: flex; flex-direction: column; gap: 4px; }
	.lc-title { font: var(--t-headline); font-weight: 600; display: flex; align-items: center; gap: 8px; }
	.lc-desc { font: var(--t-callout); color: var(--text-muted); }
	.pv-columns { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 20px; align-items: start; }
	.pv-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
	.pv-side { display: flex; flex-direction: column; gap: 12px; }
	.still-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
	.still-list li { display: flex; align-items: center; gap: 8px; font: var(--t-callout); }
	.still-list li :global(.icon) { color: var(--ok-text); flex: none; }
	.no-data { display: flex; align-items: center; gap: 8px; margin-top: 12px; padding: 10px 14px; border-radius: var(--r-btn); background: var(--surface-2); font: var(--t-callout); color: var(--text-muted); }
	.who-heading { font: var(--t-headline); font-size: 15px; font-weight: 600; margin: 8px 0 4px; }
	.followers-row { display: flex; align-items: center; gap: 12px; min-height: 44px; margin: 10px 0 4px; padding: 10px 12px; border-radius: var(--r-btn); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); color: var(--text); text-decoration: none; }
	.followers-text { display: flex; flex-direction: column; gap: 2px; flex: 1; min-width: 0; }
	.followers-text b { font: var(--t-callout); font-weight: 600; }
	.part-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--line); }
	.part-row:last-child { border-bottom: none; }
	.badge-fit { flex: none; align-self: center; }
	.part-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.part-text b { font: var(--t-callout); font-weight: 600; }
	.part-text .hint { font: var(--t-footnote); color: var(--text-muted); }
	.never-public { display: flex; align-items: center; gap: 8px; margin-top: 8px; font: var(--t-footnote); color: var(--text-muted); }
	.operator-notice { display: flex; align-items: flex-start; gap: 8px; padding: 12px 16px; border-radius: var(--r-btn); background: var(--surface-2); font: var(--t-footnote); color: var(--text-muted); }
	.preview-card { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 4px; padding: 16px 0; }
	.preview-cover { width: 100%; height: 80px; border-radius: var(--r-btn); background: var(--surface-2); margin-bottom: -40px; }
	.preview-avatar { position: relative; z-index: 1; }
	.preview-name { font: var(--t-headline); font-weight: 600; margin-top: 8px; }
	.preview-handle { font: var(--t-callout); color: var(--text-muted); }
	.preview-bio { font: var(--t-footnote); color: var(--text-muted); margin-top: 4px; max-width: 240px; }
	.not-available { display: flex; align-items: center; gap: 6px; font: var(--t-footnote); color: var(--text-muted); text-align: center; justify-content: center; }
	.handle-reasons { display: flex; flex-direction: column; gap: 16px; margin-bottom: 20px; }
	.reason { display: flex; gap: 12px; align-items: flex-start; }
	.reason-icon { width: 36px; height: 36px; flex: none; display: grid; place-items: center; border-radius: 50%; background: var(--surface-2); color: var(--text-muted); }
	.reason b { font: var(--t-callout); font-weight: 600; }
	.reason p { font: var(--t-footnote); color: var(--text-muted); margin-top: 2px; }
	.handle-input { display: flex; align-items: center; gap: 0; border: 1px solid var(--line-strong); border-radius: var(--r-btn); background: var(--surface-1); overflow: hidden; }
	.handle-input .at { padding: 0 0 0 12px; color: var(--text-muted); font: var(--t-body); }
	.handle-input input { flex: 1; border: none; background: none; padding: 10px 8px; font: var(--t-body); color: var(--text); outline: none; min-width: 0; }
	.free-mark { display: flex; align-items: center; gap: 4px; padding: 0 8px; color: var(--ok-text); font: var(--t-footnote); font-weight: 600; white-space: nowrap; }
	.suggest-btn { display: grid; place-items: center; width: 36px; height: 36px; border: none; background: none; color: var(--text-muted); cursor: pointer; border-radius: var(--r-btn); }
	.suggest-btn:hover { color: var(--text); background: var(--surface-2); }
	.field-error { color: var(--fail-text); font: var(--t-footnote); margin-top: 4px; }
	.saved-note { display: flex; align-items: flex-start; gap: 8px; padding: 10px 14px; border-radius: var(--r-btn); background: var(--surface-2); font: var(--t-footnote); color: var(--text-muted); margin-top: 16px; }
	textarea { width: 100%; border: 1px solid var(--line-strong); border-radius: var(--r-btn); background: var(--surface-1); padding: 10px 12px; font: var(--t-body); color: var(--text); resize: vertical; }
	@media (max-width: 900px) {
		.pv-columns { grid-template-columns: 1fr; }
		.level-cards { grid-template-columns: 1fr; }
		.part-row { flex-direction: column; align-items: stretch; gap: 8px; }
		.badge-fit { align-self: flex-start; }
	}
</style>
