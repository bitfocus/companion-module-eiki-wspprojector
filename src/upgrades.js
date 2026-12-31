import { DEFAULT_POLLING_RATE } from './config.js'

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: the password moved to the secrets store, the polling rate was text, and logging the requests was a setting
	(_context, { config, secrets }) => {
		const result = { updatedConfig: null, updatedSecrets: null, updatedActions: [], updatedFeedbacks: [] }
		if (config) {
			if (config.password !== undefined)
				result.updatedSecrets = { ...secrets, password: secrets?.password || config.password }
			delete config.password
			delete config.verbose
			config.pollingrate = Number(config.pollingrate) || DEFAULT_POLLING_RATE
			result.updatedConfig = config
		}
		return result
	},
]
