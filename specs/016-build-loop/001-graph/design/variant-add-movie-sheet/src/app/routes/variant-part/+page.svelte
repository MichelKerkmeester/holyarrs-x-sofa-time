<script lang="ts">
	// The variant part page for the sheet that adds a movie: one form alone, chosen by
	// ?v=now or ?v=A to E, drawn inline in one box with the page padding around it, and
	// its other states under it. The box is as wide as the sheet on the real page (the
	// md sheet is 560px; no token holds that width). Three states draw as a sheet, the
	// rest as small inline fragments, so no picture overlaps the page.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { gateChoices } from '#lib/mediafiles/index.ts';
	import Now from '#lib/variants/add-movie-sheet/Now.svelte';
	import A from '#lib/variants/add-movie-sheet/A.svelte';
	import B from '#lib/variants/add-movie-sheet/B.svelte';
	import C from '#lib/variants/add-movie-sheet/C.svelte';
	import D from '#lib/variants/add-movie-sheet/D.svelte';
	import E from '#lib/variants/add-movie-sheet/E.svelte';
	import type { AddMovieSheetProps, GateOption } from '#lib/variants/add-movie-sheet/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms = { now: Now, A, B, C, D, E };
	const Comp = $derived(forms[v as keyof typeof forms] ?? Now);

	// The names, posters, Pick rules and folders come from the same answers the real
	// page reads, so every form and every picture shows the same facts. The two films
	// are the demo server's own: Dune: Part Three and a film with a long name.
	let seen = $state({ name: '', poster: '', longName: '', longPoster: '', rules: [] as string[], folders: [] as string[] });
	$effect(() => {
		void api
			.get<{ name: string; poster?: string }>('/metadata/movie/900026')
			.then((r) => {
				seen.name = r.name;
				seen.poster = r.poster ?? '';
			})
			.catch(() => {});
		void api
			.get<{ name: string; poster?: string }>('/metadata/movie/900007')
			.then((r) => {
				seen.longName = r.name;
				seen.longPoster = r.poster ?? '';
			})
			.catch(() => {});
		void api
			.get<{ pick_rules: { name: string; kinds: string[] }[] }>('/pick-rules')
			.then((r) => (seen.rules = r.pick_rules.filter((x) => !x.kinds.length || x.kinds.includes('movie')).map((x) => x.name)))
			.catch(() => {});
		void api
			.get<{ library_folders: { label: string; path: string; kind: string }[] }>('/library-folders')
			.then((r) => (seen.folders = r.library_folders.filter((f) => f.kind === 'movie').map((f) => `${f.label || f.path} (${f.path})`)))
			.catch(() => {});
	});

	const gateOptions = $derived<GateOption[]>(gateChoices.map(([value, label, help]) => ({ value, label, help })));
	// The storage group's folders after the conflict, with the made-up paths the
	// folder answer carries, so no machine path reaches a picture.
	const conflictFolders = $derived(seen.folders.length ? [seen.folders[0], 'Films (/media/films)'] : []);

	// The sheet as people meet it: the film is in, with Quality, Start looking and Undo.
	let main = $state({ rules: 'Standard', gate: 'released' });
	const mainProps = $derived<AddMovieSheetProps>({
		half: 'added',
		name: seen.name,
		poster: seen.poster,
		rules: main.rules,
		rulesOptions: seen.rules,
		gate: main.gate,
		gateOptions,
		canUndo: true,
		onrules: (i) => (main.rules = seen.rules[i] ?? main.rules),
		ongate: (value) => (main.gate = value)
	});

	// The full form after the add stopped to ask for a folder, second Version open.
	let form = $state({ folder: '', rules: 'Standard', gate: 'released', tags: [] as string[], keep: true, search: true, more: true, follow: true, moreName: '4K', moreRules: '4K', moreFolder: '' });
	const formProps = $derived<AddMovieSheetProps>({
		half: 'form',
		name: seen.name,
		poster: seen.poster,
		rules: form.rules,
		rulesOptions: seen.rules,
		gate: form.gate,
		gateOptions,
		folder: form.folder || conflictFolders[0] || '',
		folderOptions: conflictFolders,
		placeNote: t('requests.add.pickInGroup', { group: 'Films' }),
		tags: form.tags,
		keep: form.keep,
		search: form.search,
		more: form.more,
		follow: form.follow,
		moreName: form.moreName,
		moreRules: form.moreRules,
		moreFolder: form.moreFolder || form.folder || conflictFolders[0] || '',
		moreSameFolder: true,
		onrules: (i) => (form.rules = seen.rules[i] ?? form.rules),
		ongate: (value) => (form.gate = value),
		onfolder: (i) => (form.folder = conflictFolders[i] ?? form.folder),
		ontags: (value) => (form.tags = value),
		onkeep: (value) => (form.keep = value),
		onsearch: (value) => (form.search = value),
		onmore: (value) => (form.more = value),
		onfollow: (value) => (form.follow = value),
		onversion: (field, value) => {
			if (field === 'name') form.moreName = value;
			else if (field === 'rules') form.moreRules = value;
			else form.moreFolder = value;
		}
	});

	// The same sheet with a long film name, after the file arrived, so Undo is gone.
	const longProps = $derived<AddMovieSheetProps>({
		...mainProps,
		name: seen.longName,
		poster: seen.longPoster,
		canUndo: false
	});

	// The small states, drawn as fragments without the header and the footer.
	const loadingProps = $derived<AddMovieSheetProps>({ ...formProps, chrome: false, loading: true });
	const foldersFailedProps = $derived<AddMovieSheetProps>({ ...formProps, chrome: false, foldersFailed: true });
	const handsOffProps = $derived<AddMovieSheetProps>({ ...formProps, chrome: false, handsOff: true, folder: '', folderOptions: [] });
	const failedProps = $derived<AddMovieSheetProps>({ ...formProps, chrome: false, error: 'The search could not start: no Downloader answered.' });
</script>

<div class="page">
<div class="box" data-part>
	<div class="panel">
		<Comp {...mainProps} />
	</div>
	<div class="states">
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partForm')}</p>
			<div class="panel">
				<Comp {...formProps} />
			</div>
		</div>
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partLongName')}</p>
			<div class="panel">
				<Comp {...longProps} />
			</div>
		</div>
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partLoading')}</p>
			<div class="frag">
				<Comp {...loadingProps} />
			</div>
		</div>
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partFoldersFailed')}</p>
			<div class="frag">
				<Comp {...foldersFailedProps} />
			</div>
		</div>
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partHandsOff')}</p>
			<div class="frag">
				<Comp {...handsOffProps} />
			</div>
		</div>
		<div class="state">
			<p class="slabel">{t('variant.addMovie.partFailed')}</p>
			<div class="frag">
				<Comp {...failedProps} />
			</div>
		</div>
	</div>
</div>
</div>

<style>
	/* The app frame pads every page by var(--gutter); this review page cancels it so
	   the box can take the full phone width, as the sheet does on the real page. */
	.page {
		margin-inline: calc(-1 * var(--gutter));
	}
	.box {
		/* The md sheet is 560px wide; the page padding of var(--s-4) goes around it. */
		width: min(100%, calc(560px + 2 * var(--s-4)));
		padding: var(--s-4);
	}
	.panel {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-card);
		overflow: hidden;
	}
	.frag {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		padding: var(--s-4);
	}
	.states {
		display: grid;
		gap: var(--s-5);
		margin-top: var(--s-5);
	}
	.slabel {
		margin: 0 0 var(--s-2);
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
