//#region src/param-table.ts
function e(e, t = {}) {
	return Object.entries(e).map(([e, n]) => {
		let r = n.type === "bool" ? {
			key: e,
			glslType: "bool",
			default: n.default,
			label: n.label
		} : {
			key: e,
			glslType: n.type,
			default: n.default,
			range: {
				min: n.min,
				max: n.max
			},
			label: n.label
		};
		return e in t ? {
			...r,
			display: t[e]
		} : r;
	});
}
var t = (e, t) => {
	let n = Math.min(e.max, Math.max(e.min, t));
	return e.type === "int" ? Math.round(n) : n;
};
function n(e, n) {
	let r = {};
	for (let [i, a] of Object.entries(e)) {
		let e = n[i];
		r[i] = a.type === "bool" ? typeof e == "boolean" ? e : a.default : t(a, typeof e == "number" && Number.isFinite(e) ? e : a.default);
	}
	return r;
}
function r(e) {
	return n(e, {});
}
function i(e, t) {
	let n = [];
	for (let r in e) n.push({
		key: r,
		glslType: e[r],
		default: t[r]
	});
	return n;
}
function a(e, n) {
	let r = { ...n };
	for (let [i, a] of Object.entries(n)) {
		let n = e[i];
		n && n.type !== "bool" && typeof a == "number" && (Number.isNaN(a) ? delete r[i] : r[i] = t(n, a));
	}
	return r;
}
var o = (e, t) => Object.fromEntries(Object.entries(t).map(([t, n]) => [`${e}.${t}`, n]));
function s(e, t) {
	let n = `${e}.`, r = {};
	for (let [e, i] of Object.entries(t)) e.startsWith(n) && (typeof i == "number" || typeof i == "boolean") && (r[e.slice(n.length)] = i);
	return r;
}
//#endregion
//#region src/agx/params.ts
var c = {
	look_lift: {
		type: "float",
		default: 0,
		min: -1,
		max: 1,
		label: "lift"
	},
	look_slope: {
		type: "float",
		default: 1,
		min: 0,
		max: 10,
		label: "slope"
	},
	look_brightness: {
		type: "float",
		default: 1,
		min: 0,
		max: 100,
		label: "brightness"
	},
	look_saturation: {
		type: "float",
		default: 1,
		min: 0,
		max: 10,
		label: "saturation"
	},
	look_original_hue_mix_ratio: {
		type: "float",
		default: .6,
		min: 0,
		max: 1,
		label: "preserve hue"
	},
	range_black_relative_ev: {
		type: "float",
		default: -10,
		min: -20,
		max: -.1,
		label: "black relative exposure"
	},
	range_white_relative_ev: {
		type: "float",
		default: 6.5,
		min: .1,
		max: 20,
		label: "white relative exposure"
	},
	dynamic_range_scaling: {
		type: "float",
		default: .1,
		min: -.5,
		max: 2,
		label: "dynamic range scaling"
	},
	curve_pivot_x: {
		type: "float",
		default: 10 / 16.5,
		min: 0,
		max: 1,
		label: "pivot relative exposure"
	},
	curve_pivot_y_linear_output: {
		type: "float",
		default: .18,
		min: 0,
		max: 1,
		label: "pivot target output"
	},
	curve_contrast_around_pivot: {
		type: "float",
		default: 3,
		min: .1,
		max: 10,
		label: "contrast"
	},
	curve_linear_ratio_below_pivot: {
		type: "float",
		default: 0,
		min: 0,
		max: 1,
		label: "toe start"
	},
	curve_linear_ratio_above_pivot: {
		type: "float",
		default: 0,
		min: 0,
		max: 1,
		label: "shoulder start"
	},
	curve_toe_power: {
		type: "float",
		default: 1.5,
		min: 0,
		max: 10,
		label: "toe power"
	},
	curve_shoulder_power: {
		type: "float",
		default: 3.3,
		min: 0,
		max: 10,
		label: "shoulder power"
	},
	curve_gamma: {
		type: "float",
		default: 2.2,
		min: .01,
		max: 100,
		label: "curve y gamma"
	},
	auto_gamma: {
		type: "bool",
		default: !1,
		label: "keep the pivot on the diagonal"
	},
	curve_target_display_black_ratio: {
		type: "float",
		default: 0,
		min: 0,
		max: .15,
		label: "target black"
	},
	curve_target_display_white_ratio: {
		type: "float",
		default: 1,
		min: .2,
		max: 1,
		label: "target white"
	},
	base_primaries: {
		type: "int",
		default: 2,
		min: 0,
		max: 5,
		label: "base primaries"
	},
	disable_primaries_adjustments: {
		type: "bool",
		default: !1,
		label: "disable adjustments"
	},
	red_inset: {
		type: "float",
		default: .29462451,
		min: 0,
		max: .99,
		label: "red attenuation"
	},
	red_rotation: {
		type: "float",
		default: .03540329,
		min: -.5236,
		max: .5236,
		label: "red rotation"
	},
	green_inset: {
		type: "float",
		default: .25861925,
		min: 0,
		max: .99,
		label: "green attenuation"
	},
	green_rotation: {
		type: "float",
		default: -.02108586,
		min: -.5236,
		max: .5236,
		label: "green rotation"
	},
	blue_inset: {
		type: "float",
		default: .14641371,
		min: 0,
		max: .99,
		label: "blue attenuation"
	},
	blue_rotation: {
		type: "float",
		default: -.06305724,
		min: -.5236,
		max: .5236,
		label: "blue rotation"
	},
	master_outset_ratio: {
		type: "float",
		default: 1,
		min: 0,
		max: 2,
		label: "master purity boost"
	},
	master_unrotation_ratio: {
		type: "float",
		default: 0,
		min: 0,
		max: 2,
		label: "master rotation reversal"
	},
	red_outset: {
		type: "float",
		default: .290776401758,
		min: 0,
		max: .99,
		label: "red purity boost"
	},
	red_unrotation: {
		type: "float",
		default: .03540329,
		min: -.5236,
		max: .5236,
		label: "red reverse rotation"
	},
	green_outset: {
		type: "float",
		default: .263155400753,
		min: 0,
		max: .99,
		label: "green purity boost"
	},
	green_unrotation: {
		type: "float",
		default: -.02108586,
		min: -.5236,
		max: .5236,
		label: "green reverse rotation"
	},
	blue_outset: {
		type: "float",
		default: .045810721815,
		min: 0,
		max: .99,
		label: "blue purity boost"
	},
	blue_unrotation: {
		type: "float",
		default: -.06305724,
		min: -.5236,
		max: .5236,
		label: "blue reverse rotation"
	},
	completely_reverse_primaries: {
		type: "bool",
		default: !1,
		label: "reverse all"
	}
}, l = r(c), u = [
	"export profile",
	"working profile",
	"Rec2020",
	"Display P3",
	"Adobe RGB (compatible)",
	"sRGB"
], d = 2.45, f = -9.55, p = Math.log(.1845) / Math.log(9.55 / 12), m = {
	grey_point_source: {
		type: "float",
		default: 18.45,
		min: 0,
		max: 100,
		label: "middle grey luminance"
	},
	black_point_source: {
		type: "float",
		default: f,
		min: -16,
		max: -.1,
		label: "black relative exposure"
	},
	white_point_source: {
		type: "float",
		default: d,
		min: .1,
		max: 16,
		label: "white relative exposure"
	},
	security_factor: {
		type: "float",
		default: 0,
		min: -50,
		max: 200,
		label: "dynamic range scaling"
	},
	grey_point_target: {
		type: "float",
		default: 18.45,
		min: 1,
		max: 50,
		label: "target middle grey"
	},
	black_point_target: {
		type: "float",
		default: .01517634,
		min: 0,
		max: 20,
		label: "target black luminance"
	},
	white_point_target: {
		type: "float",
		default: 100,
		min: 0,
		max: 1600,
		label: "target white luminance"
	},
	output_power: {
		type: "float",
		default: p,
		min: 1,
		max: 10,
		label: "hardness"
	},
	latitude: {
		type: "float",
		default: 10,
		min: .01,
		max: 99,
		label: "latitude"
	},
	contrast: {
		type: "float",
		default: 1.18,
		min: 0,
		max: 5,
		label: "contrast"
	},
	saturation: {
		type: "float",
		default: 0,
		min: -200,
		max: 200,
		label: "colour preservation"
	},
	balance: {
		type: "float",
		default: 0,
		min: -50,
		max: 50,
		label: "shadows ↔ highlights balance"
	},
	version: {
		type: "int",
		default: 7,
		min: 5,
		max: 9,
		label: "colour science"
	},
	auto_hardness: {
		type: "bool",
		default: !0,
		label: "auto adjust hardness"
	},
	custom_grey: {
		type: "bool",
		default: !1,
		label: "use custom middle-grey values"
	},
	shadows: {
		type: "int",
		default: 3,
		min: 0,
		max: 3,
		label: "contrast in shadows"
	},
	highlights: {
		type: "int",
		default: 3,
		min: 0,
		max: 3,
		label: "contrast in highlights"
	}
}, h = r(m), g = {
	5: "v8 (AgX, no bleach)",
	6: "v8 (AgX, low bleach)",
	7: "v8 (AgX, medium bleach)",
	8: "v8 (AgX, high bleach)",
	9: "v8 (AgX, extra bleach)"
}, _ = [
	"hard",
	"soft",
	"safe",
	"perceptual"
], v = .1845, y = {
	middle_grey_contrast: {
		type: "float",
		default: 1.5,
		min: .1,
		max: 10,
		label: "contrast"
	},
	contrast_skewness: {
		type: "float",
		default: 0,
		min: -1,
		max: 1,
		label: "skew"
	},
	display_white_target: {
		type: "float",
		default: 100,
		min: 20,
		max: 1600,
		label: "target white"
	},
	display_black_target: {
		type: "float",
		default: .0152,
		min: 0,
		max: 15,
		label: "target black"
	},
	color_processing: {
		type: "int",
		default: 0,
		min: 0,
		max: 1,
		label: "colour processing"
	},
	hue_preservation: {
		type: "float",
		default: 100,
		min: 0,
		max: 100,
		label: "preserve hue"
	},
	red_inset: {
		type: "float",
		default: 0,
		min: 0,
		max: .99,
		label: "red attenuation"
	},
	red_rotation: {
		type: "float",
		default: 0,
		min: -.4,
		max: .4,
		label: "red rotation"
	},
	green_inset: {
		type: "float",
		default: 0,
		min: 0,
		max: .99,
		label: "green attenuation"
	},
	green_rotation: {
		type: "float",
		default: 0,
		min: -.4,
		max: .4,
		label: "green rotation"
	},
	blue_inset: {
		type: "float",
		default: 0,
		min: 0,
		max: .99,
		label: "blue attenuation"
	},
	blue_rotation: {
		type: "float",
		default: 0,
		min: -.4,
		max: .4,
		label: "blue rotation"
	},
	purity: {
		type: "float",
		default: 0,
		min: 0,
		max: 1,
		label: "recover purity"
	},
	base_primaries: {
		type: "int",
		default: 1,
		min: 0,
		max: 4,
		label: "base primaries"
	}
}, b = r(y), x = ["per channel", "RGB ratio"], S = [
	"working profile",
	"Rec2020",
	"Display P3",
	"Adobe RGB (compatible)",
	"sRGB"
], C = 100, w = 180 / Math.PI;
function T(e, t, n, r, i, a, o = "", s = 1, c, l) {
	return {
		kind: "slider",
		key: e,
		label: t,
		tooltip: n,
		min: r,
		max: i,
		step: a,
		unit: o,
		scale: s,
		when: c,
		reset: l
	};
}
var E = T, D = T, O = T;
function k(e) {
	return /^[a-z][A-Z]/.test(e) ? e : e.charAt(0).toUpperCase() + e.slice(1);
}
var ee = {
	red: "yellow (+) or magenta (-)",
	green: "cyan (+) or yellow (-)",
	blue: "magenta (+) or cyan (-)"
};
function te(e, t) {
	return [
		"red",
		"green",
		"blue"
	].flatMap((n) => e === "before" ? [E(`${n}_inset`, `${k(n)} inset`, `Increase to desaturate ${n}s in highlights faster`, 0, 99, .1, "%", C, t, 0), E(`${n}_rotation`, `${k(n)} rotation`, `Shift the ${n} primary towards ${ee[n]}`, -30, 30, .1, "°", w, t, 0)] : [E(`${n}_outset`, `${k(n)} outset`, `Restore the purity of ${n}, mostly in midtones and shadows`, 0, 99, .1, "%", C, t, 0), E(`${n}_unrotation`, `${k(n)} reverse`, `Reverse the colour shift in ${n}s`, -30, 30, .1, "°", w, t, 0)]);
}
var ne = [
	1,
	2,
	3,
	4,
	5
].map((e) => [e, k(u[e])]), re = _.map((e, t) => [t, k(e)]), ie = [
	5,
	6,
	7,
	8,
	9
].map((e) => [e, k(g[e])]), ae = (e) => !e.disable_primaries_adjustments, A = (e) => !e.completely_reverse_primaries, j = [{
	value: "settings",
	label: "Settings",
	tooltip: "Main look and curve settings",
	sections: [
		{
			title: "Input exposure range",
			controls: [
				E("range_white_relative_ev", "White point", "Relative exposure above mid-grey (white point)", 1, 10, .01, "EV"),
				E("range_black_relative_ev", "Black point", "Relative exposure below mid-grey (black point)", -20, -1, .01, "EV"),
				E("dynamic_range_scaling", "Range scaling", "Symmetrically increase or decrease the computed dynamic range. Useful to give a safety margin to extreme luminances.", -50, 50, .1, "%", C),
				{
					kind: "action",
					id: "agxAutoTune",
					label: "Auto tune levels",
					tooltip: "Set black and white relative exposure from the image in view"
				},
				{
					kind: "action",
					id: "agxReadExposure",
					label: "Read exposure",
					tooltip: "Read exposure from the Exposure slider"
				}
			]
		},
		{
			title: "Basic curve parameters",
			controls: [
				{
					kind: "pivot",
					label: "Pivot",
					tooltip: "Set the pivot's input exposure in EV relative to mid-grey"
				},
				E("curve_pivot_y_linear_output", "Pivot output", "Darken or brighten the pivot (linear output power)", 0, 100, .1, "%", C),
				E("curve_contrast_around_pivot", "Contrast", "Slope of the linear section around the pivot", .1, 5, .01),
				E("curve_shoulder_power", "Shoulder", "Contrast in highlights\nHigher values keep the slope nearly constant for longer, at the cost of a more sudden drop near white", 1, 5, .01),
				E("curve_toe_power", "Toe", "Contrast in shadows\nHigher values keep the slope nearly constant for longer, at the cost of a more sudden drop near black", 1, 5, .01)
			]
		},
		{
			title: "Show curve",
			collapsed: !0,
			controls: [{ kind: "graph" }]
		},
		{
			title: "Advanced curve parameters",
			collapsed: !0,
			controls: [
				E("curve_linear_ratio_above_pivot", "Shoulder start", "Length to keep curve linear above the pivot. May clip highlights", 0, 100, .1, "%", C),
				E("curve_target_display_white_ratio", "Target white", "Max linear output power", 50, 100, .1, "%", C),
				E("curve_linear_ratio_below_pivot", "Toe start", "Length to keep curve linear below the pivot. May crush shadows", 0, 100, .1, "%", C),
				E("curve_target_display_black_ratio", "Target black", "Raise for a faded look", 0, 2.5, .01, "%", C),
				{
					kind: "toggle",
					key: "auto_gamma",
					label: "Keep the pivot on the diagonal",
					tooltip: "Adjusts the gamma automatically, trying to make sure the curve always remains S-shaped (given that contrast is high enough), so toe and shoulder controls remain effective."
				},
				E("curve_gamma", "Curve gamma", "Shifts the representation (but not the output power) of the pivot along the y axis of the curve. Immediate contrast around the pivot is not affected, but shadows and highlights are; you may have to counteract it with the contrast slider or with toe / shoulder controls.", 1, 5, .01, "", 1, (e) => !e.auto_gamma)
			]
		},
		{
			title: "Look",
			collapsed: !0,
			controls: [
				E("look_slope", "Slope", "Decrease or increase contrast and brightness", 0, 2, .01),
				E("look_lift", "Lift", "Deepen or lift shadows", -.5, .5, .01),
				E("look_brightness", "Brightness", "Increase or decrease brightness", 0, 2, .01),
				E("look_saturation", "Saturation", "Decrease or increase saturation", 0, 200, 1, "%", C),
				E("look_original_hue_mix_ratio", "Preserve hue", "Increase to bring hues closer to the original", 0, 100, .1, "%", C)
			]
		}
	]
}, {
	value: "primaries",
	label: "Primaries",
	tooltip: "Colour primaries adjustments",
	sections: [
		{
			title: "Base primaries",
			controls: [{
				kind: "select",
				key: "base_primaries",
				label: "Base primaries",
				tooltip: "Colour space primaries to use as the base for below adjustments. Follows the working space, linear Rec.709 (Rec.2020 on older version 1 edits).",
				options: ne
			}, {
				kind: "toggle",
				key: "disable_primaries_adjustments",
				label: "Disable adjustments",
				tooltip: "Disable purity adjustments and rotations, only applying the curve. Note that those adjustments are at the heart of AgX, without them the results are almost always going to be worse, especially with bright, saturated lights (e.g. LEDs). Mainly intended to be used for experimenting."
			}]
		},
		{
			title: "Before tone mapping",
			when: ae,
			controls: te("before")
		},
		{
			title: "After tone mapping",
			when: ae,
			controls: [
				{
					kind: "toggle",
					key: "completely_reverse_primaries",
					label: "Reverse all",
					tooltip: "Completely restore purity, undo all rotations, and hide the controls below. Uncheck to restore the previous state."
				},
				{
					kind: "action",
					id: "agxSetFromAbove",
					label: "Set from above",
					tooltip: "Set parameters to completely reverse primaries modifications, but allow subsequent editing",
					enabled: A
				},
				E("master_outset_ratio", "Master outset", "Overall purity boost", 0, 200, 1, "%", C, A, 1),
				E("master_unrotation_ratio", "Master reverse", "Overall unrotation ratio", 0, 200, 1, "%", C, A, 1),
				...te("after", A)
			]
		}
	]
}], oe = (e) => e.custom_grey, se = [
	{
		value: "scene",
		label: "Scene",
		tooltip: "The scene's exposure range",
		sections: [{
			title: "Scene",
			controls: [
				D("grey_point_source", "Middle grey", "Adjust to match the average luminance of the image's subject. The value entered here will then be remapped to 18.45%. Decrease the value to increase the overall brightness.", .1, 36, .01, "%", 1, oe),
				D("white_point_source", "White point", "Number of stops between middle grey and pure white. This is a reading a lightmeter would give you on the scene. Adjust so highlights clipping is avoided", 2, 8, .01, "EV"),
				D("black_point_source", "Black point", "Number of stops between middle grey and pure black. This is a reading a lightmeter would give you on the scene. Increase to get more contrast. Decrease to recover more details in low-lights.", -14, -3, .01, "EV"),
				D("security_factor", "Range scaling", "Symmetrically enlarge or shrink the computed dynamic range. Useful to give a safety margin to extreme luminances.", -50, 50, .1, "%"),
				{
					kind: "action",
					id: "filmicAutoTune",
					label: "Auto tune levels",
					tooltip: "Try to optimize the settings with some statistical assumptions. This will fit the luminance range inside the histogram bounds. Works better for landscapes and evenly-lit pictures but fails for high-keys, low-keys and high-ISO pictures. This is not an artificial intelligence, but a simple guess. Ensure you understand its assumptions before using it."
				}
			]
		}, {
			title: "Advanced",
			controls: [{
				kind: "toggle",
				key: "custom_grey",
				label: "Use custom middle-grey values",
				tooltip: "Enable to input custom middle-grey values. This is not recommended in general. Fix the global exposure with the Exposure slider instead. Disable to use standard 18.45 % middle grey."
			}]
		}]
	},
	{
		value: "look",
		label: "Look",
		tooltip: "The curve and the colour rendering",
		sections: [
			{
				title: "Tone mapping",
				controls: [
					D("contrast", "Contrast", "Slope of the linear part of the curve affects mostly the mid-tones", .5, 3, .01),
					D("output_power", "Hardness", "Equivalent to paper grade in analogue. Increase to make highlights brighter and less compressed. Decrease to mute highlights.", 1, 10, .01, "", 1, (e) => !e.auto_hardness),
					{
						kind: "direct",
						side: "shoulder",
						label: "Highlights",
						tooltip: "Distance between middle grey and the start of the highlights roll-off. 0% keeps the shoulder at middle grey, 100% pushes it to the point where the current slope would hit the output white level.",
						min: .1,
						max: 90,
						reset: 10
					},
					{
						kind: "direct",
						side: "toe",
						label: "Shadows",
						tooltip: "Distance between middle grey and the start of the shadows roll-off. 0% keeps the toe at middle grey, 100% pushes it to the point where the current slope would hit the output black level.",
						min: .1,
						max: 90,
						reset: 10
					},
					{
						kind: "select",
						key: "highlights",
						label: "Contrast in highlights",
						tooltip: "Shape of the highlights roll-off of the curve. Perceptual (default) is a generalized sigmoid derived from a perceptual appearance model: always smooth and monotonic. Hard/soft/safe are the legacy polynomial/rational segments; hard compresses highlights more, soft less.",
						options: re
					},
					{
						kind: "select",
						key: "shadows",
						label: "Contrast in shadows",
						tooltip: "Shape of the shadows roll-off of the curve. Perceptual (default) is a generalized sigmoid derived from a perceptual appearance model: always smooth and monotonic. Hard/soft/safe are the legacy polynomial/rational segments; hard compresses shadows more, soft less.",
						options: re
					},
					{ kind: "graph" }
				]
			},
			{
				title: "Colour mapping",
				controls: [D("saturation", "Preserve hue", "How much of the per-channel hue drift to keep. Saturation is not affected: valid diffuse colours (skin tones, product colours) keep their saturation and strongly compressed colours bleach, at any setting. -100% is pure AgX: full hue drift (the 'film' look). 0% (default) removes half the hue drift. +100% restores the original hues exactly.", -100, 100, .1, "%")]
			},
			{
				title: "Advanced",
				controls: [{
					kind: "select",
					key: "version",
					label: "Colour science",
					tooltip: "V8 tone maps each RGB channel separately in an inset rendering space: highlights bleach toward white and hues drift as tonal compression increases, with a parametric hue recovery on the Preserve hue slider.",
					options: ie
				}, {
					kind: "toggle",
					key: "auto_hardness",
					label: "Auto adjust hardness",
					tooltip: "Enable to auto-set the look hardness depending on the scene white and black points. This keeps the middle grey on the identity line and improves fast tuning. Disable if you want a manual control."
				}]
			}
		]
	},
	{
		value: "display",
		label: "Display",
		tooltip: "The output's black, grey and white",
		sections: [{
			title: "Display",
			controls: [
				D("black_point_target", "Target black", "Luminance of output pure black, this should be 0% except if you want a faded look", 0, 20, .01, "%"),
				D("grey_point_target", "Target grey", "Middle grey value of the target display or colour space. You should never touch that unless you know what you are doing.", 1, 50, .01, "%", 1, oe),
				D("white_point_target", "Target white", "Luminance of output pure white, this should be 100% except if you want a faded look", 0, 100, .01, "%")
			]
		}]
	}
], M = (e) => e.color_processing === 0, ce = [
	"red",
	"green",
	"blue"
].flatMap((e) => [O(`${e}_inset`, `${k(e)} inset`, `Attenuate the purity of the ${e} primary`, 0, 50, .1, "%", C), O(`${e}_rotation`, `${k(e)} rotation`, `Rotate the ${e} primary`, -22.9, 22.9, .1, "°", w)]), le = [{
	value: "settings",
	label: "Settings",
	tooltip: "The curve, the colour processing and the display targets",
	sections: [
		{
			title: "Curve",
			controls: [O("middle_grey_contrast", "Contrast", "Compression of the applied curve implicitly defines the supported input dynamic range", .7, 3, .01), O("contrast_skewness", "Skew", "Shift the compression towards shadows or highlights. Negative values increase contrast in shadows. Positive values increase contrast in highlights. The opposite end will see a reduction in contrast.", -1, 1, .01)]
		},
		{
			title: "Colour processing",
			controls: [{
				kind: "select",
				key: "color_processing",
				label: "Colour processing",
				tooltip: "Per channel tone maps red, green and blue apart, so bright colours bleach towards white; RGB ratio tone maps their average and keeps the ratios between them.",
				options: x.map((e, t) => [t, k(e)])
			}, O("hue_preservation", "Preserve hue", "Optional correction of the hue twist introduced by the per-channel processing method.", 0, 100, .1, "%", 1, M)]
		},
		{
			title: "Show curve",
			collapsed: !0,
			controls: [{ kind: "graph" }]
		},
		{
			title: "Display luminance",
			collapsed: !0,
			controls: [O("display_black_target", "Target black", "The black luminance of the target display or print. Can be used creatively for a faded look.", 0, 1, .01, "%"), O("display_white_target", "Target white", "The white luminance of the target display or print. Can be used creatively for a faded look or blowing out whites earlier.", 50, 100, .1, "%")]
		}
	]
}, {
	value: "primaries",
	label: "Primaries",
	tooltip: "Set custom primaries",
	when: M,
	sections: [{
		title: "Primaries",
		controls: [
			{
				kind: "select",
				key: "base_primaries",
				label: "Base primaries",
				tooltip: "Primaries to use as the base for below adjustments. Working profile follows the working space, linear Rec.709 (Rec.2020 on older version 1 edits).",
				options: S.map((e, t) => [t, k(e)])
			},
			...ce,
			O("purity", "Recover purity", "Recover some of the original purity after the inset", 0, 100, 1, "%", C)
		]
	}]
}], ue = (e) => (String(e).split(".")[1] ?? "").length;
function de(e) {
	let t = {};
	for (let n of e) for (let e of n.sections) for (let n of e.controls) n.kind === "slider" ? t[n.key] ??= {
		...n.scale !== 1 && { scale: n.scale },
		...n.unit !== "" && { unit: n.unit },
		decimals: ue(n.step)
	} : n.kind === "select" && (t[n.key] ??= { options: n.options.map(([e, t]) => ({
		value: e,
		label: t
	})) });
	return t;
}
var fe = {
	...de(j),
	base_primaries: { options: [[0, k(u[0])], ...ne].map(([e, t]) => ({
		value: e,
		label: t
	})) }
}, pe = de(se), me = de(le), N = (e, t, n) => Math.min(n, Math.max(t, e)), he = 1e-6;
function ge(e, t, n, r, i, a) {
	let o = i * Math.max(he, e - n), s = Math.max(he, t - r), c = Math.max(he, s ** +-a - o ** +-a);
	return Math.min(1e9, c ** (-1 / a));
}
function _e(e, t, n) {
	let r = e.slice(), i = t.slice();
	for (let e = 0; e < n; e++) {
		let t = e;
		for (let i = e + 1; i < n; i++) Math.abs(r[i * n + e]) > Math.abs(r[t * n + e]) && (t = i);
		if (t !== e) {
			for (let i = 0; i < n; i++) [r[e * n + i], r[t * n + i]] = [r[t * n + i], r[e * n + i]];
			[i[e], i[t]] = [i[t], i[e]];
		}
		for (let t = e + 1; t < n; t++) {
			let a = r[t * n + e] / r[e * n + e];
			for (let i = e; i < n; i++) r[t * n + i] -= a * r[e * n + i];
			i[t] -= a * i[e];
		}
	}
	for (let e = n - 1; e >= 0; e--) {
		let t = i[e];
		for (let a = e + 1; a < n; a++) t -= r[e * n + a] * i[a];
		i[e] = t / r[e * n + e];
	}
	return i;
}
//#endregion
//#region src/colour/mat3.ts
var ve = [
	1,
	0,
	0,
	0,
	1,
	0,
	0,
	0,
	1
];
function P(e, t) {
	let n = (n, r) => e[n * 3] * t[r] + e[n * 3 + 1] * t[3 + r] + e[n * 3 + 2] * t[6 + r];
	return [
		n(0, 0),
		n(0, 1),
		n(0, 2),
		n(1, 0),
		n(1, 1),
		n(1, 2),
		n(2, 0),
		n(2, 1),
		n(2, 2)
	];
}
function F(e, t) {
	return [
		e[0] * t[0] + e[1] * t[1] + e[2] * t[2],
		e[3] * t[0] + e[4] * t[1] + e[5] * t[2],
		e[6] * t[0] + e[7] * t[1] + e[8] * t[2]
	];
}
function I(e) {
	let [t, n, r, i, a, o, s, c, l] = e, u = a * l - o * c, d = -(i * l - o * s), f = i * c - a * s, p = t * u + n * d + r * f;
	return Math.abs(p) > 2 ** -52 * Math.hypot(t, n, r) * Math.hypot(i, a, o) * Math.hypot(s, c, l) ? [
		u / p,
		-(n * l - r * c) / p,
		(n * o - r * a) / p,
		d / p,
		(t * l - r * s) / p,
		-(t * o - r * i) / p,
		f / p,
		-(t * c - n * s) / p,
		(t * a - n * i) / p
	] : null;
}
function L(e) {
	let t = I(e);
	if (!t) throw Error("singular colour matrix");
	return t;
}
var ye = (e) => [
	e[0],
	0,
	0,
	0,
	e[1],
	0,
	0,
	0,
	e[2]
], be = (e, t, n) => [
	e[0],
	t[0],
	n[0],
	e[1],
	t[1],
	n[1],
	e[2],
	t[2],
	n[2]
], xe = (e, t) => [
	e[t],
	e[3 + t],
	e[6 + t]
], Se = (e, t) => [
	e[t * 3],
	e[t * 3 + 1],
	e[t * 3 + 2]
], Ce = (e, t) => [
	e[0] * t,
	e[1] * t,
	e[2] * t
], R = (e) => [
	e[0],
	e[3],
	e[6],
	e[1],
	e[4],
	e[7],
	e[2],
	e[5],
	e[8]
], we = {
	x: .31271,
	y: .32902
}, Te = [
	.9642,
	1,
	.8249
], Ee = [
	.8951,
	.2664,
	-.1614,
	-.7502,
	1.7135,
	.0367,
	.0389,
	-.0685,
	1.0296
], De = (e) => [
	e.x / e.y,
	1,
	(1 - e.x - e.y) / e.y
];
function Oe(e) {
	let t = e[0] + e[1] + e[2];
	return {
		x: e[0] / t,
		y: e[1] / t
	};
}
function ke(e, t) {
	let n = be(De(e[0]), De(e[1]), De(e[2]));
	return P(n, ye(F(L(n), t)));
}
function Ae(e, t) {
	let n = F(Ee, e), r = F(Ee, t);
	return P(P(L(Ee), ye([
		r[0] / n[0],
		r[1] / n[1],
		r[2] / n[2]
	])), Ee);
}
function je(e) {
	let t = De(we), n = P(Ae(t, Te), ke(e, t));
	return {
		toXyz: n,
		fromXyz: L(n),
		primaries: [
			Oe(xe(n, 0)),
			Oe(xe(n, 1)),
			Oe(xe(n, 2))
		],
		white: Oe(Te)
	};
}
var z = je([
	{
		x: .708,
		y: .292
	},
	{
		x: .17,
		y: .797
	},
	{
		x: .131,
		y: .046
	}
]), Me = je([
	{
		x: .68,
		y: .32
	},
	{
		x: .265,
		y: .69
	},
	{
		x: .15,
		y: .06
	}
]), Ne = je([
	{
		x: .64,
		y: .33
	},
	{
		x: .21,
		y: .71
	},
	{
		x: .15,
		y: .06
	}
]), B = je([
	{
		x: .64,
		y: .33
	},
	{
		x: .3,
		y: .6
	},
	{
		x: .15,
		y: .06
	}
]), Pe = P(z.fromXyz, B.toXyz), Fe = L(Pe), V = 1e-6, Ie = 2.2, Le = 1e9, Re = 34028234663852886e22, ze = 1.1920928955078125e-7, H = [
	0,
	0,
	0
], Be = (e, t, n) => Math.min(Le, t / e ** +n), Ve = (e, t) => N(e.curve_pivot_y_linear_output, e.curve_target_display_black_ratio, e.curve_target_display_white_ratio) ** (1 / t);
function He(e) {
	let t = e.range_black_relative_ev, n = e.range_white_relative_ev - t, r = N(e.curve_pivot_x, V, .999999), i = Math.log2(e.curve_pivot_y_linear_output) / Math.log2(r), a = e.auto_gamma && i > 0 && Number.isFinite(i) ? i : e.curve_gamma, o = Ve(e, a), s = e.curve_contrast_around_pivot * (n / 16.5) / (a * Math.max(V, o) ** (a - 1) / (Ie * Math.max(V, Ve(e, Ie)) ** 1.2000000000000002)), c = e.curve_target_display_black_ratio ** (1 / a), l = Math.max(.01, e.curve_toe_power), u = (o - c) * e.curve_linear_ratio_below_pivot, d = Math.max(V, r - u / s), f = o - s * (r - d), p = -ge(1, 1 - c, 1 - d, 1 - f, s, l), m = Math.max(V, f - c), h = s * d / m, g = e.curve_target_display_white_ratio ** (1 / a), _ = (g - o) * e.curve_linear_ratio_above_pivot, v = Math.min(.999999, r + _ / s), y = o + s * (v - r), b = Math.max(.01, e.curve_shoulder_power), x = Math.max(V, g - y), S = s * (1 - v) / x, C = e.look_brightness, w = e.look_slope / (1 + e.look_lift);
	return {
		blackEv: t,
		rangeEv: n,
		gamma: a,
		pivotX: r,
		pivotY: o,
		slope: s,
		intercept: f - s * d,
		targetBlack: c,
		targetWhite: g,
		toeTx: d,
		toeTy: f,
		toeScale: p,
		toePower: l,
		needConvexToe: m / d > s,
		toeFallbackPower: h,
		toeFallbackCoeff: Be(d, m, h),
		shTx: v,
		shTy: y,
		shScale: ge(1, g, v, y, s, b),
		shPower: b,
		needConcaveShoulder: x / (1 - v) > s,
		shFallbackPower: S,
		shFallbackCoeff: Be(1 - v, x, S),
		lookPower: C < 1 ? 1 / Math.sqrt(Math.max(C, V)) : 1 / C,
		lookTuned: e.look_slope !== 1 || C !== 1 || e.look_lift !== 0 || e.look_saturation !== 1,
		restoreHue: e.look_original_hue_mix_ratio !== 0,
		lookM: w,
		lookB: e.look_lift * w
	};
}
function Ue(e, t) {
	return e === 3 ? Me : e === 4 ? Ne : e === 5 ? B : e === 2 ? z : (t ?? 1) >= 2 ? B : z;
}
function We(e, t, n) {
	let r = e.white.x, i = e.white.y, a = r + t, o = i + n, s = Re;
	for (let t = 0; t < 3; t++) {
		let n = e.primaries[t], c = e.primaries[(t + 1) % 3], l = (r - a) * (n.y - c.y) - (n.x - c.x) * (i - o);
		if (l === 0) continue;
		let u = ((r - n.x) * (n.y - c.y) - (n.x - c.x) * (i - n.y)) / l;
		u >= 0 && u < s && (s = u);
	}
	return s;
}
function U(e, t, n, r) {
	let i = Math.atan2(e.primaries[r].y - e.white.y, e.primaries[r].x - e.white.x) + n, a = Math.cos(i), o = Math.sin(i), s = We(e, a, o);
	return {
		x: e.white.x + t * s * a,
		y: e.white.y + t * s * o
	};
}
var Ge = (e) => e < ze && e >= 0 ? ze : e < 0 && e > -1.1920928955078125e-7 ? -1.1920928955078125e-7 : e;
function Ke(e, t) {
	let n = (e) => {
		let t = Ge(e.y);
		return [
			e.x / t,
			1,
			(1 - e.x - t) / t
		];
	}, r = be(n(e[0]), n(e[1]), n(e[2])), i = I(r);
	return i && P(r, ye(F(i, n(t))));
}
function qe(e) {
	let t = {
		masterOutset: e.master_outset_ratio,
		masterUnrotation: e.master_unrotation_ratio
	};
	if (e.disable_primaries_adjustments) return {
		inset: H,
		rotation: H,
		outset: H,
		unrotation: H,
		...t
	};
	let n = [
		e.red_inset,
		e.green_inset,
		e.blue_inset
	], r = [
		e.red_rotation,
		e.green_rotation,
		e.blue_rotation
	];
	return e.completely_reverse_primaries ? {
		inset: n,
		rotation: r,
		outset: n,
		unrotation: r,
		masterOutset: 1,
		masterUnrotation: 1
	} : {
		inset: n,
		rotation: r,
		outset: [
			e.red_outset,
			e.green_outset,
			e.blue_outset
		],
		unrotation: [
			e.red_unrotation,
			e.green_unrotation,
			e.blue_unrotation
		],
		...t
	};
}
var Je = {
	inset: H,
	rotation: H,
	outset: H,
	unrotation: H,
	masterOutset: 1,
	masterUnrotation: 1
};
function Ye(e, t) {
	let n = P(e.fromXyz, B.toXyz), r = (t, n) => Ke([
		U(e, t(0), n(0), 0),
		U(e, t(1), n(1), 1),
		U(e, t(2), n(2), 2)
	], e.white), i = r((e) => 1 - t.inset[e], (e) => t.rotation[e]), a = r((e) => 1 - t.masterOutset * t.outset[e], (e) => t.masterUnrotation * t.unrotation[e]), o = a && I(P(e.fromXyz, a));
	return !i || !o ? null : {
		pipeToBase: n,
		baseToRendering: P(e.fromXyz, i),
		renderingToPipe: P(L(n), o),
		renderingToXyz: i
	};
}
function Xe(e, t) {
	let n = Ue(e.base_primaries, t), r = Ye(n, qe(e)) ?? Ye(n, Je);
	if (!r) throw Error("singular colour matrix");
	return r;
}
var Ze = {
	agxPipeToBase: "mat3",
	agxBaseToRendering: "mat3",
	agxRenderingToPipe: "mat3",
	agxLumaY: "vec3",
	agxPipeToBaseV1: "mat3",
	agxBaseToRenderingV1: "mat3",
	agxRenderingToPipeV1: "mat3",
	agxLumaYV1: "vec3",
	agxRange: "vec4",
	agxToe: "vec4",
	agxShoulder: "vec4",
	agxCurveC: "vec4",
	agxToeFallback: "vec4",
	agxShFallback: "vec4",
	agxLook: "vec4",
	agxHue: "vec2"
}, Qe = (e) => +!!e;
function $e(e) {
	let t = He(e), n = Xe(e, 2), r = Xe(e, 1);
	return {
		agxPipeToBase: R(n.pipeToBase),
		agxBaseToRendering: R(n.baseToRendering),
		agxRenderingToPipe: R(n.renderingToPipe),
		agxLumaY: [...Se(n.renderingToXyz, 1)],
		agxPipeToBaseV1: R(r.pipeToBase),
		agxBaseToRenderingV1: R(r.baseToRendering),
		agxRenderingToPipeV1: R(r.renderingToPipe),
		agxLumaYV1: [...Se(r.renderingToXyz, 1)],
		agxRange: [
			t.blackEv,
			t.rangeEv,
			t.gamma,
			Qe(t.lookTuned)
		],
		agxToe: [
			t.toeTx,
			t.toeTy,
			t.toeScale,
			t.toePower
		],
		agxShoulder: [
			t.shTx,
			t.shTy,
			t.shScale,
			t.shPower
		],
		agxCurveC: [
			t.slope,
			t.intercept,
			t.targetBlack,
			t.targetWhite
		],
		agxToeFallback: [
			Qe(t.needConvexToe),
			t.toeFallbackCoeff,
			t.toeFallbackPower,
			0
		],
		agxShFallback: [
			Qe(t.needConcaveShoulder),
			t.shFallbackCoeff,
			t.shFallbackPower,
			0
		],
		agxLook: [
			t.lookM,
			t.lookB,
			t.lookPower,
			e.look_saturation
		],
		agxHue: [Qe(t.restoreHue), e.look_original_hue_mix_ratio]
	};
}
//#endregion
//#region src/glsl/common.ts
function et(e) {
	let t = e.toPrecision(10);
	return /[.e]/.test(t) ? t : `${t}.0`;
}
var tt = (e) => `vec3(${e.map(et).join(", ")})`, W = (e) => `mat3(${R(e).map(et).join(", ")})`, nt = "vec3 ptmEncode(vec3 x) {\n  vec3 a = abs(x);\n  vec3 e = mix(a * 12.92, 1.055 * pow(a, vec3(1.0 / 2.4)) - 0.055, greaterThanEqual(a, vec3(0.0031308)));\n  return sign(x) * e;\n}", rt = "vec3 ptmSanitise(vec3 c) {\n  return vec3(\n    isnan(c.r) ? 0.0 : clamp(c.r, -1.0e6, 1.0e6),\n    isnan(c.g) ? 0.0 : clamp(c.g, -1.0e6, 1.0e6),\n    isnan(c.b) ? 0.0 : clamp(c.b, -1.0e6, 1.0e6));\n}";
function it(e, t) {
	return `vec3 ${e}(vec3 p) {
  vec3 k = ${tt(t)};
  float inputY = dot(p, k);
  float mx = max(p.r, max(p.g, p.b));
  vec3 opp = vec3(mx) - p;
  float yComp = max(opp.r, max(opp.g, opp.b)) - dot(opp, k) + inputY;
  float offset = max(-min(p.r, min(p.g, p.b)), 0.0);
  vec3 q = p + offset;
  float mq = max(q.r, max(q.g, q.b));
  vec3 oppQ = vec3(mq) - q;
  float yNew = max(oppQ.r, max(oppQ.g, oppQ.b)) - dot(oppQ, k) + dot(q, k);
  float ratio = (yNew > yComp && yNew > 1.0e-6) ? yComp / yNew : 1.0;
  return ratio * q;
}`;
}
function at(e) {
	let t = Math.abs(e), n = t < .0031308 ? t * 12.92 : 1.055 * t ** (1 / 2.4) - .055;
	return Math.sign(e) * n;
}
//#endregion
//#region src/agx/glsl.ts
var ot = `${rt}
${nt}
${it("agxCompress", [
	.2658180370250449,
	.59846986045365,
	.1357121025213052
])}
bool agxV2() {
  bool v2 = false;
#ifdef SL_PROCESS_VERSION
#if SL_PROCESS_VERSION >= 2
  v2 = true;
#endif
#endif
  return v2;
}
float agxSigmoid(float u, float p) {
  return u / pow(1.0 + pow(u, p), 1.0 / p);
}
float agxCurve(float x) {
  float y;
  if (x < agxToe.x) {
    if (agxToeFallback.x > 0.5) {
      y = x < 0.0 ? agxCurveC.z : agxCurveC.z + max(0.0, agxToeFallback.y * pow(x, agxToeFallback.z));
    } else {
      y = agxToe.z * agxSigmoid(agxCurveC.x * (x - agxToe.x) / agxToe.z, agxToe.w) + agxToe.y;
    }
  } else if (x <= agxShoulder.x) {
    y = agxCurveC.x * x + agxCurveC.y;
  } else {
    if (agxShFallback.x > 0.5) {
      y = x >= 1.0 ? agxCurveC.w : agxCurveC.w - max(0.0, agxShFallback.y * pow(1.0 - x, agxShFallback.z));
    } else {
      y = agxShoulder.z * agxSigmoid(agxCurveC.x * (x - agxShoulder.x) / agxShoulder.z, agxShoulder.w) + agxShoulder.y;
    }
  }
  return y >= agxCurveC.z ? min(y, agxCurveC.w) : agxCurveC.z;
}
float agxHueOf(vec3 c, float mx, float delta) {
  float h;
  if (c.r == mx) h = (c.g - c.b) / delta;
  else if (c.g == mx) h = 2.0 + (c.b - c.r) / delta;
  else h = 4.0 + (c.r - c.g) / delta;
  h = h / 6.0;
  return h - floor(h);
}
vec3 agxToHsv(vec3 c) {
  float mn = min(c.r, min(c.g, c.b));
  float mx = max(c.r, max(c.g, c.b));
  float delta = mx - mn;
  if (abs(mx) > 1.0e-6 && abs(delta) > 1.0e-6) return vec3(agxHueOf(c, mx, delta), delta / mx, mx);
  return vec3(0.0, 0.0, mx);
}
vec3 agxFromHsv(vec3 hsv) {
  float chroma = hsv.y * hsv.z;
  float mn = hsv.z - chroma;
  float h = hsv.x * 6.0;
  float i = floor(h);
  float fc = (h - i) * chroma;
  float top = chroma + mn;
  float inc = fc + mn;
  float dec = top - fc;
  if (i == 0.0) return vec3(top, inc, mn);
  if (i == 1.0) return vec3(dec, top, mn);
  if (i == 2.0) return vec3(mn, top, inc);
  if (i == 3.0) return vec3(mn, dec, top);
  if (i == 4.0) return vec3(inc, mn, top);
  return vec3(top, mn, dec);
}
float agxLogEncode(float v) {
  return clamp((log2(max(1.0e-6, v / 0.18)) - agxRange.x) / agxRange.y, 0.0, 1.0);
}
vec3 agxToneMap(vec3 r) {
  float hBefore = agxHue.x > 0.5 ? agxToHsv(r).x : 0.0;
  vec3 t = vec3(agxCurve(agxLogEncode(r.r)), agxCurve(agxLogEncode(r.g)), agxCurve(agxLogEncode(r.b)));
  if (agxRange.w > 0.5) {
    vec3 v = agxLook.x * t + agxLook.y;
    t = vec3(
      v.r > 0.0 ? pow(v.r, agxLook.z) : v.r,
      v.g > 0.0 ? pow(v.g, agxLook.z) : v.g,
      v.b > 0.0 ? pow(v.b, agxLook.z) : v.b);
    float luma = dot(agxV2() ? agxLumaY : agxLumaYV1, t);
    t = luma + agxLook.w * (t - luma);
  }
  t = pow(max(t, vec3(0.0)), vec3(agxRange.z));
  if (agxHue.x > 0.5) {
    vec3 hsv = agxToHsv(t);
    float d = hsv.x - hBefore;
    float h = (1.0 - agxHue.y) * (d - roundEven(d)) + hBefore;
    hsv.x = h - floor(h);
    return agxFromHsv(hsv);
  }
  return t;
}`, st = "vec3 pipelineToDisplay(vec3 lin) {\n  bool v2 = agxV2();\n  vec3 base = agxCompress((v2 ? agxPipeToBase : agxPipeToBaseV1) * ptmSanitise(lin));\n  vec3 r = agxToneMap((v2 ? agxBaseToRendering : agxBaseToRenderingV1) * base);\n  return ptmEncode((v2 ? agxRenderingToPipe : agxRenderingToPipeV1) * r);\n}", ct = "parametric-tonemappers.agx", lt = $e(l);
function ut() {
	return {
		id: ct,
		name: "AgX (parametric)",
		description: "AgX: a log encoding over a white and black exposure range, a contrast curve with tunable toe and shoulder, and primaries rotated and attenuated around it so bright colours bleach to white.",
		glsl: st,
		helpers: ot,
		skipBaseCurve: !0,
		skipToneShoulder: !0,
		params: e(c, fe),
		derive: {
			uniforms: i(Ze, lt),
			fn: (e) => $e(n(c, e))
		}
	};
}
//#endregion
//#region src/colour/yrg.ts
var dt = [
	.989466254,
	-.0400304626,
	.0440530317,
	-.00540518733,
	1.00666069,
	-.00175551955,
	-.000403920992,
	.015076803,
	1.30210211
], ft = [
	1.01085433,
	.0407086103,
	-.0341445825,
	.00542814201,
	.993581926,
	.00115592039,
	.000250722468,
	-.0114918759,
	.767964947
], pt = [
	.257085,
	.859943,
	-.031061,
	-.394427,
	1.1758,
	.106423,
	.064856,
	-.07625,
	.559067
], mt = [
	1.80794659,
	-1.2997166,
	.34785879,
	.6178396,
	.39595453,
	-.04104687,
	-.1254696,
	.20478038,
	1.74274183
], ht = [
	.95,
	.38,
	0,
	.05,
	.62,
	.03,
	0,
	0,
	.97
], gt = [
	1.0877193,
	-.66666667,
	.02061856,
	-.0877193,
	1.66666667,
	-.05154639,
	0,
	0,
	1.03092784
];
function _t(e) {
	let t = .68990272 * e[0] + .34832189 * e[1], n = e[0] + e[1] + e[2], r = F(gt, n === 0 ? [
		0,
		0,
		0
	] : [
		e[0] / n,
		e[1] / n,
		e[2] / n
	]);
	return [
		t,
		r[0],
		r[1]
	];
}
function vt(e) {
	let t = F(ht, [
		e[1],
		e[2],
		1 - e[1] - e[2]
	]), n = .68990272 * t[0] + .34832189 * t[1], r = n === 0 ? 0 : e[0] / n;
	return [
		t[0] * r,
		t[1] * r,
		t[2] * r
	];
}
var yt = (e) => _t(F(pt, F(dt, e))), bt = (e) => F(ft, F(mt, vt(e))), xt = .01, St = 1.5, G = (e, t, n) => e > n ? n : e < t ? t : e;
function Ct(e) {
	return e.auto_hardness ? Math.log(e.grey_point_target / 100) / Math.log(-e.black_point_source / (e.white_point_source - e.black_point_source)) : e.output_power;
}
function wt(e, t) {
	let n = e.custom_grey ? (G(e.grey_point_target, e.black_point_target, e.white_point_target) / 100) ** (1 / t) : .1845 ** (1 / t), r = e.white_point_source - e.black_point_source, i = Math.abs(e.black_point_source) / r, a = (G(e.black_point_target, 0, e.grey_point_target) / 100) ** (1 / t), o = (Math.max(e.white_point_target, e.grey_point_target) / 100) ** (1 / t), s = e.contrast * r / 8, c = Math.max(1, (o - n) / (1 - i), (n - a) / i) + xt, l = G(s / (t * n ** (t - 1)), c, 100), u = n - l * i, d = xt * (o - a);
	return {
		greyDisplay: n,
		blackDisplay: a,
		whiteDisplay: o,
		greyLog: i,
		contrast: l,
		intercept: u,
		xmin: (a + d - u) / l,
		xmax: (o - d - u) / l
	};
}
function Tt(e, t) {
	let { greyDisplay: n, blackDisplay: r, whiteDisplay: i, greyLog: a, contrast: o, intercept: s, xmin: c, xmax: l } = wt(e, t), u = G(e.latitude, 0, 100) / 100, d = G(e.balance, -50, 50) / 100, f = (1 - u) * a + u * c, p = (1 - u) * a + u * l, m = d > 0 ? 2 * d * (p - a) : 2 * d * (a - f);
	f = Math.max(f - m, c), p = Math.min(p - m, l);
	let h = f * o + s, g = p * o + s, _ = [
		0,
		f,
		a,
		p,
		1
	], v = [
		r,
		h,
		n,
		g,
		i
	], y = [
		0,
		0,
		v[1] - o * _[1]
	], b = [
		0,
		0,
		o
	], x = [
		0,
		0,
		0
	], S = [
		0,
		0,
		0
	], C = [
		0,
		0,
		0
	];
	(e.shadows === 3 || e.highlights === 3) && (x[2] = v[0], S[2] = v[4]);
	let w = _[1];
	if (e.shadows === 3) {
		let e = Math.max(1e-6, _[1]), t = Math.max(1e-6, v[1] - v[0]);
		y[0] = -ge(1, 1 - v[0], 1 - _[1], 1 - v[1], o, St), b[0] = St, S[0] = o * e / t, x[0] = t / e ** +S[0], C[0] = +(t / e > o);
	} else if (e.shadows === 0) {
		let [e, t, n, r, i] = _e([
			0,
			0,
			0,
			0,
			1,
			0,
			0,
			0,
			1,
			0,
			w ** 4,
			w ** 3,
			w ** 2,
			w,
			1,
			4 * w ** 3,
			3 * w ** 2,
			2 * w,
			1,
			0,
			12 * w ** 2,
			6 * w,
			2,
			0,
			0
		], [
			v[0],
			0,
			v[1],
			o,
			0
		], 5);
		[y[0], b[0], x[0], S[0], C[0]] = [
			i,
			r,
			n,
			t,
			e
		];
	} else if (e.shadows === 1) {
		let [e, t, n, r] = _e([
			0,
			0,
			0,
			1,
			w ** 3,
			w ** 2,
			w,
			1,
			3 * w ** 2,
			2 * w,
			1,
			0,
			6 * w,
			2,
			0,
			0
		], [
			v[0],
			v[1],
			o,
			0
		], 4);
		[y[0], b[0], x[0], S[0], C[0]] = [
			r,
			n,
			t,
			e,
			0
		];
	} else [y[0], b[0], x[0]] = Et(_[1] - _[0], v[1] - v[0], o), S[0] = h;
	let T = _[3];
	if (e.highlights === 3) {
		let e = Math.max(1e-6, 1 - _[3]), t = Math.max(1e-6, v[4] - v[3]);
		S[1] = o * e / t, x[1] = t / e ** +S[1], C[1] = 1;
	} else if (e.highlights === 1) {
		let [e, t, n, r] = _e([
			1,
			1,
			1,
			1,
			T ** 3,
			T ** 2,
			T,
			1,
			3 * T ** 2,
			2 * T,
			1,
			0,
			6 * T,
			2,
			0,
			0
		], [
			v[4],
			v[3],
			o,
			0
		], 4);
		[y[1], b[1], x[1], S[1], C[1]] = [
			r,
			n,
			t,
			e,
			0
		];
	} else if (e.highlights === 0) {
		let [e, t, n, r, i] = _e([
			1,
			1,
			1,
			1,
			1,
			4,
			3,
			2,
			1,
			0,
			T ** 4,
			T ** 3,
			T ** 2,
			T,
			1,
			4 * T ** 3,
			3 * T ** 2,
			2 * T,
			1,
			0,
			12 * T ** 2,
			6 * T,
			2,
			0,
			0
		], [
			v[4],
			0,
			v[3],
			o,
			0
		], 5);
		[y[1], b[1], x[1], S[1], C[1]] = [
			i,
			r,
			n,
			t,
			e
		];
	} else [y[1], b[1], x[1]] = Et(_[4] - _[3], v[4] - v[3], o), S[1] = g;
	return {
		x: _,
		y: v,
		M1: y,
		M2: b,
		M3: x,
		M4: S,
		M5: C,
		latitudeMin: _[1],
		latitudeMax: _[3],
		contrast: o,
		greyDisplay: n,
		intercept: s
	};
}
function Et(e, t, n) {
	let r = n / (2 * t) + (Math.sqrt((e * n / t + 1) ** 2 - 4) - 1) / (2 * e), i = t / n * (r * e * e + e) / (r * e * e + e - t / n);
	return [
		i * n,
		r,
		i
	];
}
var Dt = {
	5: {
		inset: [
			.5991055,
			.6,
			.3300009
		],
		rotation: [
			.0571015,
			.1999891,
			.088611
		],
		outset: [
			.761433,
			.752267,
			.465293
		],
		outsetRotation: [
			-.0034297,
			.1952448,
			-.0480109
		]
	},
	6: {
		inset: [
			.6410825,
			.689811,
			.3194529
		],
		rotation: [
			.0405734,
			.1631286,
			.0350584
		],
		outset: [
			.784757,
			.789387,
			.445403
		],
		outsetRotation: [
			-.0057845,
			.1593207,
			-.0592955
		]
	},
	7: {
		inset: [
			.650954,
			.7488775,
			.3517703
		],
		rotation: [
			.0278602,
			.1214671,
			-.0228829
		],
		outset: [
			.793082,
			.815169,
			.460318
		],
		outsetRotation: [
			-.0053781,
			.1187604,
			-.0794801
		]
	},
	8: {
		inset: [
			.6379749,
			.7878689,
			.3753822
		],
		rotation: [
			.0106096,
			.0582598,
			-.0696729
		],
		outset: [
			.790237,
			.831376,
			.465406
		],
		outsetRotation: [
			-.008007,
			.05711,
			-.091222
		]
	},
	9: {
		inset: [
			.5770235,
			.8102094,
			.400039
		],
		rotation: [
			-.008106,
			-.0034008,
			-.1035236
		],
		outset: [
			.76642,
			.83802,
			.46513
		],
		outsetRotation: [
			-.0122011,
			-.0021732,
			-.0971215
		]
	}
}, Ot = (e) => e === 5 || e === 6 || e === 7 || e === 8 || e === 9 ? Dt[e] : Dt[5];
function kt(e, t, n) {
	let r = F(e.toXyz, [
		1,
		1,
		1
	]), i = yt(r), a = (r) => {
		let a = yt(xe(e.toXyz, r)), o = a[1] - i[1], s = a[2] - i[2], c = 1 - N(t[r], 0, .9), l = Math.cos(n[r]), u = Math.sin(n[r]);
		return bt([
			a[0],
			i[1] + c * (l * o - u * s),
			i[2] + c * (u * o + l * s)
		]);
	}, o = [
		a(0),
		a(1),
		a(2)
	], s = I(be(o[0], o[1], o[2]));
	if (!s) return null;
	let c = F(s, r);
	return P(e.fromXyz, be(Ce(o[0], c[0]), Ce(o[1], c[1]), Ce(o[2], c[2])));
}
function At(e, t) {
	let n = Ot(e);
	return t === "inset" ? kt(z, n.inset, n.rotation) : kt(z, n.outset, n.outsetRotation);
}
function jt(e) {
	let t = At(e, "inset"), n = At(e, "outset"), r = n && I(n);
	return t && r ? {
		inset: t,
		outset: r
	} : {
		inset: ve,
		outset: ve
	};
}
var Mt = {
	fInset: "mat3",
	fOutset: "mat3",
	fM1: "vec4",
	fM2: "vec4",
	fM3: "vec4",
	fM4: "vec4",
	fM5: "vec4",
	fNodes: "vec4",
	fLog: "vec4",
	fDisplay: "vec4"
}, Nt = (e) => Number.isFinite(Math.fround(e)) ? e : NaN, K = (e) => e.map(Nt);
function Pt(e) {
	let t = Ct(e), n = Tt(e, t), { inset: r, outset: i } = jt(e.version), a = (e) => K([
		e[0],
		e[1],
		e[2],
		0
	]), o = (t) => [
		e.shadows === 3 && n.M5[0] === 0 ? 0 : t[0],
		e.highlights === 3 && n.M5[1] === 0 ? 0 : t[1],
		t[2]
	], s = o(n.M3);
	return e.highlights === 3 && !Number.isFinite(Math.fround(s[1])) && (s[1] = 0), {
		fInset: K(R(r)),
		fOutset: K(R(i)),
		fM1: a(n.M1),
		fM2: a(n.M2),
		fM3: a(s),
		fM4: a(o(n.M4)),
		fM5: a(n.M5),
		fNodes: K([
			n.latitudeMin,
			n.latitudeMax,
			n.y[4],
			t
		]),
		fLog: K([
			e.custom_grey ? e.grey_point_source / 100 : .1845,
			e.black_point_source,
			e.white_point_source - e.black_point_source,
			.5 * (N(e.saturation / 100, -1, 1) + 1)
		]),
		fDisplay: K([
			n.y[0] ** +t,
			n.y[4] ** +t,
			e.shadows,
			e.highlights
		])
	};
}
//#endregion
//#region src/filmic/spaces.ts
var Ft = Pe, It = P(pt, P(dt, z.toXyz)), Lt = P(pt, P(dt, B.toXyz)), Rt = P(B.fromXyz, P(ft, mt)), zt = Se(z.toXyz, 1), Bt = `const mat3 PTM_F_PIPE = ${W(Ft)};
const mat3 PTM_F_PIPE_TO_LMS = ${W(It)};
const mat3 PTM_F_EXPORT_INPUT = ${W(Lt)};
const mat3 PTM_F_EXPORT_OUTPUT = ${W(Rt)};
const mat3 PTM_F_LMS_TO_FILMLIGHT = ${W(gt)};
const mat3 PTM_F_FILMLIGHT_TO_LMS = ${W(ht)};
const float PTM_F_FLT_MAX = 3.402823466e38;
const float PTM_F_Y2006 = 1.05785528;
${rt}
${nt}
${it("fCompress", zt)}
vec3 fLmsToYrg(vec3 lms) {
  float Y = 0.68990272 * lms.x + 0.34832189 * lms.y;
  float a = lms.x + lms.y + lms.z;
  vec3 n = a == 0.0 ? vec3(0.0) : lms / a;
  vec3 rgb = PTM_F_LMS_TO_FILMLIGHT * n;
  return vec3(Y, rgb.x, rgb.y);
}
vec3 fYrgToLms(vec3 yrg) {
  vec3 lms = PTM_F_FILMLIGHT_TO_LMS * vec3(yrg.y, yrg.z, 1.0 - yrg.y - yrg.z);
  float d = 0.68990272 * lms.x + 0.34832189 * lms.y;
  return lms * (d == 0.0 ? 0.0 : yrg.x / d);
}
vec4 fToYch(vec3 rgb, mat3 toLms) {
  vec3 yrg = fLmsToYrg(toLms * rgb);
  float r = yrg.y - 0.21902143;
  float g = yrg.z - 0.54371398;
  float c = length(vec2(g, r));
  return vec4(yrg.x, c, c != 0.0 ? r / c : 1.0, c != 0.0 ? g / c : 0.0);
}
vec3 fFromYch(vec4 f, mat3 fromLms) {
  return fromLms * fYrgToLms(vec3(f.x, f.y * f.z + 0.21902143, f.y * f.w + 0.54371398));
}
float fSpline(float x) {
  if (x < fNodes.x) {
    if (fDisplay.z == 3.0) {
      if (fM5.x != 0.0) return fM3.z + max(0.0, fM3.x * pow(max(x, 0.0), fM4.x));
      float ty = fNodes.x * fM2.z + fM1.z;
      float v = fM2.z * (x - fNodes.x) / fM1.x;
      return fM1.x * (v / pow(1.0 + pow(v, fM2.x), 1.0 / fM2.x)) + ty;
    }
    if (fDisplay.z == 0.0) return fM1.x + x * (fM2.x + x * (fM3.x + x * (fM4.x + x * fM5.x)));
    if (fDisplay.z == 1.0) return fM1.x + x * (fM2.x + x * (fM3.x + x * fM4.x));
    float xi = fNodes.x - x;
    float rat = xi * (xi * fM2.x + 1.0);
    return fM4.x - fM1.x * rat / (rat + fM3.x);
  }
  if (x > fNodes.y) {
    if (fDisplay.w == 3.0) return fM4.z - max(0.0, fM3.y * pow(max(1.0 - x, 0.0), fM4.y));
    if (fDisplay.w == 0.0) return fM1.y + x * (fM2.y + x * (fM3.y + x * (fM4.y + x * fM5.y)));
    if (fDisplay.w == 1.0) return fM1.y + x * (fM2.y + x * (fM3.y + x * fM4.y));
    float xi = x - fNodes.y;
    float rat = xi * (xi * fM2.y + 1.0);
    return fM4.y + fM1.y * rat / (rat + fM3.y);
  }
  return fM1.z + x * fM2.z;
}
float fToneOne(float v) {
  // A grey source of zero reads +inf upstream, which clamps to 1; dividing by it is undefined here.
  float mapped = v > 0.0 ? (fLog.x > 0.0 ? clamp((log2(v / fLog.x) - fLog.y) / fLog.z, 0.0, 1.0) : 1.0) : 0.0;
  float s = fSpline(mapped);
  return pow(s >= 0.0 ? min(s, fNodes.z) : 0.0, fNodes.w);
}
float fDen(vec3 k, float cs, float sn) {
  return k.x * (0.979381443298969 * cs + 0.391752577319588 * sn)
       + k.y * (0.0206185567010309 * cs + 0.608247422680412 * sn)
       - k.z * (cs + sn);
}
float fClipBlack(vec3 k, float cs, float sn) {
  float den = fDen(k, cs, sn);
  if (den == 0.0) return PTM_F_FLT_MAX;
  float v = -0.427506877216495 * (k.x + 0.856492345150334 * k.y + 0.554995960637719 * k.z) / den;
  return v >= 0.0 ? v : PTM_F_FLT_MAX;
}
float fClipWhiteRaw(vec3 k, float w, float Y, float cs, float sn) {
  float den = fDen(k, cs, sn);
  float t = w * (0.68285981628866 * cs + 0.482137060515464 * sn);
  if (den == 0.0) return PTM_F_FLT_MAX;
  if (Y <= t / den) return PTM_F_FLT_MAX;
  return -0.427506877216495 * (Y * (k.x + 0.856492345150334 * k.y + 0.554995960637719 * k.z) - 0.988237752433297 * w) / (Y * den - t);
}
float fClipWhite(vec3 k, float w, float Y, float cs, float sn) {
  float maxY = PTM_F_Y2006 * w;
  float dY = max(maxY - Y, 0.0);
  float v = dY < 1.0e-3 ? dY / (1.0e-3 * maxY) * fClipWhiteRaw(k, w, (1.0 - 1.0e-3) * maxY, cs, sn) : fClipWhiteRaw(k, w, Y, cs, sn);
  return v >= 0.0 ? v : PTM_F_FLT_MAX;
}
vec3 fRow(mat3 m, int i) {
  return vec3(m[0][i], m[1][i], m[2][i]);
}
vec3 fCheckRgb(vec4 f, float dBlack, float dWhite) {
  vec3 b = fFromYch(f, PTM_F_EXPORT_OUTPUT);
  b += max(-min(b.r, min(b.g, b.b)), 0.0);
  // clamp is undefined for lo > hi, so the bounds go through max and min in the twin's order.
  float Y = min(max((f.x + fToYch(b, PTM_F_EXPORT_INPUT).x) / 2.0, PTM_F_Y2006 * dBlack), PTM_F_Y2006 * dWhite);
  float c = f.y;
  for (int i = 0; i < 3; i++) {
    vec3 k = fRow(PTM_F_EXPORT_OUTPUT, i);
    c = min(c, min(fClipBlack(k, f.z, f.w), fClipWhite(k, dWhite, Y, f.z, f.w)));
  }
  return min(max(fFromYch(vec4(Y, c, f.z, f.w), PTM_F_EXPORT_OUTPUT), 0.0), dWhite);
}`, Vt = "vec3 pipelineToDisplay(vec3 lin) {\n  vec3 compressed = fCompress(ptmSanitise(PTM_F_PIPE * lin));\n  vec4 o = fToYch(compressed, PTM_F_PIPE_TO_LMS);\n  vec3 t = fInset * compressed;\n  vec3 rendered = fOutset * vec3(fToneOne(t.r), fToneOne(t.g), fToneOne(t.b));\n  vec4 f = fToYch(rendered, PTM_F_PIPE_TO_LMS);\n  float chroma = min(o.y, f.y);\n  float beta = fLog.w;\n  float rMix = beta * o.y * o.z + (1.0 - beta) * chroma * f.z;\n  float gMix = beta * o.y * o.w + (1.0 - beta) * chroma * f.w;\n  float n = length(vec2(gMix, rMix));\n  vec4 ref = vec4(o.x, o.y, n > 1.0e-9 ? rMix / n : o.z, n > 1.0e-9 ? gMix / n : o.w);\n  f = vec4(min(max(f.x, PTM_F_Y2006 * fDisplay.x), PTM_F_Y2006 * fDisplay.y), chroma, ref.z, ref.w);\n  float co = ref.y * ref.x;\n  float cf = f.y * f.x;\n  if (f.x > ref.x && co < cf) cf = (co + cf) / 2.0;\n  f.y = f.x > 0.0 ? max(cf / f.x, 0.0) : (cf > 0.0 ? PTM_F_FLT_MAX : 0.0);\n  float r = f.y * f.z + 0.21902143;\n  float g = f.y * f.w + 0.54371398;\n  float maxC = f.y;\n  if (r < 0.0) maxC = min(-0.21902143 / f.z, maxC);\n  if (g < 0.0) maxC = min(-0.54371398 / f.w, maxC);\n  if (r + g > 1.0) maxC = min((1.0 - 0.21902143 - 0.54371398) / (f.z + f.w), maxC);\n  f.y = maxC;\n  return ptmEncode(fCheckRgb(f, fDisplay.x, fDisplay.y));\n}", Ht = "parametric-tonemappers.filmic", Ut = Pt(h);
function Wt() {
	return {
		id: Ht,
		name: "Filmic RGB (parametric)",
		description: "Filmic RGB, colour science v8: a log encoding over a white and black exposure range, an S curve with latitude and a perceptual toe and shoulder, rendered per channel inside a bracket of displaced primaries so bright colours bleach toward white, then gamut-mapped into sRGB.",
		glsl: Vt,
		helpers: Bt,
		skipBaseCurve: !0,
		skipToneShoulder: !0,
		params: e(m, pe),
		derive: {
			uniforms: i(Mt, Ut),
			fn: (e) => Pt(n(m, e))
		}
	};
}
//#endregion
//#region src/panel/model.ts
var Gt = 1e-6, Kt = (e) => e.range_black_relative_ev + e.curve_pivot_x * (e.range_white_relative_ev - e.range_black_relative_ev);
function qt(e, t) {
	return (N(t, e.black, e.white) - e.black) / (e.white - e.black);
}
function Jt(e, t) {
	let n = { ...t }, r = t.dynamic_range_scaling;
	if (r !== void 0 && r !== e.dynamic_range_scaling) {
		let t = (r - e.dynamic_range_scaling) / (e.dynamic_range_scaling + 1);
		Object.assign(n, a(c, {
			range_black_relative_ev: e.range_black_relative_ev * (1 + t),
			range_white_relative_ev: e.range_white_relative_ev * (1 + t)
		}));
	}
	let i = n.range_black_relative_ev ?? e.range_black_relative_ev, o = n.range_white_relative_ev ?? e.range_white_relative_ev;
	(i !== e.range_black_relative_ev || o !== e.range_white_relative_ev) && t.curve_pivot_x === void 0 && (n.curve_pivot_x = qt({
		black: i,
		white: o
	}, Kt(e)));
	let s = {
		...e,
		...n
	};
	if (s.auto_gamma && s.curve_pivot_y_linear_output > 0) {
		let e = N(s.curve_pivot_x, Gt, .999999);
		n.curve_gamma = Math.log2(s.curve_pivot_y_linear_output) / Math.log2(e);
	}
	return n;
}
var Yt = (e) => ({
	master_outset_ratio: 1,
	master_unrotation_ratio: 1,
	red_outset: e.red_inset,
	green_outset: e.green_inset,
	blue_outset: e.blue_inset,
	red_unrotation: e.red_rotation,
	green_unrotation: e.green_rotation,
	blue_unrotation: e.blue_rotation
}), Xt = (e, t) => Number.isNaN(e) ? t : Number.isNaN(t) ? e : Math.max(e, t), Zt = (e, t) => Number.isNaN(e) ? t : Number.isNaN(t) ? e : Math.min(e, t);
function Qt(e) {
	let t = wt(e, Ct(e));
	return {
		g: t,
		toeSpan: Xt(t.greyLog - t.xmin, 1e-6),
		shoulderSpan: Xt(t.xmax - t.greyLog, 1e-6)
	};
}
function $t(e) {
	let { g: t, toeSpan: n, shoulderSpan: r } = Qt(e), i = N(e.latitude, 0, 100) / 100, a = N(e.balance, -50, 50) / 100, o = (1 - i) * t.greyLog + i * t.xmin, s = (1 - i) * t.greyLog + i * t.xmax, c = a > 0 ? 2 * a * (s - t.greyLog) : 2 * a * (t.greyLog - o);
	o = Xt(o - c, t.xmin), s = Zt(s - c, t.xmax);
	let l = N((t.greyLog - o) / n, 0, 1) * 100, u = N((s - t.greyLog) / r, 0, 1) * 100;
	if (Number.isFinite(l) && Number.isFinite(u)) return {
		toe: l,
		shoulder: u
	};
	let d = N(e.latitude, 0, 100);
	return {
		toe: d,
		shoulder: d
	};
}
function en(e, t, n) {
	let { toeSpan: r, shoulderSpan: i } = Qt(e), a = N(t, 0, 100) / 100, o = N(n, 0, 100) / 100, s = N((r * a + i * o) / (r + i), 0, 1), c = 0;
	s > 1e-6 && (a > o ? c = .5 * (1 - o / s) : o > a && (c = .5 * (a / s - 1)));
	let l = {
		latitude: s * 100,
		balance: N(c, -.5, .5) * 100
	};
	return Number.isFinite(l.latitude) && Number.isFinite(l.balance) ? l : {
		latitude: e.latitude,
		balance: e.balance
	};
}
var tn = [
	"security_factor",
	"grey_point_source",
	"black_point_source",
	"white_point_source",
	"auto_hardness"
], nn = (e, t) => a(m, {
	black_point_source: e,
	white_point_source: t
});
function rn(e, t) {
	let n = { ...t };
	if (t.security_factor !== void 0 && t.security_factor !== e.security_factor) {
		let r = (t.security_factor - e.security_factor) / (e.security_factor + 100);
		Object.assign(n, nn(e.black_point_source + r * e.black_point_source, e.white_point_source + r * e.white_point_source));
	}
	if (t.grey_point_source !== void 0 && t.grey_point_source !== e.grey_point_source) {
		let r = Math.log2(e.grey_point_source / t.grey_point_source);
		Object.assign(n, nn(e.black_point_source - r, e.white_point_source + r));
	}
	let r = {
		...e,
		...n
	};
	return r.auto_hardness && tn.some((e) => t[e] !== void 0) ? n.output_power = N(Ct(r), 1, 10) : e.auto_hardness && t.auto_hardness === !1 && t.output_power === void 0 && (n.output_power = N(Ct(e), 1, 10)), n;
}
//#endregion
//#region src/autotune.ts
function an(e) {
	let { data: t } = e, n = [
		Infinity,
		Infinity,
		Infinity
	], r = [
		-Infinity,
		-Infinity,
		-Infinity
	], i = [
		0,
		0,
		0
	], a = 0;
	for (let o = 0; o < e.width * e.height; o++) {
		let e = o * 4;
		if (Number.isFinite(t[e]) && Number.isFinite(t[e + 1]) && Number.isFinite(t[e + 2])) {
			for (let a = 0; a < 3; a++) {
				let o = t[e + a];
				o < n[a] && (n[a] = o), o > r[a] && (r[a] = o), i[a] += o;
			}
			a++;
		}
	}
	return a === 0 ? null : {
		min: [
			n[0],
			n[1],
			n[2]
		],
		max: [
			r[0],
			r[1],
			r[2]
		],
		mean: [
			i[0] / a,
			i[1] / a,
			i[2] / a
		]
	};
}
var on = 1e-6, sn = (e, t, n) => e >= t ? e <= n ? e : n : t;
function cn(e, t, n) {
	return {
		range_black_relative_ev: t,
		range_white_relative_ev: n,
		curve_pivot_x: qt({
			black: t,
			white: n
		}, Kt(e))
	};
}
function ln(e, t) {
	let n = 1 + e.dynamic_range_scaling;
	return cn(e, sn(Math.log2(Math.max(on, Math.min(...t.min)) / .18) * n, -20, -.1), sn(Math.log2(Math.max(on, Math.max(...t.max)) / .18) * n, .1, 20));
}
function un(e, t) {
	let n = 1 + e.dynamic_range_scaling;
	return cn(e, sn((-8 + .5 * t) * n, -20, -.1), sn((4 + .8 * t) * n, .1, 20));
}
function dn(e, t) {
	let n = {};
	e.custom_grey && (n.grey_point_source = N(100 * Math.max(...t.mean) / 2, .001, 100));
	let r = (n.grey_point_source ?? e.grey_point_source) / 100, i = 1 + e.security_factor / 100, o = N(Math.log2(Math.max(...t.max) / r), 1, 16), s = (Number.isNaN(o) ? 1 : o) * i, c = N(Math.log2(Math.max(...t.min) / r), -16, -1) * i, l = Number.isNaN(c) ? -16 : Math.max(c, -16), u = {
		...e,
		...a(m, {
			black_point_source: l,
			white_point_source: s
		})
	};
	return {
		...n,
		black_point_source: u.black_point_source,
		white_point_source: u.white_point_source,
		output_power: Ct({
			...u,
			auto_hardness: !0
		})
	};
}
var fn = {
	encoding: "linear",
	primaries: "rec2020"
};
async function pn(e) {
	if (!e.develop.captureFloatFrame) return "unsupported";
	let t = e.stores.useDevelopStore.getState().params, n = await e.develop.captureFloatFrame(t, {
		point: "scene",
		space: fn
	});
	return n ? n.point === "scene" ? an(n) ?? "no frame" : "unsupported" : "no frame";
}
//#endregion
//#region src/runtime.ts
var mn = null;
function hn(e) {
	mn = e;
}
function q() {
	if (!mn) throw Error("[parametric-tonemappers] api() called before activate()");
	return mn;
}
function J(e, t, ...n) {
	return q().react.createElement(e, t, ...n);
}
//#endregion
//#region src/sigmoid/derive.ts
var Y = Math.fround, X = (e, t) => Y(Y(e) ** +Y(t)), gn = (e, t) => Number.isNaN(e) ? t : Number.isNaN(t) ? e : Math.max(e, t), _n = (e, t) => Number.isNaN(e) ? t : Number.isNaN(t) ? e : Math.min(e, t);
function vn(e, t, n, r, i, a) {
	let o = X(Y(r + Y(gn(e, 0))), i), s = Y(t * X(Y(o / Y(n + o)), a));
	return Number.isNaN(s) ? t : s;
}
var yn = (e, t, n, r, i) => {
	let a = Y(v), o = Y(1e-6);
	return Y(Y(Y(vn(Y(a + o), e, t, n, r, i) - vn(Y(a - o), e, t, n, r, i)) / 2) / o);
};
function bn(e) {
	let t = Y(v), n = Y(.01), r = Y(e.middle_grey_contrast), i = yn(1, Y(X(Y(0 + t), r) * Y(Y(1 / t) - 1)), 0, r, 1), a = X(5, Y(-Y(e.contrast_skewness))), o = Y(n * Y(e.display_white_target)), s = Y(X(Y(o / t), Y(1 / a)) - 1), c = Y(i / yn(o, Y(X(t, 1) * s), 0, 1, a)), l = Y(n * Y(e.display_white_target)), u = Y(n * Y(e.display_black_target)), d = Y(X(Y(l / t), Y(1 / a)) - 1), f = Y(X(Y(u / l), Y(-1 / a)) - 1), p = Y(1 / c), m = Y(Y(t * X(d, p)) / Y(X(f, p) - X(d, p)));
	return {
		whiteTarget: l,
		blackTarget: u,
		paperExposure: Y(X(Y(m + t), c) * d),
		filmFog: m,
		filmPower: c,
		paperPower: a,
		huePreservation: _n(gn(Y(n * Y(e.hue_preservation)), 0), 1)
	};
}
function xn(e, t) {
	return e === 1 ? z : e === 2 ? Me : e === 3 ? Ne : e === 4 || (t ?? 1) >= 2 ? B : z;
}
var Sn = (e, t, n) => Ke([
	U(e, t(0), n[0], 0),
	U(e, t(1), n[1], 1),
	U(e, t(2), n[2], 2)
], e.white);
function Cn(e, t, n, r, i) {
	let a = Sn(e, (e) => 1 - n[e], r), o = Sn(e, (e) => 1 - i * n[e], r), s = o && I(P(e.fromXyz, o));
	return !a || !s ? null : {
		pipeToBase: t,
		baseToRendering: P(e.fromXyz, a),
		renderingToPipe: P(L(t), s)
	};
}
function wn(e, t) {
	let n = xn(e.base_primaries, t), r = n === B ? ve : P(n.fromXyz, B.toXyz), i = Cn(n, r, [
		e.red_inset,
		e.green_inset,
		e.blue_inset
	], [
		e.red_rotation,
		e.green_rotation,
		e.blue_rotation
	], e.purity) ?? Cn(n, r, [
		0,
		0,
		0
	], [
		0,
		0,
		0
	], 0);
	if (!i) throw Error("singular colour matrix");
	return i;
}
var Tn = {
	sgPipeToBase: "mat3",
	sgBaseToRendering: "mat3",
	sgRenderingToPipe: "mat3",
	sgPipeToBaseV1: "mat3",
	sgBaseToRenderingV1: "mat3",
	sgRenderingToPipeV1: "mat3",
	sgCurve: "vec4",
	sgShape: "vec4"
};
function En(e) {
	let t = bn(e), n = wn(e, 2), r = wn(e, 1);
	return {
		sgPipeToBase: R(n.pipeToBase),
		sgBaseToRendering: R(n.baseToRendering),
		sgRenderingToPipe: R(n.renderingToPipe),
		sgPipeToBaseV1: R(r.pipeToBase),
		sgBaseToRenderingV1: R(r.baseToRendering),
		sgRenderingToPipeV1: R(r.renderingToPipe),
		sgCurve: [
			t.whiteTarget,
			t.paperExposure,
			t.filmFog,
			t.filmPower
		],
		sgShape: [
			t.paperPower,
			t.blackTarget,
			t.huePreservation,
			e.color_processing
		]
	};
}
var Dn = (e) => ({
	whiteTarget: e.sgCurve[0],
	paperExposure: e.sgCurve[1],
	filmFog: e.sgCurve[2],
	filmPower: e.sgCurve[3],
	paperPower: e.sgShape[0]
}), On = `${rt}
${nt}
bool sgV2() {
  bool v2 = false;
#ifdef SL_PROCESS_VERSION
#if SL_PROCESS_VERSION >= 2
  v2 = true;
#endif
#endif
  return v2;
}
float sgCurveAt(float x) {
  float base = sgCurve.z + max(x, 0.0);
  if (!(base > 0.0)) return 0.0;
  float ratio = 1.0 / (1.0 + sgCurve.y * exp2(-sgCurve.w * log2(base)));
  return sgCurve.x * pow(ratio, sgShape.x);
}
vec3 sgDesaturate(vec3 p) {
  float average = max((p.r + p.g + p.b) / 3.0, 0.0);
  float lowest = min(p.r, min(p.g, p.b));
  float k = lowest < 0.0 ? -average / (lowest - average) : 1.0;
  return average + k * (p - average);
}
ivec3 sgOrder(vec3 p) {
  if (p.r >= p.g) {
    if (p.g > p.b) return ivec3(2, 1, 0);
    if (p.b > p.r) return ivec3(1, 0, 2);
    if (p.b > p.g) return ivec3(1, 2, 0);
    return ivec3(2, 1, 0);
  }
  if (p.r >= p.b) return ivec3(2, 0, 1);
  if (p.b > p.g) return ivec3(0, 1, 2);
  return ivec3(0, 2, 1);
}
float sgAt(vec3 v, int i) {
  return i == 0 ? v.r : (i == 1 ? v.g : v.b);
}
vec3 sgScatter(ivec3 o, float lo, float md, float hi) {
  return vec3(
    o.z == 0 ? hi : (o.y == 0 ? md : lo),
    o.z == 1 ? hi : (o.y == 1 ? md : lo),
    o.z == 2 ? hi : (o.y == 2 ? md : lo));
}
vec3 sgPreserveHue(vec3 i, vec3 pc, float hue) {
  ivec3 o = sgOrder(i);
  float iLo = sgAt(i, o.x);
  float iMd = sgAt(i, o.y);
  float iHi = sgAt(i, o.z);
  float cLo = sgAt(pc, o.x);
  float cMd = sgAt(pc, o.y);
  float cHi = sgAt(pc, o.z);
  float chroma = iHi - iLo;
  float midscale = chroma != 0.0 ? (iMd - iLo) / chroma : 0.0;
  float full = cLo + (cHi - cLo) * midscale;
  float naiveMid = (1.0 - hue) * cMd + hue * full;
  float energy = pc.r + pc.g + pc.b;
  float naiveEnergy = cLo + naiveMid + cHi;
  float loPlusMd = iLo + iMd;
  float blend = loPlusMd != 0.0 ? 2.0 * iLo / loPlusMd : 0.0;
  float target = blend * energy + (1.0 - blend) * naiveEnergy;
  if (naiveMid <= cMd) {
    float mid = ((1.0 - hue) * cMd + hue * (midscale * cHi + (1.0 - midscale) * (target - cHi))) / (1.0 + hue * (1.0 - midscale));
    return sgScatter(o, target - cHi - mid, mid, cHi);
  }
  float mid = ((1.0 - hue) * cMd + hue * (cLo * (1.0 - midscale) + midscale * (target - cLo))) / (1.0 + hue * midscale);
  return sgScatter(o, cLo, mid, target - cLo - mid);
}
vec3 sgPerChannel(vec3 lin, bool v2) {
  vec3 base = sgDesaturate((v2 ? sgPipeToBase : sgPipeToBaseV1) * lin);
  vec3 r = (v2 ? sgBaseToRendering : sgBaseToRenderingV1) * base;
  vec3 pc = vec3(sgCurveAt(r.r), sgCurveAt(r.g), sgCurveAt(r.b));
  return (v2 ? sgRenderingToPipe : sgRenderingToPipeV1) * sgPreserveHue(r, pc, sgShape.z);
}
vec3 sgRgbRatio(vec3 p) {
  vec3 pos = sgDesaturate(p);
  float luma = (pos.r + pos.g + pos.b) / 3.0;
  float mapped = sgCurveAt(luma);
  vec3 pre = luma > 1.0e-9 ? (mapped / luma) * pos : vec3(mapped);
  float lowest = min(pre.r, min(pre.g, pre.b));
  float highest = max(pre.r, max(pre.g, pre.b));
  float eps = 1.0e-6;
  float toWhite = (sgCurve.x - mapped) / (highest - mapped + eps);
  float toBlack = (sgShape.y - mapped) / (lowest - mapped - eps);
  float border = min(toWhite, toBlack);
  float chroma = (mapped - lowest) / (mapped + eps);
  float adjustment = 1.0 / (chroma * border + eps);
  float hyperbolic = 2.0 * chroma / (1.0 - chroma * chroma + eps) * adjustment;
  float z = sqrt(hyperbolic * hyperbolic + 1.0);
  float k = hyperbolic / (1.0 + z) * border;
  return mapped + k * (pre - mapped);
}
vec3 sgRgbRatioIn(vec3 lin, bool v2) {
  if (v2) return sgRgbRatio(lin);
  return ${W(Fe)} * sgRgbRatio(${W(Pe)} * lin);
}`, kn = "vec3 pipelineToDisplay(vec3 lin) {\n  bool v2 = sgV2();\n  vec3 c = ptmSanitise(lin);\n  return ptmEncode(sgShape.w > 0.5 ? sgRgbRatioIn(c, v2) : sgPerChannel(c, v2));\n}", An = "parametric-tonemappers.sigmoid", jn = En(b);
function Mn() {
	return {
		id: An,
		name: "Sigmoid (parametric)",
		description: "Sigmoid: a smooth log-logistic curve between a display black and white, with contrast and skew, applied per channel with hue preservation and adjustable primaries, or to RGB ratios.",
		glsl: kn,
		helpers: On,
		skipBaseCurve: !0,
		skipToneShoulder: !0,
		params: e(y, me),
		derive: {
			uniforms: i(Tn, jn),
			fn: (e) => En(n(y, e))
		}
	};
}
//#endregion
//#region src/agx/twin.ts
var Nn = (e, t) => e / (1 + e ** +t) ** (1 / t);
function Pn(e, t) {
	let [n, r, i, a] = t.agxToe, [o, s, c, l] = t.agxShoulder, [u, d, f, p] = t.agxCurveC, [m, h, g] = t.agxToeFallback, [_, v, y] = t.agxShFallback, b;
	return b = e < n ? m > .5 ? e < 0 ? f : f + Math.max(0, h * e ** +g) : i * Nn(u * (e - n) / i, a) + r : e <= o ? u * e + d : _ > .5 ? e >= 1 ? p : p - Math.max(0, v * (1 - e) ** y) : c * Nn(u * (e - o) / c, l) + s, b >= f ? Math.min(b, p) : f;
}
//#endregion
//#region src/filmic/twin.ts
function Fn(e, t) {
	let [n, r] = t.fNodes, [, , i, a] = t.fDisplay, [o, s, c, l, u] = [
		t.fM1,
		t.fM2,
		t.fM3,
		t.fM4,
		t.fM5
	];
	if (e < n) {
		if (i === 3) {
			if (u[0] !== 0) return c[2] + Math.max(0, c[0] * Math.max(e, 0) ** +l[0]);
			let t = n * s[2] + o[2], r = s[2] * (e - n) / o[0];
			return o[0] * (r / (1 + r ** +s[0]) ** (1 / s[0])) + t;
		}
		if (i === 0) return o[0] + e * (s[0] + e * (c[0] + e * (l[0] + e * u[0])));
		if (i === 1) return o[0] + e * (s[0] + e * (c[0] + e * l[0]));
		let t = n - e, r = t * (t * s[0] + 1);
		return l[0] - o[0] * r / (r + c[0]);
	}
	if (e > r) {
		if (a === 3) return l[2] - Math.max(0, c[1] * Math.max(1 - e, 0) ** +l[1]);
		if (a === 0) return o[1] + e * (s[1] + e * (c[1] + e * (l[1] + e * u[1])));
		if (a === 1) return o[1] + e * (s[1] + e * (c[1] + e * l[1]));
		let t = e - r, n = t * (t * s[1] + 1);
		return l[1] + o[1] * n / (n + c[1]);
	}
	return o[2] + e * s[2];
}
//#endregion
//#region src/sigmoid/twin.ts
function In(e, t) {
	let n = e > 0 ? e : 0, r = (t.filmFog + n) ** +t.filmPower, i = t.whiteTarget * (r / (t.paperExposure + r)) ** +t.paperPower;
	return Number.isNaN(i) ? t.whiteTarget : i;
}
//#endregion
//#region src/panel/Graph.ts
function Ln(e, t) {
	let n;
	try {
		n = e();
	} catch {
		return t;
	}
	let r = { ...t };
	for (let e in t) n[e].every(Number.isFinite) && (r[e] = n[e]);
	return r;
}
function Rn(e, t = 64) {
	return Array.from({ length: t + 1 }, (n, r) => [r / t, e(r / t)]);
}
function zn(e) {
	let t = Ln(() => $e(e), lt), n = Math.min(1 - 1e-6, Math.max(1e-6, e.curve_pivot_x));
	return {
		points: Rn((e) => Pn(e, t)),
		marker: [n, Pn(n, t)]
	};
}
function Bn(e) {
	let t = Ln(() => Pt(e), Ut), n = t.fNodes[2], r = (e) => {
		let r = Fn(e, t);
		return r >= 0 ? Math.min(r, n) : 0;
	}, [, i, a] = t.fLog, o = Math.abs(i) / a;
	return {
		points: Rn(r),
		marker: [o, r(o)]
	};
}
var Vn = -10, Hn = 16.5;
function Un(e) {
	let t = Dn(Ln(() => En(e), jn)), n = (e) => at(In(v * 2 ** (Vn + e * Hn), t)), r = 10 / Hn;
	return {
		points: Rn(n),
		marker: [r, n(r)]
	};
}
var Z = 100, Wn = ([e, t]) => Number.isFinite(e) && Number.isFinite(t);
function Gn({ points: e, marker: t }) {
	let n = q().ui.tokens, r = q().i18n.useT();
	return J("svg", {
		viewBox: `0 0 ${Z} ${Z}`,
		role: "img",
		"aria-label": r("Curve"),
		style: {
			width: "100%",
			aspectRatio: "1",
			background: n.surface0,
			border: `1px solid ${n.border}`,
			borderRadius: 4
		}
	}, J("line", {
		x1: 0,
		y1: Z,
		x2: Z,
		y2: 0,
		stroke: n.border,
		strokeWidth: .5
	}), J("polyline", {
		points: e.filter(Wn).map(([e, t]) => `${(e * Z).toFixed(2)},${((1 - t) * Z).toFixed(2)}`).join(" "),
		fill: "none",
		stroke: n.textPrimary,
		strokeWidth: 1
	}), t && Wn(t) ? J("circle", {
		cx: t[0] * Z,
		cy: (1 - t[1]) * Z,
		r: 1.6,
		fill: n.accent
	}) : null);
}
//#endregion
//#region src/panel/presets.ts
var Q = (e) => e * Math.PI / 180, Kn = {
	look_slope: 1,
	look_brightness: 1,
	look_lift: 0,
	look_saturation: 1,
	look_original_hue_mix_ratio: .6,
	range_black_relative_ev: -10,
	range_white_relative_ev: 6.5,
	dynamic_range_scaling: .1,
	curve_contrast_around_pivot: 3,
	curve_linear_ratio_below_pivot: 0,
	curve_linear_ratio_above_pivot: 0,
	curve_toe_power: 1.5,
	curve_shoulder_power: 3.3,
	curve_target_display_black_ratio: 0,
	curve_target_display_white_ratio: 1,
	auto_gamma: !1,
	curve_gamma: 2.2,
	curve_pivot_x: 10 / 16.5,
	curve_pivot_y_linear_output: .18
}, qn = {
	disable_primaries_adjustments: !1,
	completely_reverse_primaries: !1
}, $ = {
	classic: {
		...qn,
		base_primaries: 2,
		red_inset: .29462451,
		green_inset: .25861925,
		blue_inset: .14641371,
		red_rotation: .03540329,
		green_rotation: -.02108586,
		blue_rotation: -.06305724,
		master_outset_ratio: 1,
		master_unrotation_ratio: 0,
		red_outset: .290776401758,
		green_outset: .263155400753,
		blue_outset: .045810721815,
		red_unrotation: .03540329,
		green_unrotation: -.02108586,
		blue_unrotation: -.06305724
	},
	smooth: {
		...qn,
		base_primaries: 1,
		red_inset: .1,
		green_inset: .1,
		blue_inset: .15,
		red_rotation: Q(2),
		green_rotation: Q(-1),
		blue_rotation: Q(-3),
		master_outset_ratio: 0,
		master_unrotation_ratio: 1,
		red_outset: .1,
		green_outset: .1,
		blue_outset: .15,
		red_unrotation: Q(2),
		green_unrotation: Q(-1),
		blue_unrotation: Q(-3)
	},
	unmodified: {
		...qn,
		base_primaries: 2,
		red_inset: 0,
		green_inset: 0,
		blue_inset: 0,
		red_rotation: 0,
		green_rotation: 0,
		blue_rotation: 0,
		master_outset_ratio: 1,
		master_unrotation_ratio: 1,
		red_outset: 0,
		green_outset: 0,
		blue_outset: 0,
		red_unrotation: 0,
		green_unrotation: 0,
		blue_unrotation: 0
	}
}, Jn = (e) => .18 ** (1 / e), Yn = 2.4 * (2.4 * Jn(2.4) ** 1.4 / (2.2 * Jn(2.2) ** 1.2)), Xn = (...e) => e.reduce((e, t) => ({
	...e,
	...t
}), {
	...l,
	...Kn
}), Zn = Xn($.classic, {
	curve_shoulder_power: 1.5,
	curve_toe_power: 1.5,
	curve_gamma: 2.4,
	curve_contrast_around_pivot: Yn
}), Qn = Xn($.classic, {
	look_original_hue_mix_ratio: 1,
	curve_contrast_around_pivot: 3.07,
	curve_toe_power: 1.4,
	curve_shoulder_power: 3.71
}), $n = [
	{
		name: "unmodified base primaries",
		params: Xn($.unmodified)
	},
	{
		name: "classic | base",
		params: Zn
	},
	{
		name: "classic | punchy",
		params: {
			...Zn,
			look_brightness: 1 / 1.35 ** 2,
			look_lift: 0,
			look_saturation: 1.4
		}
	},
	{
		name: "sigmoid-like | default",
		params: Qn
	},
	{
		name: "sigmoid-like | smooth",
		params: {
			...Qn,
			...$.smooth,
			look_original_hue_mix_ratio: 0,
			curve_contrast_around_pivot: 2.98,
			curve_toe_power: 1.61,
			curve_shoulder_power: 3.02
		}
	},
	{
		name: "smooth",
		params: Xn($.smooth)
	}
], er = (e) => Math.fround(Math.fround(e) * Math.fround(Math.PI) / 180), tr = {
	...b,
	middle_grey_contrast: 1.22,
	contrast_skewness: .65
}, nr = {
	...tr,
	middle_grey_contrast: 1.6,
	contrast_skewness: -.2,
	hue_preservation: 0
}, rr = {
	...nr,
	middle_grey_contrast: 1,
	contrast_skewness: 0,
	color_processing: 1
}, ir = {
	...rr,
	middle_grey_contrast: 1.5,
	contrast_skewness: -.2,
	color_processing: 0,
	hue_preservation: 0,
	red_inset: .1,
	green_inset: .1,
	blue_inset: .15,
	red_rotation: er(2),
	green_rotation: er(-1),
	blue_rotation: er(-3),
	purity: 0,
	base_primaries: 1
}, ar = [
	{
		name: "neutral grey",
		params: tr
	},
	{
		name: "ACES 100-nit like",
		params: nr
	},
	{
		name: "Reinhard",
		params: rr
	},
	{
		name: "smooth",
		params: ir
	}
], or = "Parametric Tone Mappers", sr = "This photo uses the older processing, so Safelight's own highlight shoulder still runs before the transform. Use Update processing in Develop's status bar to give the transform the full range.", cr = "Auto tune needs a Safelight build that can measure the scene before the display transform.", lr = "Nothing to measure: no photo is rendered yet, or this GPU has no float render targets.", ur = (e) => (String(e).split(".")[1] ?? "").length, dr = (e, t) => Number((Math.round(e / t) * t).toFixed(ur(t))), fr = {
	"": "",
	EV: "EV",
	"%": "percent",
	"°": "degrees"
};
function pr(e, t) {
	return !t || e.includes(t) ? e : `${e}${/[.!?]$/.test(e) ? "" : "."} Measured in ${fr[t]}.`;
}
function mr({ label: e, tooltip: t, unit: n, value: r, min: i, max: a, ...o }) {
	let s = q(), c = dr(r, o.step), l = s.i18n.t(pr(t, n));
	return J(s.components.Slider, {
		key: e,
		label: s.i18n.t(e),
		title: l,
		value: c,
		min: Math.min(i, c),
		max: Math.max(a, c),
		...o
	});
}
var hr = (e, t, n) => e.kind === "pivot" ? mr({
	label: e.label,
	tooltip: e.tooltip,
	unit: "EV",
	value: Kt(t),
	min: t.range_black_relative_ev,
	max: t.range_white_relative_ev,
	step: .01,
	defaultValue: 0,
	onChange: (e) => {
		let t = n.from();
		n.write({ curve_pivot_x: qt({
			black: t.range_black_relative_ev,
			white: t.range_white_relative_ev
		}, e) });
	},
	onCommit: () => n.commit(e.label, `${dr(Kt(t), .01)} EV`)
}) : null, gr = (e, t, n) => e.kind === "direct" ? mr({
	label: e.label,
	tooltip: e.tooltip,
	unit: "%",
	value: $t(t)[e.side],
	min: e.min,
	max: e.max,
	step: .1,
	defaultValue: e.reset,
	onChange: (t) => {
		let r = n.from(), i = $t(r);
		n.write(e.side === "toe" ? en(r, t, i.shoulder) : en(r, i.toe, t));
	},
	onCommit: () => n.commit(e.label, `${dr($t(t)[e.side], .1)}%`)
}) : null, _r = {
	id: ct,
	name: "AgX",
	table: c,
	tabs: j,
	edit: Jt,
	graph: zn,
	special: hr,
	actions: {
		agxAutoTune: {
			label: "AgX auto tune levels",
			scene: !0,
			run: ln
		},
		agxReadExposure: {
			label: "AgX read exposure",
			scene: !1,
			run: un
		},
		agxSetFromAbove: {
			label: "AgX set from above",
			scene: !1,
			run: Yt
		}
	},
	presets: $n,
	resets: {
		tab: "primaries",
		sets: $
	}
}, vr = {
	id: Ht,
	name: "Filmic",
	table: m,
	tabs: se,
	edit: rn,
	graph: Bn,
	special: gr,
	actions: { filmicAutoTune: {
		label: "Filmic auto tune levels",
		scene: !0,
		raw: !0,
		run: dn
	} }
}, yr = {
	id: An,
	name: "Sigmoid",
	table: y,
	tabs: le,
	edit: (e, t) => t,
	graph: Un,
	special: () => null,
	actions: {},
	presets: ar
};
function br(e, t) {
	let n = q().stores.useDevelopStore.getState();
	n.setParam("displayTransform", e), n.commitEdit("Display transform", { detail: t });
}
function xr(e) {
	let t = q().stores.useDevelopStore.getState();
	t.setDynParams(o(e.id, r(e.table))), t.commitEdit(`${e.name} reset`, { detail: "Defaults" });
}
function Sr() {
	let e = q(), t = e.pipelines.effectiveId(e.stores.useDevelopStore.getState().params.displayTransform);
	t === "parametric-tonemappers.agx" ? xr(_r) : t === "parametric-tonemappers.filmic" ? xr(vr) : t === "parametric-tonemappers.sigmoid" && xr(yr);
}
function Cr() {
	let e = q().ui, t = q().i18n.useT(), n = (e) => t("Render this photo with {name} and edit its settings here", { name: e });
	return J(e.Row, {
		gap: 6,
		wrap: !0
	}, J(e.Button, {
		title: n("AgX"),
		onClick: () => br(ct, "AgX")
	}, t("Use AgX (parametric)")), J(e.Button, {
		title: n("Filmic RGB"),
		onClick: () => br(Ht, "Filmic RGB")
	}, t("Use Filmic RGB (parametric)")), J(e.Button, {
		title: n("Sigmoid"),
		onClick: () => br(An, "Sigmoid")
	}, t("Use Sigmoid (parametric)")));
}
function wr() {
	let e = q().i18n.useT();
	return J(q().components.Panel, {
		id: or,
		title: e(or),
		children: J(Tr, null)
	});
}
function Tr() {
	let e = q(), { useDevelopStore: t, usePipelineStore: n } = e.stores, r = t((e) => e.params.displayTransform), i = t((e) => e.params.processVersion), a = t((e) => e.photoId);
	n((e) => e.activeId);
	let o = e.pipelines.effectiveId(r), s = `${o}:${a}`;
	return o === "parametric-tonemappers.agx" ? J(Er, {
		key: s,
		ui: _r,
		processVersion: i
	}) : o === "parametric-tonemappers.filmic" ? J(Er, {
		key: s,
		ui: vr,
		processVersion: i
	}) : o === "parametric-tonemappers.sigmoid" ? J(Er, {
		key: s,
		ui: yr,
		processVersion: i
	}) : J(Cr, null);
}
function Er({ ui: e, processVersion: t }) {
	let i = q(), { useEffect: c, useRef: l, useState: u } = i.react, d = i.ui, f = i.i18n.useT(), p = i.stores.useDevelopStore, m = i.develop.useParamScope(), h = `${e.id}.tab`, [g, _] = u(() => i.settings.get(h, e.tabs[0].value)), v = l(null);
	c(() => () => v.current?.close(), []);
	let [, y] = u(0), b = l(null), x = () => n(e.table, s(e.id, m.getParams())), S = x(), C = r(e.table), w = (t, n, r) => {
		let i = a(e.table, n);
		return o(e.id, a(e.table, r ? i : e.edit(t, i)));
	}, T = (t) => t.startsWith(e.name) ? t : `${e.name} ${t.charAt(0).toLowerCase()}${t.slice(1)}`, E = (e, t, n, r = !1) => {
		m.setParams(w(x(), e, r)), m.commit(T(t), { detail: n });
	}, D = (t, n) => i.params.format(`${e.id}.${t}`, n), O = new Map(e.tabs.flatMap((e) => e.sections.flatMap((e) => e.controls.flatMap((e) => e.kind === "slider" ? [[String(e.key), e.label]] : [])))), k = (e) => Object.entries(e).flatMap(([e, t]) => typeof t == "number" && O.has(e) ? [`${O.get(e)} ${D(e, t)}`] : []).join(" · "), ee = () => b.current ??= {
		from: x(),
		stored: m.getParams(),
		keys: /* @__PURE__ */ new Set()
	}, te = {
		from: () => ee().from,
		write: (e) => {
			let { from: t, stored: n, keys: r } = ee(), i = w(t, e, !1);
			for (let e of Object.keys(i)) r.add(e);
			let a = {};
			for (let e of r) a[e] = e in i ? i[e] : n[e];
			m.setParams(a);
		},
		commit: (e, t) => {
			b.current = null, m.commit(T(e), { detail: t });
		}
	}, ne = (e, t) => ({ [e]: t }), re = async (t) => {
		let n = e.actions[t];
		if (!n) return;
		if (v.current?.close(), v.current = null, !n.scene) {
			let e = n.run(x(), p.getState().params.exposure);
			return E(e, n.label, k(e), n.raw);
		}
		let r = p.getState().photoId, a;
		try {
			a = await pn(i);
		} catch {
			a = "no frame";
		}
		let o = p.getState();
		if (o.photoId === r && i.pipelines.effectiveId(o.params.displayTransform) === e.id) {
			if (a === "unsupported") v.current = d.notify({
				message: i.i18n.t(cr),
				tone: "warning"
			});
			else if (a === "no frame") v.current = d.notify({
				message: i.i18n.t(lr),
				tone: "warning"
			});
			else {
				let e = n.run(x(), a);
				E(e, n.label, k(e), n.raw);
			}
		}
	}, ie = (t, n) => {
		if ("when" in t && t.when && !t.when(S)) return null;
		switch (t.kind) {
			case "slider": return mr({
				label: t.label,
				tooltip: t.tooltip,
				unit: t.unit,
				value: S[t.key] * t.scale,
				min: t.min,
				max: t.max,
				step: t.step,
				defaultValue: (t.reset ?? C[t.key]) * t.scale,
				onChange: (e) => te.write(ne(t.key, e / t.scale)),
				onCommit: () => te.commit(t.label, D(String(t.key), x()[t.key]))
			});
			case "toggle": return J(d.Toggle, {
				key: t.key,
				checked: S[t.key],
				label: f(t.label),
				title: f(t.tooltip),
				onChange: (e) => E(ne(t.key, e), t.label, e ? "On" : "Off")
			});
			case "select": {
				let e = S[t.key], r = t.options.some(([t]) => t === e) ? e : t.options[1][0], i = J(d.Select, {
					key: t.key,
					ariaLabel: f(t.label),
					title: f(t.tooltip),
					value: String(r),
					options: t.options.map(([e, t]) => ({
						value: String(e),
						label: f(t)
					})),
					onChange: (e) => E(ne(t.key, Number(e)), t.label, D(String(t.key), Number(e)))
				});
				return n === 0 ? i : J(d.Field, {
					key: t.key,
					label: f(t.label)
				}, i);
			}
			case "action": {
				let n = e.actions[t.id]?.scene === !0 && !i.develop.captureFloatFrame, r = t.enabled !== void 0 && !t.enabled(S);
				return J(d.Button, {
					key: t.id,
					size: "sm",
					disabled: n || r,
					title: f(n ? cr : t.tooltip),
					onClick: () => void re(t.id)
				}, f(t.label));
			}
			case "graph": return J(Gn, {
				key: `graph-${n}`,
				...e.graph(S)
			});
			default: return e.special(t, S, te);
		}
	}, ae = (t) => {
		if (t.when && !t.when(S)) return null;
		let n = `${e.id}.open.${t.title}`, r = !t.collapsed || i.settings.get(n, !1), a = t.title.toLowerCase().replace(/^show /, ""), o = t.collapsed ? J(d.Button, {
			variant: "ghost",
			size: "sm",
			"aria-label": f(`${r ? "Hide" : "Show"} ${a}`),
			onClick: () => {
				i.settings.set(n, !r), y((e) => e + 1);
			}
		}, f(r ? "Hide" : "Show")) : void 0;
		return J(d.Section, {
			key: t.title,
			title: f(t.title),
			right: o
		}, r ? J(d.Stack, { gap: 2 }, ...t.controls.map(ie)) : null);
	}, A = (e, t, n) => J(d.Select, {
		key: e,
		ariaLabel: f(e),
		placeholder: f(e),
		value: "",
		options: t.map((e) => ({
			value: e,
			label: f(e)
		})),
		onChange: n
	}), j = e.tabs.filter((e) => !e.when || e.when(S)), oe = j.find((e) => e.value === g) ?? j[0], { presets: se, resets: M } = e;
	return J(d.Stack, { gap: 10 }, (t ?? 1) < 2 ? J("span", {
		title: f(sr),
		style: { alignSelf: "flex-start" }
	}, J(d.Badge, null, f("Older processing"))) : null, se ? A("Preset", se.map((e) => e.name), (t) => {
		let n = se.find((e) => e.name === t);
		n && E(n.params, `${e.name} preset: ${t}`, t, !0);
	}) : null, j.length > 1 ? J(d.SegmentedControl, {
		value: oe.value,
		options: j.map((e) => ({
			value: e.value,
			label: f(e.label),
			title: f(e.tooltip)
		})),
		onChange: (e) => {
			i.settings.set(h, e), _(e);
		}
	}) : null, M && oe.value === M.tab ? A("Reset primaries", Object.keys(M.sets), (t) => {
		let n = M.sets[t];
		n && E(n, `${e.name} reset primaries: ${t}`, t);
	}) : null, ...oe.sections.map(ae));
}
//#endregion
//#region src/index.ts
function Dr(e) {
	hn(e), e.registerPipeline(ut()), e.registerPipeline(Wt()), e.registerPipeline(Mn()), e.registerPanel({
		id: "parametric-tonemappers.panel",
		title: or,
		component: wr,
		defaultDock: {
			module: "develop",
			direction: "right",
			order: 4,
			width: 268
		},
		modules: ["develop"],
		onReset: Sr
	});
}
function Or() {}
//#endregion
export { Dr as activate, Or as deactivate };

//# sourceMappingURL=index.js.map