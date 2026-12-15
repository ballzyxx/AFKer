// Version 1.2.6

module.exports = function afker(mod) {

	let enabled = true,
		lasttimemoved = Date.now(),
		blockedAt = 0;

	mod.game.on('enter_game', () => { // Bloodmoon: a new character starts with a fresh timer
		lasttimemoved = Date.now()
		blockedAt = 0
	})

	mod.hook('C_PLAYER_LOCATION', 5, event => {
		if([0,1,5,6].indexOf(event.type) > -1) // running / walking / jumping / jumping (steep terrain)
			lasttimemoved = Date.now()
	})

	mod.hook('C_PLAYER_FLYING_LOCATION', 4, event => {
		if (event.type !== 0) // Bloodmoon: flying counts as moving (0 = hovering in place does not)
			lasttimemoved = Date.now()
	})

	// Prevents you from being logged out after not moving for 1 hour.
	// Bloodmoon: a second "Change character" 1-30 s after a blocked one goes through, so you can still switch.
	// The hook also sees clicks another mod already blocked (filter silenced: null): collect-event-rewards and
	// Rootbeer use the same rule, so one second click is enough for all of them.
	mod.hook('C_RETURN_TO_LOBBY', 'raw', { filter: { silenced: null } }, (code, data) => {
		const now = Date.now(), last = blockedAt
		if (data.$silenced) { blockedAt = now; return } // already blocked by another mod: remember the click, never unblock it
		if (!enabled || now - lasttimemoved < 3600000) return
		if (last && now - last >= 1000 && now - last <= 30000) { blockedAt = 0; return } // second click: let it through
		blockedAt = now
		if (!last || now - last > 30000)
			mod.command.message('AFKer blocked the return to character select (no movement for 1 hour). Move, or click it again within 30 seconds to go.')
		return false
	})

	// ################# //
	// ### Chat Hook ### //
	// ################# //

	mod.command.add('afk', () => {
		enabled = !enabled
		mod.command.message('AFKer ' + (enabled ? '<font color="#56B4E9">enabled</font>' : '<font color="#E69F00">disabled</font>'))
		console.log('AFKer ' + (enabled ? 'enabled' : 'disabled'))
	})
}