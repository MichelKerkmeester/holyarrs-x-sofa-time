<script lang="ts" module>
	// Phosphor Icons, solid weight: the mark is a hole in the shape, so a dark field stands behind it.
	const shapes = {
		fail: 'M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z',
		ok: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z',
		warn: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z',
		info: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z'
	};
</script>

<script lang="ts">
	let { tone = 'info', size = 30 }: { tone?: 'ok' | 'fail' | 'info' | 'warn'; size?: number } = $props();
</script>

<svg class="ui-alert-sym {tone}" width={size} height={size} viewBox="0 0 256 256" aria-hidden="true">
	<path class="mark" d={tone === 'ok' ? 'M76,84H180v88H76Z' : 'M104,76h44V200H104Z'} />
	<path class="fill" d={shapes[tone]} />
</svg>

<style>
	.ui-alert-sym { --sym: var(--info-on-art, #64b5ff); flex: none; display: block; }
	.ok { --sym: var(--ok-on-art, #30d158); }
	.fail { --sym: var(--fail-on-art, #ff6961); }
	.warn { --sym: var(--wait-on-art, #ffb340); }
	.fill { fill: var(--sym); }
	.mark { fill: #1c1c20; }
</style>
