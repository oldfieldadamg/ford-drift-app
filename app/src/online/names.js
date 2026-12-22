// Driver names: the first player to claim one has it. The rules of the database accept results and tracks only under the writer's own name.
export const RULE = 'Use 3 to 16 letters, numbers, spaces, _ or -, starting and ending with a letter or a number.';
export const tidy = name => String(name || '').trim().replace(/\s+/g, ' ');
export const valid = name => /^[A-Za-z0-9][A-Za-z0-9 _-]{1,14}[A-Za-z0-9]$/.test(name) && !/\s\s/.test(name);

/** store: from store.js. save(): the player's save, where the name (driver) and whether it is claimed (nameOk) are kept. changed(): it has to be written. */
export function createNames({ store, save, changed }) {
  const mark = (name, uid) => `${store.projectId}|${name.toLowerCase()}|${uid}`;
  const now = () => { const n = tidy(save().driver); return valid(n) ? n : ''; };
  /** true: it is this player's. false: somebody else has it. */
  async function claim(name) {
    const { uid } = await store.signIn(), path = `names/${name.toLowerCase()}`, owner = async () => (await store.get(path))?.uid;
    const has = await owner();
    if (has) return has === uid;
    try { await store.write([{ path, fields: { uid, name }, fresh: true }]); return true; } catch (e) {
      const other = await owner(); // two players at the same moment
      if (!other) throw e;
      return other === uid;
    }
  }
  const keep = (name, uid) => { Object.assign(save(), { driver: name, nameOk: uid ? mark(name, uid) : '' }); changed(); };
  return {
    /** The driver name, or '' while there is none. */
    get name() { return now(); },
    /** Takes a name. Returns 'ok', 'taken', or 'later' when the server cannot be asked now; then it is claimed before the first result. */
    async take(name) {
      try { if (!await claim(name)) return 'taken'; } catch (e) { console.info(e); keep(name); return 'later'; }
      keep(name, store.uid);
      return 'ok';
    },
    /** Before anything is written: the name has to be the player's own. */
    async ensure() {
      const name = now();
      if (!name) throw new Error('there is no driver name yet');
      const { uid } = await store.signIn();
      if (save().nameOk === mark(name, uid)) return name;
      if (!await claim(name)) { save().driver = ''; changed(); throw Object.assign(new Error(`the driver name \u201c${name}\u201d belongs to another player. Pick a new one`), { taken: true }); }
      keep(name, uid);
      return name;
    },
    /** The server refused something: look at the name again next time. */
    doubt() { save().nameOk = ''; changed(); },
  };
}
