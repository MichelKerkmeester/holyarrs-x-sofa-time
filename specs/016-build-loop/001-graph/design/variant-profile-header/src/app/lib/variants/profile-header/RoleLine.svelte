<script lang="ts">
	// The role line: a shield icon and the role word.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import type { ProfileHeaderProps } from './types.ts';

	let { role }: Pick<ProfileHeaderProps, 'role'> = $props();

	const roleWord = $derived(
		({ owner: t('profile.role.owner'), admin: t('profile.role.admin'), member: t('profile.role.member') })[role] ?? t('profile.role.member')
	);
</script>

<p class="role"><Icon name="shield" size={16} /><span>{roleWord}</span></p>

<style>
	.role { display: inline-flex; align-items: center; gap: var(--s-1); margin: 0; color: var(--text-muted); font: var(--t-callout); }
</style>
