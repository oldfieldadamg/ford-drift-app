// Runs inside the live game's page (see golden.mjs): where v4.8 puts a run online, and what it sends. Nothing is sent: fetch only writes down.
/* global save, G, FBL, FBL_CFG, TRACK_DEFS, prepTrack, v27GM, fblBoardOf, fblDefaultBoard, fblFmt, fblTop, fblPost, fbnClaim, fctUpload, fctDelete, fctFetchList */
export function installOnlineRecorder() {
  const copy = v => JSON.parse(JSON.stringify(v));
  /** runs, next, values: from app/test/online-cases.js. own: ids of drawn tracks in the save. */
  window.__online = async ({ runs, next, values, own }) => {
    const out = { boards: {}, next: [], values: [], sent: {} };
    for (const [name, r] of Object.entries(runs)) {
      const c = copy(r.c);
      prepTrack(c.track);
      if (r.done === undefined) delete r.done;
      save.opts.time = r.secs ?? 90;
      Object.assign(v27GM(), { diff: 'med' }, r.gm);
      const b = fblBoardOf(c, r.done);
      out.boards[name] = copy(b ? [].concat(b) : []);
    }
    for (const [track, gm, secs] of next) { save.gm = { ...gm }; save.opts.time = secs; out.next.push(fblDefaultBoard(track)); }
    for (const [board, v] of values) out.values.push(fblFmt(board, v));

    let asked = [];
    window.fetch = async (url, init = {}) => {
      asked.push([url.replace(/key=[^&]*/, 'key=x').replaceAll(FBL_CFG.projectId, 'made-up'), init.method || 'GET', init.body ? JSON.parse(init.body.replaceAll(FBL_CFG.projectId, 'made-up')) : null]);
      const read = /names|scores\/|trackData/.test(url);
      return { ok: !read, status: read ? 404 : 200, json: async () => [] };
    };
    FBL.tok = { uid: 'me', id: 'ticket', rt: 'more', exp: Date.now() + 1e9, pid: FBL_CFG.projectId };
    const watch = async (name, f) => { asked = []; await f(); out.sent[name] = copy(asked); };
    await watch('claim', () => fbnClaim('Ann Lee'));
    save.driver = 'Ann Lee';
    save.nameOk = `${FBL_CFG.projectId}|ann lee`;
    await watch('post', () => fblPost('ta~fair~3', 183.335, 'Ford GT', 'best lap 1:00.10'));
    await watch('top', () => fblTop('v4.8', 'drift~fair~90', 10));
    await watch('list', () => fctFetchList());
    for (const id of own) await watch(`share ${id}`, () => fctUpload(id));
    await watch('remove', () => fctDelete('me_c1'));
    return out;
  };
}
