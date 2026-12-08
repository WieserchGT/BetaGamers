import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test from "node:test";
import { VoiceConnectionStatus } from "@discordjs/voice";
import { waitForVoiceReady } from "../dist/utils/voiceConnection.js";

test("waits for the voice connection to become ready before playback", async () => {
	const connection = new EventEmitter();
	connection.state = { status: VoiceConnectionStatus.Signalling };

	const ready = waitForVoiceReady(connection);
	setImmediate(() => {
		connection.state = { status: VoiceConnectionStatus.Ready };
		connection.emit(VoiceConnectionStatus.Ready);
	});

	assert.equal(await ready, connection);
});
