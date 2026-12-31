<script lang="ts">
	// C: Groups by doing. Sections are named by what the person is doing, not by
	// app structure. One flat card per group, mixed control types share it without
	// boxes inside boxes. From Fable Settings (groups named by doing) and
	// SoundCloud (controls of different kinds sharing one compact group).
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { ProfileMenuProps, MenuLink, MenuSection } from './types.ts';

	let { shortcuts, shortcutsLabel, title, sections, extra, extraLabel, reasons, alertsLabel, youLabel, youLinks, pluginPagesLabel, pluginPages, appearanceLabel, themeOptions, themeValue, switchLabel, signOutLabel, onAlerts, onTheme, onSwitch, onSignOut, onReason }: ProfileMenuProps = $props();

	let theme = $state(themeValue);
	$effect(() => {
		theme = themeValue;
	});

	// Regroup the app's sections by what the person is doing.
	interface IntentGroup {
		id: string;
		label: string;
		items: MenuLink[];
	}

	const groups = $derived.by((): IntentGroup[] => {
		const find: MenuLink[] = [];
		const library: MenuLink[] = [];
		const stuff: MenuLink[] = [];
		const run: MenuLink[] = [];
		const plugin: MenuLink[] = [];

		for (const s of sections) {
			if (s.id === 'top') find.push(...s.items);
			else if (s.id === 'library') library.push(...s.items);
			else if (s.id === 'yours') stuff.push(...s.items);
			else if (s.id === 'activity' || s.id === 'system') run.push(...s.items);
			else plugin.push(...s.items);
		}
		// Search joins Find something, the Library link joins Library.
		const search = extra.find((e) => e.href.includes('/search'));
		const libraryLink = extra.find((e) => e.href.includes('/library') && !e.href.includes('?'));
		if (search) find.push(search);
		if (libraryLink) library.push(libraryLink);

		const out: IntentGroup[] = [];
		if (find.length) out.push({ id: 'find', label: t('profileMenu.findTitle'), items: find });
		if (library.length) out.push({ id: 'library', label: t('profileMenu.libraryTitle'), items: library });
		if (stuff.length) out.push({ id: 'stuff', label: t('profileMenu.stuffTitle'), items: stuff });
		if (run.length) out.push({ id: 'run', label: t('profileMenu.runTitle'), items: run });
		if (plugin.length) out.push({ id: 'plugin', label: pluginPagesLabel, items: plugin });
		return out;
	});
</script>

