/*
 * Your Pricing Pro — site behaviour (no dependencies)
 *
 * Each module finds its elements by a data- attribute or class, on any page that has them:
 *   1. Helpers
 *   2. Hero slider        [data-slider]
 *   3. Mobile menu        [data-nav-toggle]
 *   4. Sticky navbar      [data-nav]
 *   5. Scroll trigger     whenVisible(), used by the counters and reveal
 *   6. Counters           [data-counters], [data-count], [data-count-done]
 *   7. Shuffle            [data-shuffle]
 *   8. Reveal             .reveal
 *   9. Contact form       [data-contact], [data-contact-modal]
 *  10. Footer year        [data-year]
 *  11. Back to top        [data-to-top]
 *  12. Carousel           [data-carousel]
 *  13. Folding cards      [data-fold]
 *  14. Photo lift         [data-lift], [data-lift-clear]
 */

(() => {

	'use strict';


	/* 1. Helpers --------------------------------------------------------- */

	// querySelector and querySelectorAll (as an array), within ctx or the whole document
	const $ = (sel, ctx = document) => ctx.querySelector(sel);
	const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];


	/* 2. Hero slider ------------------------------------------------------
	 * Loops through the slides, autoplays, pauses on hover and can be swiped on touch screens.
	 * The track holds three copies of the slides (clones, originals, clones). When a move lands
	 * on a clone, the track jumps without animation to the matching original, so the loop is
	 * seamless in both directions. The clones are hidden from screen readers and the Tab key, and
	 * their titles are <p>s (they look the same), so the page keeps a single <h1>.
	 */

	const slider = (root) => {
		const DELAY = 5000; // ms between autoplay moves
		const SPEED = 1000; // ms an autoplay move takes
		const SWIPE_SPEED = 250; // ms a swipe move takes
		const SWIPE_MIN = 30; // px a swipe must travel to change the slide
		const DRAG_MIN = 3; // px a touch must move sideways before the track follows it

		const slides = $$(':scope > *', root);
		const count = slides.length;
		if (count < 2) return;

		// Build viewport > track > items, each item holding one slide
		const viewport = document.createElement('div');
		const track = document.createElement('div');
		viewport.className = 'hero-slider_viewport';
		track.className = 'hero-slider_track';
		viewport.appendChild(track);

		const wrap = (slide, isClone) => {
			const item = document.createElement('div');
			item.className = 'hero-slider_item';
			if (isClone) {
				slide = slide.cloneNode(true);
				item.setAttribute('aria-hidden', 'true');
				$$('a, button', slide).forEach((el) => { el.tabIndex = -1; });
				$$('h1', slide).forEach((h1) => {
					const p = document.createElement('p');
					p.className = h1.className;
					p.append(...h1.childNodes);
					h1.replaceWith(p);
				});
			}
			item.appendChild(slide);
			return item;
		};
		slides.forEach((slide) => track.appendChild(wrap(slide, true)));
		slides.forEach((slide) => track.appendChild(wrap(slide, false)));
		slides.forEach((slide) => track.appendChild(wrap(slide, true)));
		root.appendChild(viewport);

		const items = $$('.hero-slider_item', track);
		let index = count; // the item shown; starts on the first original
		let width = 0; // slide width in px, set by layout()
		let timer = null; // autoplay timeout
		let hovered = false;

		// If items[index] is a clone, point index at the matching original instead; returns
		// whether it changed. Runs after every move: a move cut short (resize, swipe) never fires
		// transitionend, and without this the next moves would run off the end of the track
		const settle = () => {
			if (index >= 2 * count) index -= count;
			else if (index < count) index += count;
			else return false;
			return true;
		};

		// Shift the track to px over speed ms (0 = at once)
		const setOffset = (px, speed) => {
			track.style.transition = speed ? speed / 1000 + 's' : '0s';
			track.style.transform = `translateX(${px}px)`;
		};

		// Show items[index] and mark it as active
		const move = (speed) => {
			setOffset(-index * width, speed);
			items.forEach((item, i) => item.classList.toggle('is-active', i === index));
		};

		// Move by step slides: positive forward, negative back, 0 snaps back into place
		const go = (step, speed) => {
			index += step;
			move(speed);
		};

		// Size the track and items to the slider's width
		const layout = () => {
			settle(); // the instant move below cancels a move in progress
			width = root.clientWidth;
			track.style.width = items.length * width + 'px';
			items.forEach((item) => { item.style.width = width + 'px'; });
			move(0);
		};

		// Once a move lands on a clone, jump to the matching original
		track.addEventListener('transitionend', (e) => {
			if (e.target !== track) return; // ignore transitions inside the slides
			if (settle()) move(0);
		});

		// Autoplay: move on every DELAY ms, except while hovered or while the tab is hidden
		const play = () => {
			clearTimeout(timer);
			timer = setTimeout(() => {
				if (!hovered && !document.hidden) go(1, SPEED);
				play();
			}, DELAY);
		};
		root.addEventListener('mouseenter', () => {
			hovered = true;
			clearTimeout(timer);
		});
		root.addEventListener('mouseleave', () => {
			hovered = false;
			play();
		});

		// Touch swipe: the track follows the finger once the touch moves more sideways than up or down
		let startX = null;
		let startY = null;
		let dx = 0;
		let dragging = false;
		track.addEventListener('touchstart', (e) => {
			startX = e.touches[0].clientX;
			startY = e.touches[0].clientY;
			dx = 0;
			dragging = false;
		}, { passive: true });
		track.addEventListener('touchmove', (e) => {
			if (startX === null) return;
			const mx = e.touches[0].clientX - startX;
			const my = e.touches[0].clientY - startY;
			if (!dragging && Math.abs(mx) > DRAG_MIN && Math.abs(mx) > Math.abs(my)) {
				dragging = true;
				clearTimeout(timer);
				settle(); // the drag below cancels a move in progress
			}
			if (!dragging) return;
			dx = mx;
			setOffset(-index * width + dx, 0);
		}, { passive: true });
		track.addEventListener('touchend', () => {
			if (dragging) {
				go(Math.abs(dx) > SWIPE_MIN ? (dx < 0 ? 1 : -1) : 0, SWIPE_SPEED);
				play();
			}
			startX = null;
			dragging = false;
		});

		window.addEventListener('resize', layout);
		layout();
		play();
	};
	$$('[data-slider]').forEach(slider);


	/* 3. Mobile menu ------------------------------------------------------
	 * The toggle button animates the menu (named by its aria-controls) open or closed. During the
	 * animation the menu has .is-animating and an inline height; afterwards .is-open keeps it open.
	 */

	const menu = () => {
		const toggle = $('[data-nav-toggle]');
		const nav = toggle && document.getElementById(toggle.getAttribute('aria-controls'));
		if (!nav) return;
		let busy = false; // ignore clicks while the menu is animating

		toggle.addEventListener('click', () => {
			if (busy) return;
			const open = nav.classList.contains('is-open');
			toggle.setAttribute('aria-expanded', String(!open));
			busy = true;

			if (open) {
				// Close: pin the current height, then let it animate to the .is-animating height of 0
				nav.style.height = nav.getBoundingClientRect().height + 'px';
				nav.offsetHeight; // force a reflow so the transition starts from that height
				nav.classList.add('is-animating');
				nav.classList.remove('is-open');
				nav.style.height = '';
			} else {
				// Open: start at 0 and animate to the menu's full height
				nav.classList.add('is-animating');
				nav.style.height = '0px';
				nav.offsetHeight; // force a reflow so the transition starts from 0
				nav.style.height = nav.scrollHeight + 'px';
			}

			// When the transition is over, settle into the final state
			const duration = parseFloat(getComputedStyle(nav).transitionDuration) * 1000;
			setTimeout(() => {
				nav.classList.remove('is-animating');
				if (!open) nav.classList.add('is-open');
				nav.style.height = '';
				busy = false;
			}, duration || 0);
		});

		// Close the menu at once when one of its links is followed, so the page
		// doesn't shift under the smooth scroll to the section
		$$('a', nav).forEach((link) => {
			link.addEventListener('click', () => {
				if (!nav.classList.contains('is-open')) return;
				nav.classList.remove('is-open');
				toggle.setAttribute('aria-expanded', 'false');
			});
		});
	};
	menu();


	/* 4. Sticky navbar ----------------------------------------------------
	 * After STICK px of scrolling the bar becomes fixed, hidden above the viewport; after SHOW px
	 * it slides in, and it slides out again when the page is scrolled back above SHOW.
	 */

	const navbar = () => {
		const STICK = 150;
		const SHOW = 350;
		const bar = $('[data-nav]');
		if (!bar) return;
		const mobile = window.matchMedia('(width < 992px)'); // style.css keeps the bar in the page flow below lg

		// Fix or release the bar. On mobile the bar is part of the page flow: keep its space while
		// it is fixed, so the content doesn't jump up (and anchor links land below the bar)
		const stick = (on) => {
			document.body.style.paddingTop = on && mobile.matches ? bar.offsetHeight + 'px' : '';
			bar.classList.toggle('is-sticky', on);
			if (!on) bar.classList.remove('is-leaving');
		};

		const onScroll = () => {
			const y = window.scrollY;
			const state = bar.classList;
			if (y > STICK && !state.contains('is-sticky')) stick(true);
			if (y < STICK && state.contains('is-sticky')) stick(false);
			if (y > SHOW) state.add('is-visible');
			if (y < SHOW && state.contains('is-visible')) {
				state.remove('is-visible');
				state.add('is-leaving');
			}
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		// Re-measure after crossing the breakpoint (the bar is in the flow on mobile only). Not on
		// every resize: iOS Safari fires one whenever its toolbars grow or shrink during a scroll,
		// and releasing the bar for a moment there flashed it black
		mobile.addEventListener('change', () => {
			if (!bar.classList.contains('is-sticky')) return;
			stick(false);
			onScroll();
		});
		onScroll();
	};
	navbar();


	/* 5. Scroll trigger ---------------------------------------------------
	 * Calls callback(el) once for each element, as soon as its top is above 95% of the viewport
	 * height (straight away for elements that already are). Stops listening once all have fired.
	 */

	const whenVisible = (els, callback) => {
		let pending = els.slice();
		const check = () => {
			const line = window.innerHeight * 0.95;
			pending = pending.filter((el) => {
				if (el.getBoundingClientRect().top > line) return true;
				callback(el);
				return false;
			});
			if (pending.length) return;
			window.removeEventListener('scroll', check);
			window.removeEventListener('resize', check);
		};
		window.addEventListener('scroll', check, { passive: true });
		window.addEventListener('resize', check);
		check();
	};


	/* 6. Counters ---------------------------------------------------------
	 * Once a [data-counters] section scrolls into view, each [data-count] number in it
	 * counts up from 0 over DURATION ms. A [data-count-done] element beside it (the "+" in
	 * "$200M+") stays hidden until the count has finished.
	 */

	const counters = () => {
		const DURATION = 7000;
		const format = (n) => n.toLocaleString('en-US'); // 19478 → "19,478"

		const run = (el) => {
			const target = parseInt(el.dataset.count, 10);
			let start = null;
			const step = (time) => {
				if (start === null) start = time;
				const progress = Math.min((time - start) / DURATION, 1);
				el.textContent = format(Math.floor(target * progress));
				if (progress < 1) requestAnimationFrame(step);
				else $$('[data-count-done]', el.parentElement).forEach((done) => { done.hidden = false; });
			};
			requestAnimationFrame(step);
		};

		$$('[data-counters]').forEach((section) => {
			whenVisible([section], () => $$('[data-count]', section).forEach(run));
		});
	};
	counters();


	/* 7. Shuffle ----------------------------------------------------------
	 * Puts the children of each [data-shuffle] element in a random order on every page load
	 * (the client logos: style.css places them by position, so each lands in a different spot).
	 * Runs before reveal, so they also fade in in their new order.
	 */

	const shuffle = () => {
		$$('[data-shuffle]').forEach((list) => {
			const items = [...list.children];
			// Fisher–Yates: every order is equally likely
			for (let i = items.length - 1; i > 0; i--) {
				const j = Math.floor(Math.random() * (i + 1));
				[items[i], items[j]] = [items[j], items[i]];
			}
			list.append(...items);
		});
	};
	shuffle();


	/* 8. Reveal -----------------------------------------------------------
	 * .reveal elements fade up as they scroll into view (style.css animates .is-revealed).
	 * Elements that come into view together are revealed one after another, STAGGER ms apart.
	 */

	const reveal = () => {
		const BATCH = 100; // ms to collect the elements that come into view together
		const STAGGER = 50;
		let queue = [];
		// Every arrival schedules a flush BATCH ms later; a flush reveals everything queued so far
		whenVisible($$('.reveal'), (el) => {
			queue.push(el);
			setTimeout(() => {
				queue.forEach((queued, i) => {
					setTimeout(() => queued.classList.add('is-revealed'), i * STAGGER);
				});
				queue = [];
			}, BATCH);
		});
	};
	reveal();


	/* 9. Contact form -----------------------------------------------------
	 * The [data-contact] buttons open the form in a modal dialog (their mailto: links stay as
	 * the fallback without JavaScript). It posts to web3forms as JSON, so the visitor stays on
	 * the page, and shows a thank-you panel or an error message.
	 */

	const contactForm = () => {
		const modal = $('[data-contact-modal]');
		if (!modal || !modal.showModal) return;
		const form = $('[data-contact-form]', modal);
		const error = $('[data-contact-error]', modal);
		const done = $('[data-contact-done]', modal);
		const submit = $('[type=submit]', form);
		const label = submit.textContent;
		let busy = false; // ignore submits while one is being sent

		// Open the dialog, starting with an empty form after a sent message
		const openModal = () => {
			if (!done.hidden) {
				form.reset();
				form.hidden = false;
				done.hidden = true;
			}
			error.hidden = true;
			modal.showModal();
			modal.focus(); // showModal() would focus the close button and show its focus ring straight away
		};

		// Delegated, so it also catches the hero buttons on the slider's cloned slides
		document.addEventListener('click', (e) => {
			if (!e.target.closest('[data-contact]')) return;
			e.preventDefault();
			openModal();
		});

		// The menu's Contact link scrolls down to the contact band and then opens the form, once
		// the scroll has stopped (no scroll event for 150ms) with the band on screen. A slow device
		// may start the scroll late, so it keeps waiting for the band for up to 3s; a visitor who
		// scrolls away meanwhile isn't interrupted. Links from the other pages arrive with
		// #contact-section, and so do shared links: they open it after the jump too.
		const band = $('#contact-section');
		const openAfterScroll = () => {
			const deadline = Date.now() + 3000;
			let timer;
			const stop = () => {
				const box = band.getBoundingClientRect();
				const inView = box.top < window.innerHeight && box.bottom > 0;
				if (!inView && Date.now() < deadline) return wait();
				window.removeEventListener('scroll', wait);
				if (inView && !modal.open) openModal();
			};
			const wait = () => {
				clearTimeout(timer);
				timer = setTimeout(stop, 150);
			};
			window.addEventListener('scroll', wait, { passive: true });
			wait();
		};
		document.addEventListener('click', (e) => {
			if (e.target.closest('a[href="#contact-section"]')) openAfterScroll();
		});
		// Arriving with the hash, jump to the band first: the browser's own jump can come late
		if (location.hash === '#contact-section') {
			band.scrollIntoView({ behavior: 'instant' });
			openAfterScroll();
		}

		// Close with the × and Close buttons, or a click on the backdrop. A click on the backdrop
		// lands on the dialog itself; drags that start inside the card are ignored.
		$$('[data-contact-close]', modal).forEach((btn) => {
			btn.addEventListener('click', () => modal.close());
		});
		let downOnBackdrop = false;
		modal.addEventListener('pointerdown', (e) => { downOnBackdrop = e.target === modal; });
		modal.addEventListener('click', (e) => {
			if (e.target === modal && downOnBackdrop) modal.close();
		});

		// Send the form
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			if (busy) return;
			busy = true;
			error.hidden = true;
			submit.disabled = true;
			submit.textContent = 'Sending…';

			try {
				const response = await fetch(form.action, {
					method: 'POST',
					headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
					body: JSON.stringify(Object.fromEntries(new FormData(form))),
				});
				const json = await response.json();
				if (!response.ok || !json.success) throw new Error(json.message || json.error || response.status);
				form.hidden = true;
				done.hidden = false;
				$('h2', done).focus();
			} catch (err) {
				console.error('Contact form:', err);
				error.hidden = false; // the visitor's text stays in the form for another try
			} finally {
				busy = false;
				submit.disabled = false;
				submit.textContent = label;
			}
		});
	};
	contactForm();


	/* 10. Footer year ----------------------------------------------------- */

	$$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });


	/* 11. Back to top -----------------------------------------------------
	 * Shows the footer's [data-to-top] notch on long pages (the home page and the privacy policy):
	 * at least MIN_HEIGHT px tall and SCREENS windows tall, re-checked whenever the page or the
	 * window changes size. The pixel floor keeps it off the short pages on small phones (the
	 * booking page is 2 windows tall at 320px but only about 1300px); the window ratio keeps it
	 * off a page that barely scrolls on a very tall screen. A ratio alone fails on big screens:
	 * the privacy policy is only 2 windows tall at 3840x2000.
	 * A click scrolls to the top (smoothly, unless the visitor has turned on "reduce motion":
	 * style.css sets scroll-behavior) and moves keyboard focus to the logo, the page's first link.
	 */

	const backToTop = () => {
		const MIN_HEIGHT = 2400;
		const SCREENS = 1.5;
		const btn = $('[data-to-top]');
		if (!btn) return;

		const update = () => {
			const height = document.documentElement.scrollHeight;
			const long = height >= MIN_HEIGHT && height >= window.innerHeight * SCREENS;
			btn.classList.toggle('is-visible', long);
		};
		new ResizeObserver(update).observe(document.body);
		window.addEventListener('resize', update);

		btn.addEventListener('click', () => {
			window.scrollTo({ top: 0 });
			$('.site-nav_brand')?.focus({ preventScroll: true });
		});
	};
	backToTop();


	/* 12. Carousel --------------------------------------------------------
	 * A [data-carousel] element scrolls its list sideways (style.css sets the row and the snap
	 * points). Copies of the cards on both sides make the loop endless: whenever it comes to rest
	 * on a copy, it jumps without animation to the matching original. Every DELAY ms it moves on
	 * by one card, over SPEED ms, except while the mouse is over it, it has keyboard focus, it is
	 * out of view or the tab is hidden, and never with "reduce motion" on. Touch, trackpads, Shift
	 * + wheel and the arrow keys scroll it natively; a mouse can drag it. The copies are hidden from
	 * screen readers and the Tab key. A [data-carousel-progress] bar in the same container follows
	 * it at every frame: its orange part covers the cards in view (two pieces when they run past
	 * the last card into the first).
	 */

	const carousel = (root) => {
		const DELAY = 3000; // ms between moves
		const SPEED = 800; // ms a move takes
		const IDLE = 150; // ms without scrolling that count as coming to rest
		const DRAG_MIN = 30; // px a mouse drag must cover to move on a card when let go
		const list = $('ul', root);
		const cards = [...list.children];
		const count = cards.length;
		if (count < 2) return;
		const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

		const copy = (card) => {
			const el = card.cloneNode(true);
			el.setAttribute('aria-hidden', 'true');
			el.inert = true;
			return el;
		};
		list.prepend(...cards.map(copy));
		list.append(...cards.map(copy));
		const items = [...list.children];

		let pos = count; // the item at rest, starting on the first original
		let hovered = false;
		let focused = false;
		let visible = false;
		let touching = false;
		let drag = null; // { x, left } while a mouse drags
		let raf = 0;
		let timer = null;
		let idleTimer = null;

		const progress = $('[data-carousel-progress]', root.parentElement);
		const thumbs = progress ? $$('.carousel-progress_thumb', progress) : [];

		// Sizes that change only with the carousel's width: measure() runs at the start and on every
		// resize, rather than at every scroll frame
		let step = 0; // px from one card to the next; item i is at rest at scrollLeft = i * step
		let inView = 1; // whole cards in view
		const measure = () => {
			step = items[1].getBoundingClientRect().left - items[0].getBoundingClientRect().left;
			if (!progress) return;
			const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
			const width = root.clientWidth - parseFloat(getComputedStyle(root).paddingLeft) * 2;
			inView = Math.max(1, Math.floor((width + gap) / step + 0.05));
		};

		// Move the progress bar's orange part over the cards in view
		const updateProgress = () => {
			if (!progress) return;
			const at = (((root.scrollLeft / step - count) % count) + count) % count; // 0 … count, fractional mid-move
			thumbs[0].style.left = (at / count * 100) + '%';
			thumbs[0].style.width = (Math.min(inView, count - at) / count * 100) + '%';
			thumbs[1].style.width = (Math.max(0, at + inView - count) / count * 100) + '%';
		};

		const nearest = () => Math.round(root.scrollLeft / step);

		// At rest on a copy: jump to the matching original
		const normalize = () => {
			pos = nearest();
			if (pos < count) pos += count;
			else if (pos >= 2 * count) pos -= count;
			root.scrollLeft = pos * step;
		};

		const stop = () => {
			if (!raf) return;
			cancelAnimationFrame(raf);
			raf = 0;
			root.classList.remove('is-animating');
		};

		const play = () => {
			clearTimeout(timer);
			if (reduce.matches) return;
			timer = setTimeout(() => {
				if (hovered || focused || !visible || touching || drag || raf || document.hidden) play();
				else glideTo(nearest() + 1);
			}, DELAY);
		};

		// Come to rest: back onto the originals, end a drag, and wait for the next move
		const settle = () => {
			root.classList.remove('is-dragging');
			normalize();
			play();
		};

		// Glide to item i, easing in and out, then settle
		const glideTo = (i) => {
			stop();
			const from = root.scrollLeft;
			const to = i * step;
			if (reduce.matches || Math.abs(to - from) < 1) {
				root.scrollLeft = to;
				settle();
				return;
			}
			root.classList.add('is-animating');
			let start = null;
			const frame = (time) => {
				if (start === null) start = time;
				const t = Math.min((time - start) / SPEED, 1);
				const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
				root.scrollLeft = from + (to - from) * eased;
				if (t < 1) {
					raf = requestAnimationFrame(frame);
					return;
				}
				raf = 0;
				root.classList.remove('is-animating');
				settle();
			};
			raf = requestAnimationFrame(frame);
		};

		// Scrolled by hand (touch, trackpad, wheel, keys): settle once it stops
		const onScroll = () => {
			updateProgress();
			if (raf || drag) return;
			clearTimeout(idleTimer);
			idleTimer = setTimeout(() => { if (!touching) settle(); }, IDLE);
		};
		root.addEventListener('scroll', onScroll, { passive: true });

		// A hand on it stops a move in progress
		root.addEventListener('touchstart', () => { touching = true; stop(); }, { passive: true });
		const touchEnd = () => { touching = false; onScroll(); };
		root.addEventListener('touchend', touchEnd);
		root.addEventListener('touchcancel', touchEnd);
		root.addEventListener('wheel', stop, { passive: true });

		// Mouse drag; on letting go it glides to the next card in the drag's direction
		root.addEventListener('pointerdown', (e) => {
			if (e.pointerType !== 'mouse' || e.button !== 0) return;
			e.preventDefault(); // no text selection
			stop();
			drag = { x: e.clientX, left: root.scrollLeft };
			root.classList.add('is-dragging');
			root.setPointerCapture(e.pointerId);
		});
		root.addEventListener('pointermove', (e) => {
			if (drag) root.scrollLeft = drag.left - (e.clientX - drag.x);
		});
		const dragEnd = (e) => {
			if (!drag) return;
			const moved = e.clientX - drag.x;
			const at = root.scrollLeft / step;
			drag = null;
			if (moved < -DRAG_MIN) glideTo(Math.ceil(at));
			else if (moved > DRAG_MIN) glideTo(Math.floor(at));
			else glideTo(Math.round(at));
		};
		root.addEventListener('pointerup', dragEnd);
		root.addEventListener('pointercancel', dragEnd);

		// Paused while the mouse is over it or it has keyboard focus
		root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') hovered = true; });
		root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') hovered = false; });
		root.addEventListener('focusin', () => { focused = true; });
		root.addEventListener('focusout', () => { focused = false; });

		new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.5 }).observe(root);

		// A new width changes the cards' size: keep the same card in place
		new ResizeObserver(() => {
			stop();
			measure();
			root.scrollLeft = pos * step;
			updateProgress();
		}).observe(root);

		measure();
		root.scrollLeft = pos * step;
		updateProgress();
		play();
	};
	$$('[data-carousel]').forEach(carousel);


	/* 13. Folding cards ---------------------------------------------------
	 * Below md, style.css shows the cards of a [data-fold] list (the How section's) as small cards.
	 * Here they fold into an accordion: each card shows only its icon and title until tapped, and
	 * opening one closes the one open before. Each title becomes a button for the keyboard and
	 * screen readers; from md the titles are plain again and every card shows in full.
	 */

	const fold = (list, n) => {
		const phone = window.matchMedia('(width < 768px)');
		const cards = $$(':scope > li', list);
		const CHEVRON = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg>';

		const setOpen = (card, open) => {
			card.classList.toggle('is-open', open);
			$('.service-card_toggle', card)?.setAttribute('aria-expanded', open);
		};

		const apply = () => {
			list.classList.toggle('is-foldable', phone.matches);
			cards.forEach((card, i) => {
				const title = $('h3', card);
				const text = title.textContent;
				setOpen(card, false);
				if (!phone.matches) {
					title.textContent = text;
					return;
				}
				const p = $('p', card);
				p.id = p.id || `fold-${n}-${i}`;
				const btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'service-card_toggle';
				btn.setAttribute('aria-expanded', 'false');
				btn.setAttribute('aria-controls', p.id);
				btn.textContent = text;
				btn.insertAdjacentHTML('beforeend', CHEVRON);
				title.replaceChildren(btn);
			});
		};

		// A tap anywhere on a card toggles it (the button's own clicks bubble up here too)
		list.addEventListener('click', (e) => {
			const card = e.target.closest('li');
			if (!list.classList.contains('is-foldable') || !card) return;
			const open = !card.classList.contains('is-open');
			cards.forEach((c) => setOpen(c, c === card && open));
		});

		phone.addEventListener('change', apply);
		apply();
	};
	$$('[data-fold]').forEach(fold);


	/* 14. Photo lift ------------------------------------------------------
	 * Below md, style.css puts the contact band's photo under its text, the head level with the
	 * button. Where the paragraph above ([data-lift-clear]) ends in a short line, left of the head,
	 * that leaves a wide gap above the head, so the photo ([data-lift]) gets is-lifted, which
	 * style.css turns into half the gap. Where the line runs on above the head, the photo stays
	 * put. Re-checked whenever the text rewraps (a resize, the font loading).
	 */

	const lift = (photo) => {
		const HEAD_LEFT = 0.31; // where the head starts, as a share of the photo's width (cta.webp)
		const CLEAR = 12; // px the line must end left of the head
		const phone = window.matchMedia('(width < 768px)');
		const text = $('[data-lift-clear]', photo.parentElement);
		if (!text) return;

		const update = () => {
			const range = document.createRange();
			range.selectNodeContents(text);
			const lines = range.getClientRects();
			const last = lines[lines.length - 1];
			const box = photo.getBoundingClientRect();
			const fits = !!last && last.right <= box.left + box.width * HEAD_LEFT - CLEAR;
			photo.classList.toggle('is-lifted', phone.matches && fits);
		};
		new ResizeObserver(update).observe(text);
		phone.addEventListener('change', update);
		document.fonts?.ready.then(update);
	};
	$$('[data-lift]').forEach(lift);

})();
