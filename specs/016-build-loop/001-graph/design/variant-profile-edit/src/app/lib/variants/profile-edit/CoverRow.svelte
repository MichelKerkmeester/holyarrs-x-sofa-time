<script lang="ts">
	// The cover choices of every form of Edit profile: the favourites as 16:9
	// pictures in a row that scrolls sideways, the chosen one ringed, the first
	// ringed when nothing was ever saved. Two looks: plain thumbs, or larger
	// pictures when the cover is the subject of the form.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { CoverChoice } from '#lib/profile/profile-settings.ts';

	let {
		choices,
		value,
		onpick,
		look = 'thumbs'
	}: {
		choices: CoverChoice[];
		value?: { kind: string; tmdb_id: string } | null;
		onpick?: (choice: CoverChoice) => void;
		look?: 'thumbs' | 'large';
	} = $props();

	// The first choice is ringed when none was saved: it is the cover others get.
	const picked = $derived(value?.tmdb_id ?? choices?.[0]?.tmdb_id ?? null);
	// One radio group per instance, so several forms can stand on one page.
	const group = $props.id();
</script>

{#if choices.length > 0}
	<div class="cover-row" class:large={look === 'large'} role="radiogroup" aria-label={t('profile.edit.cover')}>
		{#each choices as choice (choice.kind + choice.tmdb_id)}
			<label class="choice" class:ring={picked === choice.tmdb_id}>
				<input
					type="radio"
					name="cover-{group}"
					value={choice.tmdb_id}
					checked={picked === choice.tmdb_id}
					aria-label={choice.name}
					onchange={() => onpick?.(choice)}
				/>
				<img src={choice.backdrop} alt="" loading="lazy" decoding="async" />
			</label>
		{/each}
	</div>
	<p class="hint">{t('profile.edit.coverDelay')}</p>
{:else}
	<p class="hint">{t('profile.edit.coverNone')}</p>
{/if}

<style>
	.cover-row { display: flex; flex-wrap: nowrap; gap: var(--s-2); overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; padding: var(--s-1); margin: calc(var(--s-1) * -1); }
	.cover-row::-webkit-scrollbar { display: none; }
	.choice { position: relative; flex: none; width: 128px; aspect-ratio: var(--wide-ratio); border-radius: var(--r-card); overflow: hidden; cursor: pointer; display: block; }
	.large .choice { width: 208px; }
	.choice input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
	.choice img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.choice.ring { box-shadow: 0 0 0 var(--s-1) var(--accent-fill); }
	.choice:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.hint { color: var(--text-muted); font: var(--t-footnote); margin: var(--s-2) 0 0; }
</style>
