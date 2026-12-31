<script lang="ts">
	// E: Destination grid. The main places become a 2-column grid of compact
	// tiles, each with an icon, a label and an optional count. The remaining
	// entries stand as a plain list below. From IMDb Profile (big destinations
	// as compact targets) and Letterboxd (many destinations compressed).
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { ProfileMenuProps, MenuLink } from './types.ts';

	let { shortcuts, shortcutsLabel, title, sections, extra, extraLabel, reasons, alertsLabel, youLabel, youLinks, pluginPagesLabel, pluginPages, appearanceLabel, themeOptions, themeValue, switchLabel, signOutLabel, onAlerts, onTheme, onSwitch, onSignOut, onReason }: ProfileMenuProps = $props();

	let theme = $state(themeValue);
	$effect(() => {
		theme = themeValue;
	});

	// The main destinations: top, library and yours sections become grid tiles.
	const tiles = $derived.by((): MenuLink[] => {
		const out: MenuLink[] = [];
		for (const s of sections) {
			if (s.id === 'top' || s.id === 'library' || s.id === 'yours') out.push(...s.items);
		}
		return out;
	});

	// Everything else stands as a plain list below the grid.
	const rest = $derived.by((): { label: string | null; items: MenuLink[] }[] => {
		const out: { label: string | null; items: MenuLink[] }[] = [];
		for (const s of sections) {
			if (s.id !== 'top' && s.id !== 'library' && s.id !== 'yours' && s.items.length > 0) {
				out.push({ label: s.label, items: s.items });
			}
		}
		return out;
	});
</script>

