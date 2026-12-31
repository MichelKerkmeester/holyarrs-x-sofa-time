<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Badge from '#lib/ui/Badge.svelte';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { onMount } from 'svelte';

	type TitlePerson = {
		handle: string;
		display_name: string;
		avatar_url: string;
		watched: boolean;
		finished: boolean;
		ahead: boolean;
		score?: number;
		watched_day?: string;
	};

	let { kind, tmdb }: { kind: string; tmdb: string } = $props();

	let people = $state<TitlePerson[]>([]);

	onMount(async () => {
		try {
			const r = await api.get<{ people: TitlePerson[] }>(`/title-people/${kind}/${tmdb}`);
			people = r.people;
		} catch {
			people = [];
		}
	});

	function name(p: TitlePerson) {
		return p.display_name || p.handle;
	}

	function dayWords(day: string) {
		const [, m, d] = day.split('-');
		const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
		return `${Number(d)} ${months[Number(m) - 1]}`;
	}

	function status(p: TitlePerson) {
		if (p.finished) return t('profiles.titlePeople.finished');
		if (p.ahead) return t('profiles.titlePeople.ahead');
		if (p.watched_day) return t('profiles.titlePeople.watchedDay', { day: dayWords(p.watched_day) });
		return '';
	}
</script>

{#if people.length > 0}
	<section class="pot" data-testid="title-people">
		<h2>{t('profiles.titlePeople.title')}</h2>
		<div class="pot-rows">
			{#each people as p (p.handle)}
				<a class="pot-row" href={to(`/profiles/${p.handle}`)}>
					<Avatar name={name(p)} src={p.avatar_url || null} size={36} label={name(p)} />
					<span class="pot-who">
						<b>{name(p)}</b>
						{#if status(p)}<span class="pot-status">{status(p)}</span>{/if}
					</span>
					{#if p.score !== undefined}<Badge label={`${p.score}/10`} />{/if}
				</a>
			{/each}
		</div>
	</section>
{/if}

<style>
	.pot { padding: 0 0 8px; }
	.pot h2 { font: var(--t-title3); margin-bottom: 10px; }
	.pot-rows { display: flex; flex-wrap: wrap; gap: 8px; }
	.pot-row { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 6px 14px 6px 6px; border-radius: var(--r-pill); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); color: var(--text); text-decoration: none; }
	.pot-who { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
	.pot-who b { font: var(--t-callout); font-weight: 600; }
	.pot-status { color: var(--text-muted); font: var(--t-footnote); }
</style>
