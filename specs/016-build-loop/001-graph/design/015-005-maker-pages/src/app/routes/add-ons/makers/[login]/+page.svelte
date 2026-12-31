<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { to } from '#lib/core/paths.ts';

	type MakerPlugin = { id: string; name: string; about: string; version: string; updated: string; icon: string | null };
	type MakerTheme = { id: string; name: string; about: string; version: string; updated: string };
	type MakerData = {
		login: string;
		avatar_url: string | null;
		plugins: MakerPlugin[];
		themes: MakerTheme[];
	};

	const login = $derived(page.params.login ?? '');
	let loading = $state(true);
	let error = $state(false);
	let notFound = $state(false);
	let data = $state<MakerData | null>(null);

	async function load() {
		loading = true;
		error = false;
		notFound = false;
		try {
			data = await api.get<MakerData>(`/makers/${encodeURIComponent(login)}`);
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) notFound = true;
			else error = true;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load();
	});
</script>

<svelte:head><title>@{login} · HolyArrs</title></svelte:head>

{#if loading}
	<div class="maker-page">
		<div class="sk-head"><Skeleton width="200px" height="36px" /></div>
		<div class="sk-maker-header">
			<Skeleton width="72px" height="72px" />
			<Skeleton width="140px" height="20px" />
		</div>
		<div class="sk-section"><Skeleton width="100%" height="120px" /></div>
		<div class="sk-section"><Skeleton width="100%" height="180px" /></div>
	</div>
{:else if error}
	<LoadError hasData={false} onretry={load} />
{:else if notFound}
	<EmptyState
		icon="plug"
		title={t('profiles.maker.notFound')}
		text={t('profiles.maker.notFoundDesc')}
		page
	/>
{:else if data}
	<div class="maker-page">
		<PageHeader title={`@${data.login}`} />

		<div class="maker-header">
			<Avatar name={data.login} src={data.avatar_url} size={72} label={data.login} />
			<div class="maker-counts">
				{#if data.plugins.length > 0}<span>{t('profiles.maker.pluginCount', { n: data.plugins.length })}</span>{/if}
				{#if data.themes.length > 0}<span>{t('profiles.maker.themeCount', { n: data.themes.length })}</span>{/if}
			</div>
		</div>

		{#if data.plugins.length > 0}
			<section class="maker-section">
				<h2>{t('profiles.maker.plugins')}</h2>
				<div class="addon-list">
					{#each data.plugins as p (p.id)}
						<div class="addon-row">
							<span class="addon-icon"><Icon name="plug" size={20} /></span>
							<div class="addon-text">
								<b>{p.name}</b>
								<span class="hint">{p.about}</span>
							</div>
							<span class="addon-meta">{t('profiles.maker.version', { v: p.version })}</span>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.themes.length > 0}
			<section class="maker-section">
				<h2>{t('profiles.maker.themes')}</h2>
				<div class="addon-list">
					{#each data.themes as th (th.id)}
						<div class="addon-row">
							<span class="addon-icon"><Icon name="appearance" size={20} /></span>
							<div class="addon-text">
								<b>{th.name}</b>
								<span class="hint">{th.about}</span>
							</div>
							<span class="addon-meta">{t('profiles.maker.version', { v: th.version })}</span>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.plugins.length === 0 && data.themes.length === 0}
			<EmptyState icon="plug" title={t('profiles.maker.noPlugins')} compact />
		{/if}
	</div>
{/if}

<style>
	.maker-page { max-width: 720px; margin: 0 auto; padding: var(--s-6) 20px 48px; }
	.sk-head { margin-bottom: 24px; }
	.sk-maker-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
	.sk-section { margin-bottom: 24px; border-radius: var(--r-panel); overflow: hidden; }
	.maker-header { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; }
	.maker-counts { display: flex; gap: 16px; font: var(--t-callout); color: var(--text-muted); }
	.maker-section { margin-bottom: 24px; }
	.maker-section h2 { font: var(--t-title3); margin-bottom: 12px; }
	.addon-list { display: flex; flex-direction: column; background: var(--surface-1); border-radius: var(--r-panel); box-shadow: 0 0 0 1px var(--line); overflow: hidden; }
	.addon-row { display: flex; align-items: center; gap: 14px; padding: 14px 18px; border-bottom: 1px solid var(--line); }
	.addon-row:last-child { border-bottom: none; }
	.addon-icon { width: 40px; height: 40px; flex: none; display: grid; place-items: center; border-radius: var(--r-btn); background: var(--accent-soft); color: var(--accent-text); }
	.addon-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
	.addon-text b { font: var(--t-callout); font-weight: 600; }
	.addon-text .hint { font: var(--t-footnote); color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.addon-meta { font: var(--t-footnote); color: var(--text-muted); flex: none; }
	@media (max-width: 767px) {
		.maker-page { padding: var(--s-4) 14px 96px; }
		.sk-maker-header { flex-direction: column; text-align: center; }
		.maker-header { flex-direction: column; text-align: center; }
	}
</style>
