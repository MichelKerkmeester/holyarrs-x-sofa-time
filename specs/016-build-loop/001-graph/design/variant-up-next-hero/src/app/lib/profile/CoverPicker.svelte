<script lang="ts">
	// The row of favourites on Edit profile to pick the cover from. The name
	// ProfileCover.svelte is taken in this clone by the cover behind the
	// /profile header, so the picker stands here.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { CoverChoice } from './profile-settings.ts';

	let {
		choices,
		value,
		onpick
	}: {
		choices: CoverChoice[];
		value?: { kind: string; tmdb_id: string } | null;
		onpick?: (choice: CoverChoice) => void;
	} = $props();

	// The first choice is ringed when none was saved: it is the cover others get.
	const picked = $derived(value?.tmdb_id ?? choices?.[0]?.tmdb_id ?? null);
</script>

{#if choices.length > 0}
	<div class="cover-row" role="radiogroup" aria-label={t('profile.edit.cover')}>
		{#each choices as choice (choice.kind + choice.tmdb_id)}
			<label class="choice" class:ring={picked === choice.tmdb_id}>
				<input
					type="radio"
					name="cover"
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
	.cover-row { display: flex; flex-wrap: nowrap; gap: var(--s-2); overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; padding: 0.1875rem; margin: -0.1875rem; }
	.cover-row::-webkit-scrollbar { display: none; }
	.choice { position: relative; flex: none; width: 8rem; min-height: 4.5rem; aspect-ratio: 16 / 9; border-radius: var(--r-card); overflow: hidden; cursor: pointer; display: block; }
	.choice input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; }
	.choice img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.choice.ring { box-shadow: 0 0 0 0.1875rem var(--text); }
	.choice:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	.hint { color: var(--text-muted); font: var(--t-footnote); margin-top: var(--s-2); }
</style>
