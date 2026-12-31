<script lang="ts">
	// The catalog page for the five forms of Edit profile: one variant alone,
	// chosen by ?v=now or ?v=A to E, in one box, with its other states drawn
	// inline under it. Each stage carries its own transform so a pinned Save
	// bar stays inside its own box instead of floating over the page.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { ProfileEdit } from '#lib/profile/index.ts';
	import A from '#lib/variants/profile-edit/A.svelte';
	import B from '#lib/variants/profile-edit/B.svelte';
	import C from '#lib/variants/profile-edit/C.svelte';
	import D from '#lib/variants/profile-edit/D.svelte';
	import E from '#lib/variants/profile-edit/E.svelte';
	import type { DemoState, SaveReport } from '#lib/variants/profile-edit/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const Form = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : ProfileEdit);

	const off: SaveReport = { dirty: false, saving: false, disabled: false };
	let mainState = $state<SaveReport>(off);
	let cellStates = $state<SaveReport[]>([]);

	const mainFormId = $derived(`catalog-main-${v}`);
	const cellFormId = (i: number) => `catalog-${v}-${i}`;

	// The states that matter on this page, each drawn inline under the form.
	const states: { demo: DemoState; label: string }[] = [
		{ demo: 'long-name', label: t('profile.variant.longName') },
		{ demo: 'refused-name', label: t('profile.variant.refusedName') },
		{ demo: 'kid', label: t('profile.variant.kid') },
		{ demo: 'saving', label: t('profile.variant.saving') },
		{ demo: 'failed', label: t('profile.variant.failed') },
		{ demo: 'crop', label: t('profile.variant.crop') }
	];
</script>

<svelte:head><title>{t('profile.edit.title')} · HolyArrs</title></svelte:head>

<div class="catalog">
	<div class="box" data-part>
		<div class="stage">
			<div class="mini-head">
				<h1>{t('profile.edit.title')}</h1>
				<span class="head-save">
					<Button variant="primary" type="submit" form={mainFormId} disabled={!mainState.dirty || mainState.saving || mainState.disabled} busy={mainState.saving}>{t('profile.edit.save')}</Button>
				</span>
			</div>
			<Form onstate={(s) => (mainState = s)} formId={mainFormId} />
		</div>
	</div>

	<h2 class="states-title">{t('profile.variant.states')}</h2>
	{#each states as st, i (st.demo)}
		{@const cs = cellStates[i] ?? off}
		<section class="cell">
			<p class="label">{st.label}</p>
			<div class="box cell-box">
				<div class="stage">
					<div class="mini-head small">
						<p class="cell-title">{t('profile.edit.title')}</p>
						<span class="head-save">
							<Button variant="primary" size="sm" type="submit" form={cellFormId(i)} disabled={!cs.dirty || cs.saving || cs.disabled} busy={cs.saving}>{t('profile.edit.save')}</Button>
						</span>
					</div>
					<Form demo={st.demo} onstate={(s) => (cellStates[i] = s)} formId={cellFormId(i)} />
				</div>
			</div>
		</section>
	{/each}
</div>

<style>
	.catalog { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; margin-inline: auto; padding-bottom: var(--s-8); }
	.box { padding: var(--s-4); border-radius: var(--r-panel); background: var(--bg); box-shadow: 0 0 0 var(--border-w) var(--line); }
	/* One transform per stage: a fixed Save bar pins to its own box, not the page. */
	.stage { transform: translateZ(0); }
	.mini-head { display: flex; align-items: center; gap: var(--s-3); margin-bottom: var(--s-4); }
	.mini-head h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); flex: 1; margin: 0; }
	.mini-head.small { margin-bottom: var(--s-3); }
	.cell-title { font: var(--t-headline); font-weight: 600; flex: 1; margin: 0; color: var(--text-muted); }
	/* The header Save stands on desktop only, like the real page; a phone keeps the pinned bar. */
	.head-save { display: none; }
	.states-title { font: var(--t-title3); letter-spacing: var(--t-title3-track); margin: var(--s-4) 0 0; }
	.cell { display: flex; flex-direction: column; gap: var(--s-2); }
	.label { font: var(--t-footnote); color: var(--text-muted); margin: 0; }
	@media (min-width: 768px) {
		.head-save { display: inline-flex; }
	}
</style>
