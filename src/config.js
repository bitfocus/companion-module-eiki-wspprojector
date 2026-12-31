export const DEFAULT_POLLING_RATE = 1000

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the projector',
			width: 12,
			default: '192.168.0.5',
			minLength: 1,
		},
		{ type: 'textinput', id: 'username', label: 'Username', width: 6, default: 'admin' },
		{
			type: 'secret-text',
			id: 'password',
			label: 'Password',
			description: 'The factory default is 0000',
			width: 6,
		},
		{
			type: 'checkbox',
			id: 'polling',
			label: 'Read the power state regularly',
			description: 'The feedback and the power variable need this',
			width: 6,
			default: false,
		},
		{
			type: 'number',
			id: 'pollingrate',
			label: 'Time between readings (ms)',
			width: 6,
			default: DEFAULT_POLLING_RATE,
			min: 100,
			max: 3600_000,
			isVisibleExpression: '$(options:polling)',
		},
	]
}