<div class="pm-e">
	<!-- The four places that left the tab bar, as the first row of tiles. -->
	<nav class="shortcut-row" aria-label={shortcutsLabel}>
		{#each shortcuts as s (s.href)}
			<a href={s.href} class="shortcut-tile">
				<span class="st-ic"><Icon name={s.icon} size={22} />{#if s.count}<b class="st-count">{s.count}</b>{/if}</span>
				<span class="st-label">{s.label}</span>
			</a>
		{/each}
	</nav>

	<div class="map">
		<h2 class="map-title">{title}</h2>

		{#if reasons.length}
			<ul class="reasons">
				{#each reasons as r (r.key)}
					<li>
						{#if r.href}
							<a href={r.href} class="reason-row" onclick={(e) => { e.preventDefault(); onReason(r.href); }}>
								<span class="reason-dot {r.tone}" aria-hidden="true"></span>
								<span class="reason-title">{r.title}</span>
								<Icon name="chevronRight" size={14} />
							</a>
						{:else}
							<button type="button" class="reason-row" onclick={() => onReason()}>
								<span class="reason-dot {r.tone}" aria-hidden="true"></span>
								<span class="reason-title">{r.title}</span>
								<Icon name="chevronRight" size={14} />
							</button>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		<!-- The main destinations as a 2-column grid of tiles. -->
		<div class="tile-grid">
			{#each tiles as item (item.href)}
				<a href={item.href} class="tile">
					{#if item.icon}<Icon name={item.icon} size={20} />{/if}
					<span class="tile-label">{item.label}</span>
					{#if item.badgeLabel}<span class="tile-badge">{item.badgeLabel}</span>{/if}
				</a>
			{/each}
			{#each extra as item (item.href)}
				<a href={item.href} class="tile">
					{#if item.icon}<Icon name={item.icon} size={20} />{/if}
					<span class="tile-label">{item.label}</span>
				</a>
			{/each}
			<button type="button" class="tile" onclick={onAlerts}>
				<Icon name="bell" size={20} />
				<span class="tile-label">{alertsLabel}</span>
			</button>
		</div>

		<!-- Everything else as a plain list. -->
		{#each rest as group (group.label ?? 'rest')}
			<section class="rest-group">
				{#if group.label}<h3 class="rest-label">{group.label}</h3>{/if}
				<ul class="rest-rows">
					{#each group.items as item (item.href)}
						<li>
							<a href={item.href} class="rest-row">
								<span class="rr-label">{item.label}</span>
								{#if item.badgeLabel}<span class="rr-note">{item.badgeLabel}</span>{/if}
								<Icon name="chevronRight" size={14} />
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}

		<section class="rest-group">
			<h3 class="rest-label">{youLabel}</h3>
			<ul class="rest-rows">
				{#each youLinks as item (item.href)}
					<li>
						<a href={item.href} class="rest-row">
							<span class="rr-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
				{#each pluginPages as item (item.href)}
					<li>
						<a href={item.href} class="rest-row">
							<span class="rr-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
			</ul>
			<div class="appearance-inline">
				<span class="appearance-label">{appearanceLabel}</span>
				<SegmentedControl label={appearanceLabel} options={themeOptions} bind:value={theme} onchange={(v) => onTheme(v)} size="sm" />
			</div>
			<div class="exit-row">
				<button type="button" class="exit-btn" onclick={onSwitch}>{switchLabel}</button>
				<button type="button" class="exit-btn danger" onclick={onSignOut}>{signOutLabel}</button>
			</div>
		</section>
	</div>
</div>

<style>
	.pm-e { display: flex; flex-direction: column; gap: var(--s-4); }

	/* Shortcuts as the first row of tiles. */
	.shortcut-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--s-2); }
	.shortcut-tile { min-height: 72px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); padding: var(--s-2); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; }
	.shortcut-tile:hover { background: var(--surface-2); }
	.st-ic { position: relative; display: grid; place-items: center; }
	.st-count { position: absolute; top: -4px; inset-inline-start: 14px; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	.st-label { font: var(--t-footnote); font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.map { display: flex; flex-direction: column; gap: var(--s-4); }
	.map-title { font: var(--t-title3); }

	/* The main destinations as a 2-column grid. */
	.tile-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--s-2); }
	.tile { min-height: 56px; display: flex; align-items: center; gap: var(--s-2); padding: var(--s-3); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; text-align: start; border: none; cursor: pointer; font: var(--t-callout); }
	.tile:hover { background: var(--surface-2); }
	.tile :global(.icon) { flex: none; color: var(--text-muted); }
	.tile-label { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
	.tile-badge { flex: none; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	/* Everything else as a plain list. */
	.rest-group { display: flex; flex-direction: column; gap: var(--s-1); }
	.rest-label { color: var(--text-muted); font: var(--t-caption); text-transform: uppercase; letter-spacing: 0.04em; padding-inline: var(--s-1); }
	.rest-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	.rest-rows li + li { border-top: 1px solid var(--line); }
	.rest-row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-2); padding: var(--s-2) var(--s-3); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; font: var(--t-callout); }
	.rest-row:hover { background: var(--surface-2); }
	.rr-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	.rr-note { color: var(--text-muted); font: var(--t-footnote); flex: none; }
	.rest-row :global(.icon) { flex: none; color: var(--text-faint); }

	.reasons { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.reason-row { width: 100%; min-height: 40px; display: flex; align-items: center; gap: var(--s-2); padding: var(--s-1) var(--s-2); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; border-radius: var(--r-sm); }
	.reason-row:hover { background: var(--surface-2); }
	.reason-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
	.reason-dot.fail { background: var(--fail); }
	.reason-dot.warn { background: var(--wait); }
	.reason-dot.info { background: var(--info); }
	.reason-title { flex: 1; min-width: 0; font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.reason-row :global(.icon) { flex: none; color: var(--text-muted); }

	.appearance-inline { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-3); border-top: 1px solid var(--line); }
	.appearance-label { font: var(--t-callout); font-weight: 600; }
	.appearance-inline :global(.ui-seg) { width: 100%; }

	.exit-row { display: flex; gap: var(--s-2); padding: var(--s-3); border-top: 1px solid var(--line); }
	.exit-btn { flex: 1; min-height: var(--tap); border: 1px solid var(--line-strong); border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-callout); font-weight: 600; cursor: pointer; }
	.exit-btn:hover { background: var(--surface-2); }
	.exit-btn.danger { color: var(--fail-text); border-color: color-mix(in srgb, var(--fail) 30%, transparent); }
	.exit-btn.danger:hover { background: color-mix(in srgb, var(--fail) 8%, transparent); }
</style>
