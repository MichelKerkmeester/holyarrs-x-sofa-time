<script lang="ts">
	// Who can see this page: a pill that opens a menu with the two choices.
	// A Kid account always sees "only you" and gets no menu. Unknown means the
	// settings could not be read, so no pill is drawn rather than a wrong one.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { visibility, setActivityVisible } from './visibility.svelte.ts';

	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const update = () => (phone = mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	});

	const shared = $derived(visibility.state === 'shared');
	const label = $derived(
		phone
			? shared
				? t('mediaservers.month.chipShared')
				: t('mediaservers.month.chipPrivate')
			: `${t('mediaservers.month.visibleTo')} ${shared ? t('mediaservers.month.peopleHere') : t('mediaservers.month.onlyYou')}`
	);

	const items = $derived<MenuItem[]>([
		{ kind: 'heading', label: t('mediaservers.month.ownersSee') },
		{
			label: t('mediaservers.month.chipPrivate'),
			icon: 'lock',
			checked: !shared,
			onselect: () => void choose(false)
		},
		{
			label: t('mediaservers.month.chipShared'),
			icon: 'people',
			checked: shared,
			onselect: () => void choose(true)
		}
	]);

	async function choose(on: boolean) {
		const ok = await setActivityVisible(on);
		if (!ok) toasts.push(t('mediaservers.month.saveFailed'), 'fail');
	}
</script>

{#if visibility.state !== 'unknown'}
	{#if session.kid}
		<span class="pill">
			<Icon name="lock" size={phone ? 14 : 16} />
			<span>{phone ? t('mediaservers.month.chipPrivate') : `${t('mediaservers.month.visibleTo')} ${t('mediaservers.month.onlyYou')}`}</span>
		</span>
	{:else}
		<Menu {label} {items} variant="button" align="end" width={280}>
			{#snippet trigger()}
				<span class="content" class:saving={visibility.saving}>
					<Icon name={shared ? 'people' : 'lock'} size={phone ? 14 : 16} />
					{#if phone}
						<span>{shared ? t('mediaservers.month.chipShared') : t('mediaservers.month.chipPrivate')}</span>
					{:else}
						<span class="muted">{t('mediaservers.month.visibleTo')}</span>
						<span class="strong">{shared ? t('mediaservers.month.peopleHere') : t('mediaservers.month.onlyYou')}</span>
					{/if}
					<Icon name="chevronDown" size={14} />
				</span>
			{/snippet}
		</Menu>
	{/if}
{/if}

<style>
	/* The menu trigger already draws the pill surface, so the content only lines up. */
	.content {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		white-space: nowrap;
	}
	.content.saving {
		opacity: 0.6;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-subhead);
		white-space: nowrap;
	}
	.muted {
		color: var(--text-muted);
	}
	.strong {
		font-weight: 600;
	}
</style>
