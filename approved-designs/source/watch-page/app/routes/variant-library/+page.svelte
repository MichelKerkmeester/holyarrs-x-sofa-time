<script lang="ts">
	// One approved part alone with all its forms, picked with ?part=button, for the picture in its library folder.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { api } from '#lib/core/api.ts';
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ControlGroup from '#lib/ui/ControlGroup.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import StateButton from '#lib/ui/StateButton.svelte';
	import StatusLabel from '#lib/ui/StatusLabel.svelte';
	import FilterChip from '#lib/ui/FilterChip.svelte';
	import StatusPill from '#lib/ui/StatusPill.svelte';
	import TitleTabs from '#lib/ui/TitleTabs.svelte';
	import type { TitleTabItem } from '#lib/ui/title-tabs.ts';
	import DownloadingPanel from '#lib/mediafiles/DownloadingPanel.svelte';
	import { loadDropped, type DroppedTitle } from '#lib/mediafiles/dropped.ts';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import MarkAs from '#lib/mediafiles/MarkWatched.svelte';
	import Filter, { NO_FILTER, type FilterPick } from '#lib/mediafiles/WatchFilter.svelte';
	import DroppedShows from '#lib/mediafiles/DroppedShows.svelte';
	import MoviesToWatch from '#lib/requests/MoviesToWatch.svelte';
	import type { DownloadRow } from '#lib/core/types.ts';
	import type { UpNextAnswer, UpNextShow } from '#lib/mediafiles/watch-view.ts';

	const part = $derived(page.url.searchParams.get('part'));
	let shows = $state<UpNextShow[]>([]);
	let dropped = $state<DroppedTitle[]>([]);
	let running = $state<DownloadRow[]>([]);
	onMount(async () => {
		dropped = await loadDropped();
		running = (await api.get<{ downloads: DownloadRow[] }>('/downloads/view')).downloads;
		shows = (await api.get<UpNextAnswer>('/my/up-next')).shows;
	});
	let filter = $state<FilterPick>({ ...NO_FILTER, server: 'not_on_server', genre: 'Drama' });
	const art = $derived(shows[0]?.backdrop);
	const as = (state: string): UpNextShow => ({ ...shows[0], next: { ...shows[0].next, state } });

	const cancel: MenuItem[] = [{ label: 'Pause download', icon: 'pause' }, { kind: 'separator' }, { label: 'Cancel download', icon: 'x', destructive: true }];
	const items: MenuItem[] = [{ label: 'Check releases', icon: 'search' }, { label: 'Add to a list', icon: 'plus' }, { label: 'Favourite', icon: 'heart' }, { kind: 'separator' }, { label: 'Drop show', icon: 'eyeOff', destructive: true }];
	const sorts: MenuItem[] = [{ kind: 'heading', label: 'Sort' }, { label: 'Last watched', checked: true }, { label: 'Name', checked: false }];
	const views = [{ value: 'grid', label: 'Posters', icon: 'grid' as const }, { value: 'list', label: 'List', icon: 'list' as const }];
	const tabs = [{ v: 'overview', label: 'Overview' }, { v: 'library', label: 'Library', count: 50 }, { v: 'history', label: 'History' }, { v: 'settings', label: 'Settings' }] as TitleTabItem[];
	const colours = [
		['Red', 'gets something', 'accent-fill', 'text-on-red', 'accent-soft', 'accent-soft-text'],
		['White or black', 'the picked one', 'inverse', 'inverse-text', 'ctl-track', 'text'],
		['Green', 'on the server, watch it', 'ok-fill', 'on-art', 'ok-soft', 'ok-text'],
		['Blue', 'running now', 'info-fill', 'on-art', 'info-soft', 'info-text'],
		['Amber', 'waits', 'wait-fill', 'wait-ink', 'wait-soft', 'wait-text'],
		['Violet', 'not out yet', 'soon-fill', 'on-art', 'soon-soft', 'soon-text'],
		['Rose', 'failed, takes away', 'fail-fill', 'on-art', 'fail-soft', 'fail-text']
	];
	const sizes = ['xl', 'lg', 'md', 'sm'] as const;
</script>

