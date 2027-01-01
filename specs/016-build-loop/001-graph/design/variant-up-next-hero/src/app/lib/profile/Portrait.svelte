<script lang="ts">
	import { session } from '#lib/core/session.svelte.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { copyText } from '#lib/ui/clipboard.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import type { ProfileSource } from '../../routes/profile/source.ts';

	let { cover, data, settings, openAccount, openServer, attention, canManage }: {
		cover: string | null;
		data: ReturnType<ProfileSource>;
		settings?: string;
		openAccount: () => void;
		openServer: () => void;
		attention: boolean;
		canManage: boolean;
	} = $props();
	let y = $state(0);
	let height = $state(0);
	let broken = $state('');
	const art = $derived(cover && broken !== cover);
	const compact = $derived(y > Math.max(40, height - 72));
	const over = $derived(art && !compact ? 'art' : undefined);

	async function share() {
		const url = location.origin + to('/profile/' + session.s.id);
		if (navigator.share) {
			try {
				await navigator.share({ url });
				return;
			} catch (error) {
				if ((error as Error).name === 'AbortError') return;
			}
		}
		if (await copyText(url)) toasts.push(t('profile.other.linkCopied'), 'ok');
		else toasts.push(url);
	}
</script>

<svelte:window bind:scrollY={y} />
<div class="tools" class:compact>
	<div class="ui-glass" data-on={over}>
		<IconButton icon="bell" label={data.unseenAlerts ? t('frame.layout.alertsNew', { n: data.unseenAlerts }) : t('frame.layout.alerts')}
			badge={data.unseenAlerts} tooltip={false} onclick={data.showAlerts} />
	</div>
	{#if compact}
		<button class="mini" dir="auto" aria-label={t('frame.layout.account')} onclick={openAccount}>{data.shownName}</button>
	{:else}
		<span class="space"></span>
	{/if}
	{#if (!session.kid && session.s.id != null) || settings || (compact && canManage)}
		<div class="ui-glass" data-on={over}>
			{#if compact && canManage}
				<span class="shortcut">
					<IconButton icon="shield" label={t('profile.phone.server')} tooltip={false} onclick={openServer} />
					{#if attention}<i></i>{/if}
				</span>
			{/if}
			{#if !session.kid && session.s.id != null}
				<IconButton icon="upload" label={t('profile.other.share')} tooltip={false} onclick={share} />
			{/if}
			{#if settings}
				<IconButton icon="settings" label={t('profile.button.settings')} tooltip={false} href={settings} />
			{/if}
		</div>
	{/if}
</div>

<header class:art bind:offsetHeight={height}>
	{#if cover && art}
		<div class="cover"><img src={cover} alt="" fetchpriority="high" onerror={() => broken = cover ?? ''} /></div>
	{/if}
	<div class="identity">
		<button class="portrait" onclick={openAccount} aria-label={t('frame.layout.account')}>
			<Avatar name={data.shownName} src={session.s.avatar} size={88} />
		</button>
		<div class="name">
			<h1 dir="auto">{data.shownName}</h1>
			<p>{data.roleWord}</p>
		</div>
		<div class="edit">
			<Button href={to('/profile/edit')} icon="pencil">{t('profile.edit.button')}</Button>
		</div>
	</div>
</header>

<style>
	.tools { position: sticky; top: 0; z-index: 5; margin-inline: calc(-1 * var(--gutter)); padding: calc(.625rem + env(safe-area-inset-top)) var(--gutter) .625rem; display: flex; align-items: center; gap: .625rem; overflow: clip; }
	.compact { background: color-mix(in srgb, var(--bg) 96%, transparent); backdrop-filter: blur(1.25rem); box-shadow: 0 1px var(--line); }
	.ui-glass { border-radius: var(--r-pill); display: flex; align-items: center; }
	.ui-glass[data-on="art"] { color: var(--on-art); --glass-fill: color-mix(in srgb, var(--on-art-ink) 70%, transparent); }
	.tools :global(.ui-ibtn) { color: inherit; width: 2.75rem; height: 2.75rem; }
	.tools :global(.ui-ibtn .count) { background: var(--text); color: var(--bg); box-shadow: none; inset-block-start: -.2rem; right: auto; inset-inline-end: -.2rem; }
	.space, .mini { min-width: 0; flex: 1; }
	.mini { font: var(--t-headline); text-align: start; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; min-height: 2.75rem; color: inherit; }
	.ui-glass[data-on="art"] :global(.ui-ibtn .count) { color: var(--on-art-ink); background: var(--on-art); }
	.shortcut { position: relative; display: flex; }
	i { position: absolute; inset-block-start: 0; inset-inline-end: .125rem; width: .625rem; height: .625rem; background: var(--wait-text); box-shadow: 0 0 0 2px var(--bg); border-radius: 50%; }
	header { position: relative; isolation: isolate; padding-block-start: .625rem; }
	header.art { margin-block-start: calc(-4rem - env(safe-area-inset-top)); padding-block-start: 0; }
	.cover { margin-inline: calc(-1 * var(--gutter)); position: relative; z-index: -1; }
	img { width: 100%; height: 100%; object-fit: cover; object-position: center 36%; }
	.cover::after { content: ''; position: absolute; inset: 0; background: linear-gradient(color-mix(in srgb, var(--shade) 28%, transparent), transparent 45%); }
	.identity { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: .75rem; }
	.portrait { border-radius: 50%; box-shadow: 0 0 0 3px var(--bg); }
	.portrait :global(.ui-avatar) { width: 4.5rem; height: 4.5rem; }
	h1 { font: var(--t-title1); letter-spacing: var(--t-large-title-track); }
	p { margin-block-start: .1875rem; color: var(--text-muted); font: var(--t-callout); }
	.edit { display: flex; flex-wrap: wrap; gap: .625rem; }
	.edit :global(.ui-btn) { min-height: 2.75rem; white-space: normal; border-radius: var(--r-pill); }
	.cover { height: clamp(11rem, 47vw, 17rem); }
	.edit { max-width: 39vw; }
	header.art .identity { margin-block-start: -.375rem; }
	header.art h1 { font-size: 1.625rem; }
</style>
