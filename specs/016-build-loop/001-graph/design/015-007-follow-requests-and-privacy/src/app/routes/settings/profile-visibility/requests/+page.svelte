<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import BlockReportMenu from '#lib/profiles/BlockReportMenu.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { phone } from '#lib/core/motion.ts';
	import { to } from '#lib/core/paths.ts';
	import { onMount, tick } from 'svelte';

	type Person = { user_id: number; display_name: string; handle: string; avatar_url: string | null; created_at: string };
	type RequestRow = Person & { followed_by: string; titles_in_common: number };

	let loading = $state(true);
	let loadError = $state(false);
	let requests = $state<RequestRow[]>([]);
	let followers = $state<Person[]>([]);
	let blocks = $state<Person[]>([]);

	let sheetFor = $state<Person | null>(null);
	let removeFor = $state<Person | null>(null);
	let blockReport: ReturnType<typeof BlockReportMenu> | undefined = $state();
	let blockReportFor = $state<Person | null>(null);
	let busyId = $state(0);

	async function load() {
		loading = true;
		loadError = false;
		try {
			const r = await api.get<{ requests: RequestRow[]; followers: Person[] }>('/my/profile-visibility/requests');
			requests = r.requests;
			followers = r.followers;
			try {
				const b = await api.get<{ blocks: Person[] }>('/my/profile-visibility/blocks');
				blocks = b.blocks;
			} catch {
				blocks = [];
			}
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load();
	});

	const empty = $derived(!loading && !loadError && requests.length === 0 && followers.length === 0 && blocks.length === 0);

	function name(p: Person) {
		return p.display_name || p.handle;
	}

	function rowItems(p: Person) {
		return [
			{ label: t('profiles.menu.removeFollower'), icon: 'x' as const, sub: t('profiles.menu.removeFollowerDesc'), destructive: false, onselect: () => void askRemove(p) },
			{ label: t('profiles.menu.block'), icon: 'declined' as const, sub: t('profiles.menu.blockDesc'), destructive: false, onselect: () => void askBlock(p) },
			{ label: t('profiles.menu.report'), icon: 'alert' as const, sub: t('profiles.menu.reportDesc'), destructive: true, onselect: () => void askReport(p) }
		];
	}

	function askRemove(p: Person) {
		sheetFor = null;
		removeFor = p;
	}

	async function askBlock(p: Person) {
		sheetFor = null;
		blockReportFor = p;
		await tick();
		blockReport?.openBlock();
	}

	async function askReport(p: Person) {
		sheetFor = null;
		blockReportFor = p;
		await tick();
		blockReport?.openReport();
	}

	async function accept(r: RequestRow) {
		if (busyId) return;
		busyId = r.user_id;
		try {
			await api.post(`/my/profile-visibility/requests/${r.user_id}/approve`, {});
			requests = requests.filter((x) => x.user_id !== r.user_id);
			followers = [...followers, r];
			toasts.push(t('profiles.requests.acceptedToast', { name: name(r) }), 'ok');
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				toasts.push(t('profiles.requests.goneToast'), 'fail');
				void load();
			} else {
				toasts.push(t('profiles.errors.couldntSave'), 'fail');
			}
		} finally {
			busyId = 0;
		}
	}

	async function decline(r: RequestRow) {
		if (busyId) return;
		busyId = r.user_id;
		try {
			await api.post(`/my/profile-visibility/requests/${r.user_id}/decline`, {});
			requests = requests.filter((x) => x.user_id !== r.user_id);
			toasts.push(t('profiles.requests.declinedToast', { name: name(r) }), 'ok', {
				action: {
					label: t('profiles.requests.letAskAgain'),
					run: () => void api.del(`/my/profile-visibility/followers/${r.user_id}`).then(() => void load()).catch(() => {})
				}
			});
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				toasts.push(t('profiles.requests.goneToast'), 'fail');
				void load();
			} else {
				toasts.push(t('profiles.errors.couldntSave'), 'fail');
			}
		} finally {
			busyId = 0;
		}
	}

	async function remove() {
		const p = removeFor;
		if (!p || busyId) return;
		busyId = p.user_id;
		try {
			await api.del(`/my/profile-visibility/followers/${p.user_id}`);
			followers = followers.filter((x) => x.user_id !== p.user_id);
			removeFor = null;
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busyId = 0;
		}
	}

	async function unblock(p: Person) {
		if (busyId) return;
		busyId = p.user_id;
		try {
			await api.del(`/my/profile-visibility/blocks/${p.user_id}`);
			blocks = blocks.filter((x) => x.user_id !== p.user_id);
			toasts.push(t('profiles.requests.unblockedToast', { name: name(p) }), 'ok');
		} catch {
			toasts.push(t('profiles.errors.couldntSave'), 'fail');
		} finally {
			busyId = 0;
		}
	}
