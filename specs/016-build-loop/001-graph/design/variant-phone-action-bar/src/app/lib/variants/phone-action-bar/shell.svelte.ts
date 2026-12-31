// The behavior every form of the phone action bar shares: the scroll observer
// that brings the secondary controls in once the labelled hero row leaves the
// screen above, the shell attributes that hide the tab bar and lift toasts,
// and the bar height the page pads for. Inline bars skip the shell and set
// the height on their own box instead, so several can stand on one page.
export function createBarShell(input: {
	inline: () => boolean;
	titleKey: () => string;
	anchor: () => string;
	forced: () => boolean | undefined;
	bar: () => HTMLElement | undefined;
}) {
	let seen = $state(false);
	// A forced state wins; otherwise the scroll decides.
	const past = $derived(input.forced() ?? seen);

	$effect(() => {
		// Read the key so a new title resets the state, as the present bar does.
		void input.titleKey();
		seen = false;
		if (input.inline() || input.forced() !== undefined) return;
		const el = document.querySelector(input.anchor());
		if (!el) return;
		const io = new IntersectionObserver(([e]) => (seen = !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
		io.observe(el);
		return () => io.disconnect();
	});

	$effect(() => {
		const el = input.bar();
		if (!el) return;
		if (input.inline()) {
			// The box around an inline bar pads for it, like the page does.
			const box = el.parentElement;
			if (!box) return;
			const pad = () => box.style.setProperty('--title-bar-h', `${el.offsetHeight}px`);
			pad();
			const ro = new ResizeObserver(pad);
			ro.observe(el);
			return () => {
				ro.disconnect();
				box.style.removeProperty('--title-bar-h');
			};
		}
		// The shell attribute hides the tab bar and moves toasts above this bar.
		// The scroll padding keeps a focused control clear of it.
		const shell = document.querySelector('.ui-shell');
		const root = document.documentElement;
		shell?.setAttribute('data-title-phone-bar', '');
		root.setAttribute('data-title-phone-bar', '');
		const mq = matchMedia('(max-width: 767px)');
		const pad = () => {
			const h = el.offsetHeight;
			root.style.setProperty('--title-bar-h', `${h}px`);
			root.style.scrollPaddingBottom = mq.matches ? `${h}px` : '';
		};
		pad();
		// A form that grows when the secondaries join keeps the height true.
		const ro = new ResizeObserver(pad);
		ro.observe(el);
		mq.addEventListener('change', pad);
		return () => {
			shell?.removeAttribute('data-title-phone-bar');
			root.removeAttribute('data-title-phone-bar');
			root.style.removeProperty('--title-bar-h');
			root.style.scrollPaddingBottom = '';
			ro.disconnect();
			mq.removeEventListener('change', pad);
		};
	});

	// A getter, so a form reads the live scroll state and not the value from
	// the moment the shell was created.
	return {
		get past() {
			return past;
		}
	};
}
