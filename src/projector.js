import { InstanceStatus } from '@companion-module/base'

const TIMEOUT = 10_000
const RETRY_INTERVAL = 5000

export class Projector {
	/** @type {boolean | undefined} */
	power

	#url
	#headers
	#pollInterval
	#events
	#abort = new AbortController()
	#timer

	/**
	 * @param {{ host: string, username: string, password: string, pollInterval?: number }} options
	 * @param {{ onStatus: Function, onLog: Function, onPower: Function }} events
	 */
	constructor({ host, username, password, pollInterval }, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the projector')
			return
		}
		this.#url = `http://${host}/protect/execPwr.cgi`
		this.#headers = { Authorization: `Basic ${Buffer.from(`${username}:${password}`, 'latin1').toString('base64')}` }
		this.#pollInterval = pollInterval
		events.onStatus(pollInterval ? InstanceStatus.Connecting : InstanceStatus.Ok)
	}

	destroy() {
		clearTimeout(this.#timer)
		this.#abort.abort()
	}

	/** Reads the power state again and again until destroy() is called */
	async poll() {
		if (!this.#url || !this.#pollInterval) return
		const answer = await this.#request('')
		if (this.#abort.signal.aborted) return
		if (answer !== undefined) {
			const power = answer.includes('1')
			if (power !== this.power) {
				this.power = power
				this.#events.onPower()
			}
		}
		const delay = answer === undefined ? Math.max(this.#pollInterval, RETRY_INTERVAL) : this.#pollInterval
		this.#timer = setTimeout(() => this.poll(), delay)
	}

	/** @param {boolean} on */
	async setPower(on) {
		if (this.#url) await this.#request(`?PWRCHG=${on ? 1 : 2}`)
	}

	/** @returns the answer, or undefined if the request failed */
	async #request(query) {
		try {
			const res = await fetch(this.#url + query, {
				headers: this.#headers,
				signal: AbortSignal.any([this.#abort.signal, AbortSignal.timeout(TIMEOUT)]),
			})
			const answer = await res.text()
			if (res.status === 401) {
				this.#events.onStatus(InstanceStatus.AuthenticationFailure, 'Wrong username or password')
				return
			}
			if (!res.ok) throw new Error(`The projector answered with ${res.status} ${res.statusText}`.trim())
			this.#events.onStatus(InstanceStatus.Ok)
			return answer
		} catch (err) {
			if (this.#abort.signal.aborted) return
			const message = err.cause?.message ?? err.message
			if (query) this.#events.onLog('error', `Switching the power failed: ${message}`)
			this.#events.onStatus(InstanceStatus.ConnectionFailure, message)
		}
	}
}
