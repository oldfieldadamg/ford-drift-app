// The unsaved drawing, kept from one visit to the next. v4.8's draft is read once, but never written.
const OWN = 'frd_next_tb_draft', LIVE = 'frd_tb_draft';

/** { spec, closed, editId, name: as typed so far }, or nothing. */
export function openDraft(storage) {
  const read = key => { try { return storage.getItem(key); } catch { return null; } };
  try {
    const d = JSON.parse(read(OWN) ?? read(LIVE));
    return d?.spec && typeof d.spec === 'object' ? d : null;
  } catch { return null; }
}
/** draft: null when there is nothing unsaved; that is written too, so that v4.8's does not come back. */
export function saveDraft(storage, draft) {
  try { storage.setItem(OWN, JSON.stringify(draft)); } catch { /* full or blocked: then it is not kept */ }
}
