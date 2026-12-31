import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_POLLING_RATE, getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { getPresets } from './presets.js'
import { Projector } from './projector.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class EikiInstance extends InstanceBase {
	/** @type {Projector | undefined} */
	device

	async init(config, _isFirstInit, secrets) {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableDefinitions({ module_state: { name: 'Module State' }, power: { name: 'Power State' } })
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)
		await this.configUpdated(config, secrets)
	}

	async configUpdated(config, secrets) {
		await this.destroy()
		this.setVariableValues({ power: undefined })
		this.device = new Projector(
			{
				host: config.host,
				username: config.username ?? '',
				password: secrets?.password ?? '',
				pollInterval: config.polling ? config.pollingrate || DEFAULT_POLLING_RATE : undefined,
			},
			{
				onStatus: (status, message) => {
					this.updateStatus(status, message)
					if (status !== InstanceStatus.Connecting)
						this.setVariableValues({ module_state: status === InstanceStatus.Ok ? 'OK' : 'Error' })
				},
				onLog: (level, message) => this.log(level, message),
				onPower: () => {
					this.setVariableValues({ power: this.device.power ? 'On' : 'Off' })
					this.checkFeedbacks('powerState')
				},
			},
		)
		this.checkAllFeedbacks()
		void this.device.poll()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
