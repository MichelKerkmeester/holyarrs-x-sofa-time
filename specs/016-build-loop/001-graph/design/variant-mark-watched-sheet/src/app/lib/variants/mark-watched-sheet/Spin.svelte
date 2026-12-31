<script lang="ts">
	// The busy spinner a saving row shows, shared by the forms that draw one.
	// Reduced motion stops it, so the row keeps its word alone.
</script>

<span class="spinner" aria-hidden="true"></span>

<style>
	.spinner { flex: none; width: var(--s-4); height: var(--s-4); border-radius: 50%; border: var(--border-w) solid currentColor; border-inline-end-color: transparent; animation: vspin 0.8s linear infinite; }
	@keyframes vspin { to { transform: rotate(1turn); } }
	@media (prefers-reduced-motion: reduce) { .spinner { animation: none; opacity: var(--disabled-opacity); } }
</style>
