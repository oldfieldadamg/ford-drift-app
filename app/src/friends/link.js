// A direct connection between two browsers (WebRTC). Ways through it: fast, where a message that gets lost stays lost, for the cars; sure, for everything that has to arrive; and the voice (voice.js), which has its place from the beginning, so that a microphone can go on and off without the two having to agree again.
// What they need to find each other, one text each way, is carried by somebody else: meet.js, or the host for two guests.
// max-bundle: voice and messages go the same way, so the addresses stand in the text once (the database takes 12,000 letters).
const HELPERS = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]; // they only tell a browser under which address it is seen from outside. Nothing of the game goes there
const SEARCH = 2500, FULL = 6000; // ms to look for addresses; bytes that wait to go out: a newer message is on its way anyway

export const canLink = () => typeof RTCPeerConnection === 'function';

/** on: { open(), fast(buffer), sure(text), closed(), hears(track) }. hears: the other side's voice, silent until they talk. */
export function createLink(on) {
  const pc = new RTCPeerConnection({ iceServers: HELPERS, bundlePolicy: 'max-bundle' }), fast = pc.createDataChannel('fast', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 }), sure = pc.createDataChannel('sure', { negotiated: true, id: 1 });
  let over = false, told = false, sender, mic = null;
  fast.binaryType = 'arraybuffer';
  const ready = () => { if (!told && fast.readyState === 'open' && sure.readyState === 'open') { told = true; on.open(); } };
  const end = () => { if (over) return; over = true; pc.close(); on.closed(); };
  fast.onopen = sure.onopen = ready;
  fast.onmessage = e => { if (e.data instanceof ArrayBuffer) on.fast(e.data); };
  sure.onmessage = e => { if (typeof e.data === 'string' && e.data.length < 20000) on.sure(e.data); };
  fast.onclose = sure.onclose = end;
  pc.ontrack = e => { if (e.track.kind === 'audio') on.hears?.(e.track); };
  const talk = () => { sender?.replaceTrack(mic).catch(e => console.info('No voice', e)); };
  pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') end(); };
  /** Sets our side and waits until the addresses are found. */
  async function mine(description) {
    await pc.setLocalDescription(description);
    if (pc.iceGatheringState !== 'complete') await new Promise(done => { const t = setTimeout(done, SEARCH); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); done(); } }); });
    return pc.localDescription.sdp;
  }
  return {
    get open() { return told && !over; },
    async offer() { sender = pc.addTransceiver('audio', { direction: 'sendrecv' }).sender; talk(); return mine(await pc.createOffer()); },
    async answer(sdp) { await pc.setRemoteDescription({ type: 'offer', sdp }); const t = pc.getTransceivers().find(x => x.receiver.track?.kind === 'audio'); if (t) { t.direction = 'sendrecv'; ({ sender } = t); talk(); } return mine(await pc.createAnswer()); },
    accept: sdp => pc.setRemoteDescription({ type: 'answer', sdp }),
    fast(buffer) { if (fast.readyState === 'open' && fast.bufferedAmount < FULL) try { fast.send(buffer); } catch { /* it is closing */ } },
    sure(text) { if (sure.readyState === 'open') try { sure.send(text); } catch { /* the same */ } },
    close: end,
    /** track: of our microphone, or null. */
    talk(track) { if (track !== mic) { mic = track; talk(); } },
    /** How the two are joined: 'same network', 'internet' or ''. */
    async way() {
      const stats = [...(await pc.getStats()).values()], pair = stats.find(s => s.type === 'candidate-pair' && s.nominated && s.state === 'succeeded') || stats.find(s => s.type === 'candidate-pair' && s.state === 'succeeded'), its = id => stats.find(s => s.id === id)?.candidateType;
      if (!pair) return '';
      return its(pair.localCandidateId) === 'host' && its(pair.remoteCandidateId) === 'host' ? 'same network' : 'internet';
    },
  };
}