<div class="pm-c">
	<!-- The four places that left the tab bar. -->
	<nav class="shortcuts" aria-label={shortcutsLabel}>
		{#each shortcuts as s (s.href)}
			<a href={s.href} class="shortcut">
				<span class="sc-ic"><Icon name={s.icon} size={22} />{#if s.count}<b class="sc-count">{s.count}</b>{/if}</span>
				<span class="sc-label">{s.label}</span>
			</a>
		{/each}
	</nav>

	<div class="map">
		<h2 class="map-title">{title}</h2>

		{#if reasons.length}
			<div class="reasons-card">
				{#each reasons as r (r.key)}
					{#if r.href}
						<a href={r.href} class="reason-row" onclick={(e) => { e.preventDefault(); onReason(r.href); }}>
							<span class="reason-dot {r.tone}" aria-hidden="true"></span>
							<span class="reason-words"><span class="reason-title">{r.title}</span>{#if r.body}<span class="reason-body">{r.body}</span>{/if}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					{:else}
						<button type="button" class="reason-row" onclick={() => onReason()}>
							<span class="reason-dot {r.tone}" aria-hidden="true"></span>
							<span class="reason-words"><span class="reason-title">{r.title}</span></span>
							<Icon name="chevronRight" size={14} />
						</button>
					{/if}
				{/each}
			</div>
		{/if}

		{#each groups as g (g.id)}
			<section class="intent-card">
				<h3 class="intent-label">{g.label}</h3>
				<ul class="intent-rows">
					{#each g.items as item (item.href)}
						<li>
							<a href={item.href} class="intent-row">
								{#if item.icon}<Icon name={item.icon} size={18} />{/if}
								<span class="ir-label">{item.label}</span>
								{#if item.badgeLabel}<span class="ir-note">{item.badgeLabel}</span>{/if}
								<Icon name="chevronRight" size={14} />
							</a>
						</li>
					{/each}
					{#if g.id === 'stuff'}
						<li>
							<button type="button" class="intent-row" onclick={onAlerts}>
								<Icon name="bell" size={18} />
								<span class="ir-label">{alertsLabel}</span>
								<Icon name="chevronRight" size={14} />
							</button>
						</li>
					{/if}
				</ul>
			</section>
		{/each}

		<!-- The account zone: one card, mixed controls sharing it. -->
		<section class="intent-card">
			<h3 class="intent-label">{youLabel}</h3>
			<ul class="intent-rows">
				{#each youLinks as item (item.href)}
					<li>
						<a href={item.href} class="intent-row">
							{#if item.icon}<Icon name={item.icon} size={18} />{/if}
							<span class="ir-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
				{#each pluginPages as item (item.href)}
					<li>
						<a href={item.href} class="intent-row">
							<span class="ir-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
			</ul>
			<div class="appearance-inline">
				<span class="appearance-label">{appearanceLabel}</span>
				<SegmentedControl label={appearanceLabel} options={themeOptions} bind:value={theme} onchange={(v) => onTheme(v)} size="sm" />
			</div>
			<div class="exit-inline">
				<button type="button" class="exit-btn" onclick={onSwitch}>{switchLabel}</button>
				<button type="button" class="exit-btn danger" onclick={onSignOut}>{signOutLabel}</button>
			</div>
		</section>
	</div>
</div>

<style>
	.pm-c { display: flex; flex-direction: column; gap: var(--s-4); }

	/* Shortcuts: four compact tiles in a row. */
	.shortcuts { display: flex; gap: var(--s-2); }
	.shortcut { flex: 1; min-width: 0; min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); padding: var(--s-2) var(--s-1); border-radius: var(--r-btn); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; font: var(--t-footnote); font-weight: 600; }
	.shortcut:hover { background: var(--surface-2); }
	.sc-ic { position: relative; display: grid; place-items: center; }
	.sc-count { position: absolute; top: -4px; inset-inline-start: 14px; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	.sc-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.map { display: flex; flex-direction: column; gap: var(--s-3); }
	.map-title { font: var(--t-title3); }

	/* One flat card per intent group. */
	.intent-card { border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); padding: var(--s-3) var(--s-4); display: flex; flex-direction: column; gap: var(--s-1); }
	.intent-label { color: var(--text-muted); font: var(--t-caption); text-transform: uppercase; letter-spacing: 0.04em; padding-bottom: var(--s-1); }
	.intent-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.intent-rows li + li { border-top: 1px solid var(--line); }
	.intent-row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-3); padding: var(--s-2) 0; color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; font: var(--t-callout); }
	.intent-row:hover .ir-label { color: var(--accent-text); }
	.intent-row :global(.icon) { flex: none; color: var(--text-muted); }
	.ir-label { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
	.ir-note { color: var(--text-muted); font: var(--t-footnote); flex: none; }

	/* Reasons card. */
	.reasons-card { border-radius: var(--r-panel); background: var(--surface-2); padding: var(--s-2) var(--s-3); display: flex; flex-direction: column; }
	.reason-row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-3); padding: var(--s-2) 0; color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; }
	.reason-row:hover .reason-title { color: var(--accent-text); }
	.reason-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
	.reason-dot.fail { background: var(--fail); }
	.reason-dot.warn { background: var(--wait); }
	.reason-dot.info { background: var(--info); }
	.reason-words { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--s-1) / 4); }
	.reason-title { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.reason-body { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
	.reason-row :global(.icon) { flex: none; color: var(--text-muted); }

	/* Appearance and exits share the You card. */
	.appearance-inline { display: flex; flex-direction: column; gap: var(--s-2); padding-top: var(--s-2); border-top: 1px solid var(--line); }
	.appearance-label { font: var(--t-callout); font-weight: 600; }
	.appearance-inline :global(.ui-seg) { width: 100%; }
	.exit-inline { display: flex; gap: var(--s-2); padding-top: var(--s-2); }
	.exit-btn { flex: 1; min-height: var(--tap); border: 1px solid var(--line-strong); border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-callout); font-weight: 600; cursor: pointer; }
	.exit-btn:hover { background: var(--surface-2); }
	.exit-btn.danger { color: var(--fail-text); border-color: color-mix(in srgb, var(--fail) 30%, transparent); }
	.exit-btn.danger:hover { background: color-mix(in srgb, var(--fail) 8%, transparent); }
</style>
