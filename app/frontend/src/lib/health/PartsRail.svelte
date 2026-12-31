<script lang="ts">
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	// Linked apps: one tile per kind with a plain word for how it is doing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { partKinds, type StatusGroup, type StatusRow } from './rows.ts';
	import { to } from '../core/paths.ts';

	const icon: Record<string, IconName> = { sources: 'source', downloaders: 'downloader', media: 'watch', subtitles: 'subtitle', lists: 'list', alerts: 'bell', metadata: 'database' };

	let { kinds, canAct }: { kinds: StatusGroup[]; canAct: boolean } = $props();

	const meta = (g: StatusGroup) => partKinds.find((k) => k.id === g.id)!;
	// Rows turned off on purpose are not missing.
	const isOff = (r: StatusRow) => r.word === t('health.run.off');
	// A failing or waiting part is worth a look; nothing added or all off is just not set up.
	function state(g: StatusGroup): { word: string; look: boolean; off: boolean } {
		if (g.rows.some((r) => r.tone === 'fail' || r.tone === 'wait')) return { word: t('health.sx.tileLook'), look: true, off: false };
		if (!g.rows.length || g.rows.every(isOff)) return { word: t('health.sx.tileNone'), look: false, off: true };
		return { word: t('health.sx.tileWorking'), look: false, off: false };
	}
</script>

<section class="sx-sec" aria-labelledby="p-rail" data-testid="status-parts">
	<div class="sx-h"><h2 id="p-rail">{t('health.parts.title')}</h2></div>
	<div class="sx-tiles">
		{#each kinds as g (g.id)}
			{@const s = state(g)}
			<svelte:element this={canAct ? 'a' : 'div'} class="sx-card sx-tile" class:off={s.off} href={canAct ? to(meta(g).add) : undefined} data-kind={g.id} data-state={s.look ? 'look' : s.off ? 'none' : 'ok'}>
				<span class="sx-ri" class:w={s.look} aria-hidden="true"><Icon name={icon[g.id]} size={18} /></span>
				<span class="sx-tx"><b>{g.label}</b><small class:am={s.look}>{s.word}</small></span>
			</svelte:element>
		{/each}
	</div>
</section>
