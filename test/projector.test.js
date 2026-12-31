import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { test } from 'node:test'
import { Projector } from '../src/projector.js'

test('reads and switches the power', async (t) => {
	let on = false
	const server = http
		.createServer((req, res) => {
			if (req.headers.authorization !== `Basic ${btoa('admin:0000')}`) res.statusCode = 401
			else if (req.url === '/protect/execPwr.cgi?PWRCHG=1') on = true
			res.end(on ? '1' : '0')
		})
		.listen(0, '127.0.0.1')
	await once(server, 'listening')
	const devices = []
	t.after(() => {
		for (const device of devices) device.destroy()
		server.close()
		server.closeAllConnections()
	})
	const connect = (password) => {
		const statuses = []
		const device = new Projector(
			{ host: `127.0.0.1:${server.address().port}`, username: 'admin', password, pollInterval: 60_000 },
			{ onStatus: (status) => statuses.push(status), onLog: () => {}, onPower: () => {} },
		)
		devices.push(device)
		return { device, statuses }
	}
	const { device } = connect('0000')
	await device.poll()
	assert.equal(device.power, false)
	await device.setPower(true)
	await device.poll()
	assert.equal(device.power, true)

	const refused = connect('wrong')
	await refused.device.poll()
	assert.equal(refused.statuses.at(-1), 'authentication_failure')
})
