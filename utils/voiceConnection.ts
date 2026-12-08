import { entersState, VoiceConnectionStatus } from "@discordjs/voice";
import type { VoiceConnection } from "@discordjs/voice";

export function waitForVoiceReady(connection: VoiceConnection): Promise<VoiceConnection> {
  return entersState(connection, VoiceConnectionStatus.Ready, 30_000);
}
