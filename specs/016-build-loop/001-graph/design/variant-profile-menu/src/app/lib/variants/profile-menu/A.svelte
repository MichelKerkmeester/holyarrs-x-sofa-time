<script lang="ts">
	// A: Quiet list. Flat plain rows with hairline separators, no card boxes.
	// Small muted section labels. Sign out as a quiet pill at the foot.
	// From Spotify Audio quality (long plain list stays quiet) and Plex Settings
	// (plain rows with chevrons, no card boxes).
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { ProfileMenuProps } from './types.ts';

	let { shortcuts, shortcutsLabel, title, sections, extra, extraLabel, reasons, alertsLabel, youLabel, youLinks, pluginPagesLabel, pluginPages, appearanceLabel, themeOptions, themeValue, switchLabel, signOutLabel, onAlerts, onTheme, onSwitch, onSignOut, onReason }: ProfileMenuProps = $props();

	let theme = $state(themeValue);
	$effect(() => {
		theme = themeValue;
	});
</script>

<div class="pm-a">
	<!-- The four places that left the tab bar. -->
	<nav class="shortcuts" aria-label={shortcutsLabel}>
		{#each shortcuts as s (s.href)}
			<a href={s.href} class="shortcut">
				<span class="sc-ic"><Icon name={s.icon} size={22} />{#if s.count}<b class="sc-count">{s.count}</b>{/if}</span>
				<span class="sc-label">{s.label}</span>
			</a>
		{/each}
	</nav>

	<!-- The map of everything else. -->
	<div class="map">
		<h2 class="map-title">{title}</h2>

		{#if reasons.length}
			<ul class="reasons">
				{#each reasons as r (r.key)}
					<li>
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
					</li>
				{/each}
			</ul>
		{/if}

		{#each sections as s (s.id)}
			<section class="group">
				{#if s.label}<h3 class="group-label">{s.label}</h3>{/if}
				<ul class="rows">
					{#each s.items as item (item.href)}
						<li>
							<a href={item.href} class="row">
								<span class="row-label">{item.label}</span>
								{#if item.badgeLabel}<span class="row-note">{item.badgeLabel}</span>{/if}
								<Icon name="chevronRight" size={16} />
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}

		<section class="group">
			<ul class="rows">
				{#each extra as item (item.href)}
					<li>
						<a href={item.href} class="row">
							<span class="row-label">{item.label}</span>
							<Icon name="chevronRight" size={16} />
						</a>
					</li>
				{/each}
				<li>
					<button type="button" class="row" onclick={onAlerts}>
						<span class="row-label">{alertsLabel}</span>
						<Icon name="chevronRight" size={16} />
					</button>
				</li>
			</ul>
		</section>

		<section class="group">
			<h3 class="group-label">{youLabel}</h3>
			<ul class="rows">
				{#each youLinks as item (item.href)}
					<li>
						<a href={item.href} class="row">
							<span class="row-label">{item.label}</span>
							<Icon name="chevronRight" size={16} />
						</a>
					</li>
				{/each}
			</ul>
			{#if pluginPages.length}
				<h3 class="group-label">{pluginPagesLabel}</h3>
				<ul class="rows">
					{#each pluginPages as item (item.href)}
						<li>
							<a href={item.href} class="row">
								<span class="row-label">{item.label}</span>
								<Icon name="chevronRight" size={16} />
							</a>
						</li>
					{/each}
				</ul>
			{/if}
			<div class="appearance-row">
				<span class="appearance-label">{appearanceLabel}</span>
				<SegmentedControl label={appearanceLabel} options={themeOptions} bind:value={theme} onchange={(v) => onTheme(v)} />
			</div>
		</section>

		<div class="exit-zone">
			<button type="button" class="exit-switch" onclick={onSwitch}>{switchLabel}</button>
			<button type="button" class="exit-signout" onclick={onSignOut}>{signOutLabel}</button>
		</div>
	</div>
</div>

<style>
	.pm-a { display: flex; flex-direction: column; gap: var(--s-6); }

	/* Shortcuts: four quiet tiles in a row. */
	.shortcuts { display: flex; gap: var(--s-2); }
	.shortcut { flex: 1; min-width: 0; min-height: var(--tap); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); padding: var(--s-2) var(--s-1); border-radius: var(--r-btn); color: var(--text); text-decoration: none; font: var(--t-footnote); font-weight: 600; }
	.shortcut:hover { background: var(--surface-2); }
	.sc-ic { position: relative; display: grid; place-items: center; }
	.sc-count { position: absolute; top: -4px; inset-inline-start: 14px; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	.sc-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	/* The map: flat rows on the page background, hairline separators only. */
	.map { display: flex; flex-direction: column; }
	.map-title { font: var(--t-title3); padding-bottom: var(--s-3); }

	.group { display: flex; flex-direction: column; }
	.group-label { padding: var(--s-4) var(--s-1) var(--s-1); color: var(--text-muted); font: var(--t-caption); text-transform: uppercase; letter-spacing: 0.04em; }
	.rows { list-style: none; margin: 0; padding: 0; }
	.rows li + li { border-top: 1px solid var(--line); }
	.row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-3); padding: var(--s-2) var(--s-1); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; font: var(--t-callout); }
	.row:hover { background: var(--surface-2); }
	.row-label { flex: 1; min-width: 0; font-weight: 600; overflow-wrap: anywhere; }
	.row-note { color: var(--text-muted); font: var(--t-footnote); flex: none; }
	.row :global(.icon) { flex: none; color: var(--text-muted); }

	/* Reasons: a quiet inline list at the top. */
	.reasons { list-style: none; margin: 0 0 var(--s-2); padding: 0; }
	.reasons li + li { border-top: 1px solid var(--line); }
	.reason-row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-3); padding: var(--s-2) var(--s-1); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; }
	.reason-row:hover { background: var(--surface-2); }
	.reason-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
	.reason-dot.fail { background: var(--fail); }
	.reason-dot.warn { background: var(--wait); }
	.reason-dot.info { background: var(--info); }
	.reason-words { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--s-1) / 4); }
	.reason-title { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.reason-body { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
	.reason-row :global(.icon) { flex: none; color: var(--text-muted); }

	/* Appearance: label above the control, so a long word never cuts. */
	.appearance-row { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-3) var(--s-1); border-top: 1px solid var(--line); }
	.appearance-label { font: var(--t-callout); font-weight: 600; }
	.appearance-row :global(.ui-seg) { width: 100%; }

	/* Exit zone: two quiet buttons at the foot, sign out as a pill. */
	.exit-zone { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); padding-top: var(--s-6); }
	.exit-switch { min-height: var(--tap); padding: 0 var(--s-4); border: none; background: none; color: var(--text-muted); font: var(--t-callout); font-weight: 600; cursor: pointer; border-radius: var(--r-btn); }
	.exit-switch:hover { color: var(--text); background: var(--surface-2); }
	.exit-signout { min-height: var(--tap); padding: 0 var(--s-6); border: 1px solid var(--line-strong); border-radius: var(--r-pill); background: none; color: var(--text-muted); font: var(--t-callout); font-weight: 600; cursor: pointer; }
	.exit-signout:hover { color: var(--fail-text); border-color: var(--fail); }

</style>