</script>

<PageHeader title={t('profiles.requests.title')} back={{ href: to('/settings/profile-visibility'), label: t('profiles.settings.label') }} />

{#if loading}
	<div class="rq-loading">
		<Skeleton width="100%" height="96px" />
		<Skeleton width="100%" height="96px" />
		<Skeleton width="100%" height="64px" />
	</div>
{:else if loadError}
	<LoadError hasData={false} onretry={load} />
{:else if empty}
	<EmptyState icon="people" title={t('profiles.requests.noFollowers')} text={t('profiles.requests.noFollowersDesc')} page />
{:else}
	<div class="rq-columns">
		{#if requests.length > 0}
			<section class="rq-requests">
				<h2>{t('profiles.requests.want', { n: requests.length })}</h2>
				<div class="rq-cards">
					{#each requests as r (r.user_id)}
						<div class="rq-card">
							<Avatar name={name(r)} src={r.avatar_url} size={44} label={name(r)} />
							<div class="rq-who">
								<span class="rq-name"><b>{name(r)}</b> <span class="rq-handle">@{r.handle}</span></span>
								<span class="rq-sub">{r.followed_by ? t('profiles.requests.followedBy', { name: r.followed_by }) : t('profiles.requests.titlesInCommon', { n: r.titles_in_common })}</span>
							</div>
							<div class="rq-btns">
								<Button variant="secondary" size="sm" disabled={busyId === r.user_id} onclick={() => void decline(r)}>{t('profiles.requests.decline')}</Button>
								<Button variant="primary" size="sm" busy={busyId === r.user_id} onclick={() => void accept(r)}>{t('profiles.requests.accept')}</Button>
							</div>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if followers.length > 0 || blocks.length > 0}
			<section class="rq-followers">
				{#if followers.length > 0}
					<h2>{t('profiles.requests.followers')}</h2>
					<div class="rq-rows">
						{#each followers as f (f.user_id)}
							<div class="rq-row">
								<Avatar name={name(f)} src={f.avatar_url} size={40} label={name(f)} />
								<div class="rq-who">
									<span class="rq-name"><b>{name(f)}</b></span>
									<span class="rq-handle">@{f.handle}</span>
								</div>
								{#if phone()}
									<IconButton icon="more" size="lg" label={t('profiles.requests.options', { name: name(f) })} onclick={() => (sheetFor = f)} />
								{:else}
									<Menu label={t('profiles.requests.options', { name: name(f) })} icon="more" items={rowItems(f)} width={280} />
								{/if}
							</div>
						{/each}
					</div>
				{/if}

				{#if blocks.length > 0}
					<h2 class="rq-blocked-head">{t('profiles.requests.blocked')}</h2>
					<div class="rq-rows">
						{#each blocks as b (b.user_id)}
							<div class="rq-row">
								<Avatar name={name(b)} src={b.avatar_url} size={40} label={name(b)} />
								<div class="rq-who">
									<span class="rq-name"><b>{name(b)}</b></span>
									<span class="rq-handle">@{b.handle}</span>
								</div>
								<Button variant="secondary" size="sm" busy={busyId === b.user_id} onclick={() => void unblock(b)}>{t('profiles.requests.unblock')}</Button>
							</div>
						{/each}
					</div>
				{/if}
			</section>
		{/if}
	</div>
{/if}

{#if sheetFor}
	<Sheet open={true} title={name(sheetFor)} hideTitle onclose={() => (sheetFor = null)} size="sm">
		<div class="rq-sheet-person">
			<Avatar name={name(sheetFor)} src={sheetFor.avatar_url} size={44} label={name(sheetFor)} />
			<div class="rq-who">
				<span class="rq-name"><b>{name(sheetFor)}</b></span>
				<span class="rq-handle">@{sheetFor.handle}</span>
			</div>
		</div>
		<div class="rq-sheet-items">
			{#each rowItems(sheetFor) as item (item.label)}
				<button type="button" class="rq-sheet-item" class:destructive={item.destructive} onclick={item.onselect}>
					<Icon name={item.icon} size={18} />
					<span class="rq-sheet-text">
						<b>{item.label}</b>
						<span class="rq-sub">{item.sub}</span>
					</span>
				</button>
			{/each}
		</div>
	</Sheet>
{/if}

{#if removeFor}
	<Sheet open={true} title={t('profiles.remove.title', { name: name(removeFor) })} description={t('profiles.remove.desc')} onclose={() => (removeFor = null)} size="sm">
		<div class="rq-sheet-actions">
			<Button variant="secondary" onclick={() => (removeFor = null)}>{t('profiles.follow.cancel')}</Button>
			<Button variant="destructive" busy={busyId === removeFor.user_id} onclick={() => void remove()}>{t('profiles.remove.action')}</Button>
		</div>
	</Sheet>
{/if}

{#if blockReportFor}
	<BlockReportMenu bind:this={blockReport} name={name(blockReportFor)} handle={blockReportFor.handle} userId={blockReportFor.user_id} onblocked={() => void load()} />
{/if}

<style>
	.rq-loading { display: grid; gap: 12px; max-width: 960px; }
	.rq-columns { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; max-width: 960px; align-items: start; }
	.rq-columns h2 { font: var(--t-title3); margin-bottom: 12px; }
	.rq-cards { display: grid; gap: 10px; }
	.rq-card { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); flex-wrap: wrap; }
	.rq-who { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
	.rq-name { font: var(--t-callout); }
	.rq-handle { color: var(--text-muted); font: var(--t-footnote); }
	.rq-sub { color: var(--text-muted); font: var(--t-footnote); }
	.rq-btns { display: flex; gap: 8px; flex: none; }
	.rq-rows { display: grid; gap: 4px; }
	.rq-row { display: flex; align-items: center; gap: 12px; padding: 8px 10px; border-radius: var(--r-btn); }
	.rq-row:hover { background: var(--surface-1); }
	.rq-blocked-head { margin-top: 24px; }
	.rq-sheet-person { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; }
	.rq-sheet-items { display: grid; gap: 4px; }
	.rq-sheet-item { display: flex; align-items: center; gap: 12px; min-height: 44px; padding: 10px; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-callout); text-align: start; cursor: pointer; }
	.rq-sheet-item:hover { background: var(--surface-2); }
	.rq-sheet-item.destructive { color: var(--fail-text, #e5484d); }
	.rq-sheet-text { display: flex; flex-direction: column; gap: 2px; }
	.rq-sheet-actions { display: flex; justify-content: flex-end; gap: 10px; padding-top: 8px; }
	@media (max-width: 767px) {
		.rq-columns { grid-template-columns: 1fr; gap: 24px; }
		.rq-card { flex-direction: column; align-items: stretch; }
		.rq-btns { justify-content: stretch; }
		.rq-btns :global(.ui-btn) { flex: 1; }
	}
</style>
