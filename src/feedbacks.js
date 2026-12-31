import { combineRgb } from '@companion-module/base'

export const ACTIVE_STYLE = { color: combineRgb(255, 255, 255), bgcolor: combineRgb(255, 0, 0) }

export function getFeedbacks(instance) {
	return {
		powerState: {
			type: 'boolean',
			name: 'Power is on or off',
			defaultStyle: ACTIVE_STYLE,
			options: [
				{
					type: 'dropdown',
					id: 'state',
					label: 'State',
					default: 'false',
					choices: [
						{ id: 'false', label: 'Off' },
						{ id: 'true', label: 'On' },
					],
				},
			],
			callback: ({ options }) => String(instance.device?.power) === options.state,
		},
	}
}
