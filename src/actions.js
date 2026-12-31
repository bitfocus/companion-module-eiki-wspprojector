export function getActions(instance) {
	const power = (name, on) => ({ name, options: [], callback: () => instance.device?.setPower(on) })
	return { powerOn: power('Power On', true), powerOff: power('Power Off', false) }
}
