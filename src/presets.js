import { combineRgb } from '@companion-module/base'
import { ACTIVE_STYLE } from './feedbacks.js'

/** @param {string} label of the connection, for its variables */
export function getPresets(label) {
	const preset = (name, actionId, state) => ({
		type: 'simple',
		name,
		style: {
			text: `${name}\\n$(${label}:power)`,
			size: 18,
			color: combineRgb(255, 255, 255),
			bgcolor: combineRgb(0, 0, 0),
		},
		steps: [{ down: [{ actionId, options: {} }], up: [] }],
		feedbacks: [{ feedbackId: 'powerState', options: { state }, style: ACTIVE_STYLE }],
	})
	return {
		structure: [{ id: 'power', name: 'Power', definitions: ['powerOn', 'powerOff'] }],
		presets: { powerOn: preset('Power On', 'powerOn', 'true'), powerOff: preset('Power Off', 'powerOff', 'false') },
	}
}