<div class="sheet" class:broad={part === 'dropped-shows'} data-lib={shows.length ? part : undefined}>
	{#if part === 'colours'}
		<ul class="colours">
			{#each colours as [name, use, solid, ink, soft, words] (name)}
				<li><b style="background: var(--{solid}); color: var(--{ink})">{name}</b><span style="background: var(--{soft}); color: var(--{words})">{use}</span></li>
			{/each}
		</ul>
	{:else if part === 'controls'}
		{#each sizes as size (size)}
			<div class="row"><code>{size}</code><Button {size} variant="primary" icon="download">Download</Button><Button {size} icon="search">Check releases</Button></div>
		{/each}
	{:else if part === 'button'}
		<div class="row"><Button variant="primary" icon="download">Download</Button><Button variant="watch" icon="play">Watch now</Button><Button icon="search">Check releases</Button><Button variant="plain">Cancel</Button></div>
		<div class="row"><Button variant="soft" hue="ok" icon="check">Approve</Button><Button variant="soft" hue="info" icon="clock">Follow</Button><Button variant="destructive" icon="trash">Delete</Button></div>
		<div class="row"><Button variant="primary" busy>Searching</Button><Button variant="primary" disabled>Download</Button><Button disabled>Check releases</Button></div>
	{:else if part === 'icon-button'}
		<div class="row"><IconButton icon="more" label="More" /><IconButton icon="heart" label="Favourite" variant="tinted" /><IconButton icon="plus" label="Add" variant="filled" /></div>
		<div class="row"><IconButton icon="check" label="Mark as watched" variant="tinted" /><IconButton icon="checkCircle" label="Watched" variant="tinted" aria-pressed="true" /><IconButton icon="heart" label="Favourite" variant="tinted" aria-pressed="true" /></div>
		<div class="row"><IconButton icon="heart" label="Favourite" variant="tinted" size="lg" /><IconButton icon="heart" label="Favourite" variant="tinted" /><IconButton icon="heart" label="Favourite" variant="tinted" size="sm" /></div>
	{:else if part === 'action-button' || part === 'control-group'}
		<div class="art">
			{#if art}<img src={art} alt="" />{/if}
			<ControlGroup on="art" size="xl">
				{#if part === 'action-button'}
					<ActionButton icon="download" primary label="Download" /><ActionButton icon="play" pill label="Open in Plex" /><ActionButton icon="check" label="Mark as watched" /><ActionButton icon="heart" label="Favourite" />
				{:else}
					<Button variant="primary" icon="download">Download</Button><ActionButton icon="play" pill label="Open in Plex" /><ActionButton icon="check" label="Mark as watched" /><Popover label="More" icon="more">{''}</Popover>
				{/if}
			</ControlGroup>
			<ControlGroup on="art" size="xl">
				{#if part === 'action-button'}
					<ActionButton icon="play" watch label="Watch now" /><ActionButton icon="checkCircle" label="Watched" pressed /><ActionButton icon="heart" label="Favourite" pressed /><ActionButton icon="plus" label="Watchlist" busy />
				{:else}
					<ActionButton icon="play" watch label="Watch now" /><Button icon="download">Download</Button><ActionButton icon="checkCircle" label="Watched" pressed />
				{/if}
			</ControlGroup>
		</div>
		{#if part === 'control-group'}
			<ControlGroup size="xl" labels lead>
				<Button variant="primary" icon="download">Download</Button><ActionButton icon="play" pill label="Open in Plex" short="Plex" /><ActionButton icon="checkCircle" label="Watched" pressed /><ActionButton icon="heart" label="Favourite" /><Popover label="More" icon="more">{''}</Popover>
			</ControlGroup>
		{/if}
	{:else if part === 'state-button'}
		<div class="row"><StateButton kind="downloading" label="Downloading" items={cancel} /><StateButton kind="requested" label="Waiting" items={cancel} /><StateButton kind="failed" label="Stalled" items={cancel} /></div>
		<div class="row"><StateButton kind="in_library" label="Watch" watch href="#watch" /><StateButton kind="coming_soon" label="Not out yet" href="#title" /></div>
	{:else if part === 'progress-bar'}
		<div class="bars">
			<ProgressBar value={64} label="Watched" showValue tone="neutral" /><ProgressBar value={38} label="Downloading" showValue tone="info" />
			<ProgressBar value={100} label="Watched" tone="neutral" /><ProgressBar value={64} label="Watched" size="sm" tone="neutral" />
		</div>
	{:else if part === 'segmented-control'}
		<div class="row"><SegmentedControl label="View" options={views} value="list" /></div>
		<div class="row"><SegmentedControl label="View" options={views} value="grid" size="sm" /></div>
		<div class="row"><SegmentedControl label="View" options={views} value="list" icons look="bright" /></div>
	{:else if part === 'status-pill'}
		<div class="row"><StatusPill kind="in_library" label="On server" /><StatusPill kind="downloading" label="Downloading" /><StatusPill kind="requested" label="Waiting" /><StatusPill kind="coming_soon" label="Not out yet" /><StatusPill kind="failed" label="Failed" /><StatusPill kind="turned_down" label="Turned down" /></div>
	{:else if part === 'status-label'}
		<div class="row"><StatusLabel tone="have">Have</StatusLabel><StatusLabel tone="downloading">Downloading</StatusLabel><StatusLabel tone="part">Missing</StatusLabel><StatusLabel tone="future">Not out yet</StatusLabel><StatusLabel tone="failed">Failed</StatusLabel></div>
	{:else if part === 'filter-chip'}
		<div class="row">{#each ['Not on server', 'Watched', 'Drama', 'Rainy Sundays'] as label (label)}<FilterChip {label} onremove={() => {}} />{/each}</div>
	{:else if part === 'title-tabs'}
		<TitleTabs {tabs} value="overview" onchange={() => {}} />
	{:else if part === 'next-action' && shows.length}
		<div class="actions">{#each ['wanted', 'searching', 'downloading', 'held', 'stalled', 'in_library'] as s (s)}<NextAction show={as(s)} canDownload />{/each}</div>
	{:else if part === 'filter' && shows.length}
		<div class="filter"><Filter part="chosen" {shows} bind:filter /><Filter part="button" {shows} bind:filter listNames={{ [shows[2].title_id]: 'Rainy Sundays' }} /></div>
	{:else if part === 'mark-as-watched'}
		<div class="filter"><MarkAs name="Only Murders in the Building" /></div>
	{:else if part === 'downloading-panel'}
		<div class="side"><DownloadingPanel rows={running} {shows} /></div>
		<div class="over"><DownloadingPanel rows={running} {shows} compact /></div>
	{:else if part === 'movies-to-watch'}
		<div class="side"><MoviesToWatch layout="panel" /></div>
		<div class="over"><MoviesToWatch layout="row" /></div>
	{:else if part === 'dropped-shows'}
		<div class="side"><DroppedShows panel titles={dropped} count={dropped.length} onback={() => {}} /></div>
		<DroppedShows titles={dropped} count={dropped.length} onback={() => {}} />
	{:else if part === 'popover'}
		<div class="row"><Popover label="More" icon="more">{''}</Popover><Popover label="More" icon="more" raised>{''}</Popover><Popover label="Sort" text="Last watched" variant="button">{''}</Popover></div>
		<div class="open" onfocusoutcapture={(e) => e.stopPropagation()}><Popover label="About" icon="more" open><p class="note">A panel holds anything: words, a form or a list.</p></Popover></div>
	{:else if part === 'menu'}
		<!-- The menus stand open side by side, so the one that loses focus must not close. -->
		<div class="open two" onfocusoutcapture={(e) => e.stopPropagation()}><Menu label="More" {items} open portal={false} /><Menu label="Sort" items={sorts} open portal={false} /></div>
	{/if}
</div>

<style>
	.sheet { display: flex; flex-direction: column; gap: 1.25rem; width: 40rem; max-width: 100%; padding: 1.5rem; }
	.broad { width: 68rem; }
	/* The panels have one form beside a list and one on a phone. */
	.side { display: flex; flex-direction: column; width: 20rem; }
	@media (max-width: 767px) { .side { display: none; } }
	@media (min-width: 768px) { .over { display: none; } }
	.row { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; }
	code { width: 2rem; color: var(--text-muted); }
	.art { position: relative; isolation: isolate; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: .75rem; min-height: 18rem; padding: 1.5rem; border-radius: var(--r-card); }
	.art img { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 15%; filter: brightness(.6); }
	.bars { display: grid; gap: 1rem; width: 20rem; }
	.actions { display: grid; grid-template-columns: repeat(3, 10rem); gap: .75rem; }
	.colours { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .5rem; margin: 0; padding: 0; list-style: none; }
	.colours li { display: grid; overflow: hidden; border-radius: var(--r-card); box-shadow: inset 0 0 0 1px var(--line); font: var(--t-subhead); }
	.colours :is(b, span) { padding: .5rem .75rem; }
	.note { padding: .75rem; }
	/* Room for the open panel under the button. */
	.filter { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; min-height: 32rem; }
	/* The open panel stands in the sheet instead of floating over it. */
	.open :global(.trigger) { display: none; }
	.open :global(.panel) { position: static; opacity: 1; }
	.two { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 1.5rem; }
</style>
