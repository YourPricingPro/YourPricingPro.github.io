/*
 * Your Pricing Pro — design lab (next-gen branch only, not for release)
 *
 * A floating panel for trying other fonts, weights and spacing on every page. It only sets the
 * theme variables at the top of style.css (--font, --font-heading, --weight-shift-*, --size-*,
 * --density, --leading*), so with every option on "current" the page is exactly the live site. The choices
 * and whether the panel is hidden are remembered in localStorage across reloads and pages.
 *
 *   1. Options     fonts, weights, sizes, densities, profiles; the live site's values are marked "current"
 *   2. Settings    load, save, apply to the page
 *   3. Panel       markup and events
 */

(() => {

	'use strict';


	/* 1. Options --------------------------------------------------------- */

	// Poppins is self-hosted (style.css); the others load from Google Fonts when first picked.
	// `axis` is the weight range the family has, so weight shifts have real weights to land on.
	const FONTS = [
		{ name: 'Poppins', group: 'Sans-serif', current: true },
		{ name: 'Inter', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Manrope', group: 'Sans-serif', axis: 'wght@200..800' },
		{ name: 'DM Sans', group: 'Sans-serif', axis: 'wght@100..1000' },
		{ name: 'Plus Jakarta Sans', group: 'Sans-serif', axis: 'wght@200..800' },
		{ name: 'Outfit', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Figtree', group: 'Sans-serif', axis: 'wght@300..900' },
		{ name: 'Sora', group: 'Sans-serif', axis: 'wght@100..800' },
		{ name: 'Urbanist', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Work Sans', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Geist', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Albert Sans', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Onest', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Instrument Sans', group: 'Sans-serif', axis: 'wght@400..700' },
		{ name: 'IBM Plex Sans', group: 'Sans-serif', axis: 'wght@100..700' },
		{ name: 'Hanken Grotesk', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Space Grotesk', group: 'Sans-serif', axis: 'wght@300..700' },
		{ name: 'Jost', group: 'Sans-serif', axis: 'wght@100..900' },
		{ name: 'Rethink Sans', group: 'Sans-serif', axis: 'wght@400..800' },
		{ name: 'Fraunces', group: 'Serif', axis: 'wght@100..900' },
		{ name: 'Playfair Display', group: 'Serif', axis: 'wght@400..900' },
		{ name: 'Newsreader', group: 'Serif', axis: 'wght@200..800' },
		{ name: 'Source Serif 4', group: 'Serif', axis: 'wght@200..900' },
		{ name: 'Cormorant Garamond', group: 'Serif', axis: 'wght@300..700' },
		{ name: 'Instrument Serif', group: 'Serif (one weight)' },
		{ name: 'DM Serif Display', group: 'Serif (one weight)' },
	];

	// The weight picked is that of the section titles (600 today) and of body copy (400 today);
	// every other heading or label moves by the same step, so the hierarchy stays.
	const HEADING_WEIGHTS = [300, 400, 500, 600, 700, 800];
	const BODY_WEIGHTS = [300, 400, 500, 600];
	const HEADING_REF = 600;
	const BODY_REF = 400;

	// Sizes are those of the section titles (40px today, on desktop) and of body copy (16px);
	// every other heading or text size scales by the same factor
	const HEADING_SIZES = [28, 32, 36, 40, 44, 48, 56];
	const BODY_SIZES = [14, 15, 16, 17, 18, 20];
	const HEADING_SIZE_REF = 40;
	const BODY_SIZE_REF = 16;

	// d scales the space around and between blocks (padding inside cards and buttons by half as
	// much); body and heading line heights follow a little
	const DENSITIES = [
		{ id: 'compact', label: 'Compact', d: 0.6, leading: 1.6, leadingHeading: 1.3 },
		{ id: 'snug', label: 'Snug', d: 0.8, leading: 1.7, leadingHeading: 1.4 },
		{ id: 'current', label: 'Regular', d: 1, leading: 1.8, leadingHeading: 1.5, current: true },
		{ id: 'airy', label: 'Airy', d: 1.25, leading: 1.9, leadingHeading: 1.55 },
		{ id: 'spacious', label: 'Spacious', d: 1.5, leading: 2, leadingHeading: 1.6 },
	];

	const DEFAULTS = {
		headingFont: 'Poppins',
		bodyFont: 'Poppins',
		headingWeight: HEADING_REF,
		bodyWeight: BODY_REF,
		headingSize: HEADING_SIZE_REF,
		bodySize: BODY_SIZE_REF,
		density: 'current',
		hidden: false,
	};

	// Saved combinations, one button each under the panel's title. A profile sets every
	// drop-down; Reset still goes back to DEFAULTS, the live site.
	const PROFILES = [
		{ headingFont: 'Poppins', headingWeight: 600, headingSize: 36, bodyFont: 'Poppins', bodyWeight: 400, bodySize: 15, density: 'snug' },
		{ headingFont: 'Inter', headingWeight: 500, headingSize: 44, bodyFont: 'Figtree', bodyWeight: 300, bodySize: 17, density: 'snug' },
		{ headingFont: 'Albert Sans', headingWeight: 700, headingSize: 44, bodyFont: 'Albert Sans', bodyWeight: 400, bodySize: 17, density: 'snug' },
		{ headingFont: 'Rethink Sans', headingWeight: 700, headingSize: 44, bodyFont: 'Rethink Sans', bodyWeight: 400, bodySize: 17, density: 'snug' },
	];


	/* 2. Settings -------------------------------------------------------- */

	const KEY = 'ypp-design-lab';
	const root = document.documentElement;

	const load = () => {
		try {
			return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
		} catch {
			return { ...DEFAULTS };
		}
	};

	const save = (s) => {
		try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: not remembered */ }
	};

	const font = (name) => FONTS.find((f) => f.name === name) || FONTS[0];
	const stack = (f) => `"${f.name}", ${f.group.startsWith('Serif') ? 'Georgia, serif' : 'Arial, sans-serif'}`;

	// Adds the Google Fonts stylesheet for a family the first time it is picked
	const loadFont = (f) => {
		if (f.current) return;
		const id = 'lab-font-' + f.name.replace(/\W+/g, '-').toLowerCase();
		if (document.getElementById(id)) return;
		const link = document.createElement('link');
		link.id = id;
		link.rel = 'stylesheet';
		link.href = 'https://fonts.googleapis.com/css2?family=' + f.name.replace(/ /g, '+') + (f.axis ? ':' + f.axis : '') + '&display=swap';
		document.head.append(link);
	};

	// Sets the theme variables; a value equal to the live site's is removed instead, so "current"
	// is the stylesheet itself
	const apply = (s) => {
		const set = (prop, value, isCurrent) => isCurrent ? root.style.removeProperty(prop) : root.style.setProperty(prop, value);
		const heading = font(s.headingFont);
		const body = font(s.bodyFont);
		const density = DENSITIES.find((d) => d.id === s.density) || DENSITIES[2];
		const fontsCurrent = heading.current && body.current;

		loadFont(heading);
		loadFont(body);
		set('--font', stack(body), fontsCurrent);
		set('--font-heading', stack(heading), fontsCurrent);
		set('--weight-shift-heading', String(s.headingWeight - HEADING_REF), s.headingWeight === HEADING_REF);
		set('--weight-shift-body', String(s.bodyWeight - BODY_REF), s.bodyWeight === BODY_REF);
		set('--size-heading', String(s.headingSize / HEADING_SIZE_REF), s.headingSize === HEADING_SIZE_REF);
		set('--size-body', String(s.bodySize / BODY_SIZE_REF), s.bodySize === BODY_SIZE_REF);
		set('--density', String(density.d), density.current);
		set('--leading', String(density.leading), density.current);
		set('--leading-heading', String(density.leadingHeading), density.current);
	};


	/* 3. Panel ----------------------------------------------------------- */

	const mark = (label, isCurrent) => isCurrent ? `${label} (current)` : label;

	const fontOptions = () => {
		const groups = [...new Set(FONTS.map((f) => f.group))];
		return groups.map((g) => `<optgroup label="${g}">` +
			FONTS.filter((f) => f.group === g).map((f) => `<option value="${f.name}">${mark(f.name, f.current)}</option>`).join('') +
			'</optgroup>').join('');
	};

	const weightOptions = (list, ref) => list.map((w) => `<option value="${w}">${mark(w, w === ref)}</option>`).join('');

	const sizeOptions = (list, ref) => list.map((px) => `<option value="${px}">${mark(px + 'px', px === ref)}</option>`).join('');

	const densityOptions = () => DENSITIES.map((d) => `<option value="${d.id}">${mark(d.label, d.current)}</option>`).join('');

	const field = (label, key, options, hint = '') =>
		`<label class="lab_field"><span class="lab_label">${label}</span><select class="lab_select" data-lab-key="${key}">${options}</select>${hint ? `<span class="lab_hint">${hint}</span>` : ''}</label>`;

	const panel = document.createElement('div');
	panel.className = 'lab';
	panel.innerHTML = `
		<button class="lab_show" type="button" data-lab-show aria-controls="lab-panel" aria-expanded="false" title="Show the design lab">Aa</button>
		<section class="lab_panel" id="lab-panel" aria-label="Design lab">
			<header class="lab_head">
				<strong class="lab_title">Design lab</strong>
				<button class="lab_btn" type="button" data-lab-reset title="Back to the live site's settings">Reset</button>
				<button class="lab_btn lab_btn--icon" type="button" data-lab-hide aria-label="Hide the design lab" title="Hide">&times;</button>
			</header>
			<div class="lab_profiles" role="group" aria-label="Profiles">
				${PROFILES.map((_, i) => `<button class="lab_btn lab_profile" type="button" data-lab-profile="${i}" aria-pressed="false" title="Profile ${i + 1}">${i + 1}</button>`).join('')}
			</div>
			${field('Heading font', 'headingFont', fontOptions())}
			${field('Heading weight', 'headingWeight', weightOptions(HEADING_WEIGHTS, HEADING_REF), 'Section titles; other headings move by the same step')}
			${field('Heading size', 'headingSize', sizeOptions(HEADING_SIZES, HEADING_SIZE_REF), 'Section titles on desktop; other headings scale with them')}
			${field('Body font', 'bodyFont', fontOptions())}
			${field('Body weight', 'bodyWeight', weightOptions(BODY_WEIGHTS, BODY_REF), 'Copy; labels and buttons move by the same step')}
			${field('Body size', 'bodySize', sizeOptions(BODY_SIZES, BODY_SIZE_REF), 'Copy; labels, buttons and the footer scale with it')}
			${field('Density', 'density', densityOptions(), 'Spacing around and between blocks, and line height')}
		</section>`;

	let settings = load();
	const selects = [...panel.querySelectorAll('[data-lab-key]')];
	const showBtn = panel.querySelector('[data-lab-show]');
	const profileBtns = [...panel.querySelectorAll('[data-lab-profile]')];

	// A profile's button stays pressed while every setting matches it
	const matches = (profile) => Object.keys(profile).every((key) => settings[key] === profile[key]);

	const render = () => {
		selects.forEach((sel) => { sel.value = String(settings[sel.dataset.labKey]); });
		panel.classList.toggle('is-hidden', settings.hidden);
		showBtn.setAttribute('aria-expanded', String(!settings.hidden));
		profileBtns.forEach((btn) => {
			const on = matches(PROFILES[btn.dataset.labProfile]);
			btn.classList.toggle('is-active', on);
			btn.setAttribute('aria-pressed', String(on));
		});
	};

	const update = (changes) => {
		settings = { ...settings, ...changes };
		save(settings);
		apply(settings);
		render();
	};

	selects.forEach((sel) => sel.addEventListener('change', () => {
		const key = sel.dataset.labKey;
		update({ [key]: /(Weight|Size)$/.test(key) ? Number(sel.value) : sel.value });
	}));

	panel.querySelector('[data-lab-reset]').addEventListener('click', () => update({ ...DEFAULTS, hidden: false }));
	profileBtns.forEach((btn) => btn.addEventListener('click', () => update(PROFILES[btn.dataset.labProfile])));
	panel.querySelector('[data-lab-hide]').addEventListener('click', () => { update({ hidden: true }); showBtn.focus(); });
	showBtn.addEventListener('click', () => update({ hidden: false }));

	apply(settings);
	render();
	document.body.append(panel);

})();
