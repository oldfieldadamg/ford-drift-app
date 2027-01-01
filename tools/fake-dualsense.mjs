/** A made-up DualSense for the checks, by cable, run inside the page before its scripts: window.hid = { sent: the messages it got, now: what its player does }. Allowed after the first question, also on the next visit. */
export function onPage() {
  const heard = new Set(), hid = { sent: [], now: { x: 128, l2: 0, r2: 0, face: 8 } }, allowed = () => localStorage.getItem('fake_dualsense') === 'yes';
  const device = {
    vendorId: 0x054c, productId: 0x0ce6, productName: 'DualSense Wireless Controller', opened: false,
    collections: [{ usagePage: 1, usage: 5, inputReports: [{ reportId: 1 }], outputReports: [{ reportId: 2 }] }],
    async open() { this.opened = true; }, async close() { this.opened = false; }, async sendReport(id, data) { hid.sent.push([...data]); }, async receiveFeatureReport() { return new DataView(new ArrayBuffer(8)); },
    addEventListener: (kind, f) => heard.add(f), removeEventListener: (kind, f) => heard.delete(f),
  };
  setInterval(() => {
    if (!device.opened) return;
    const d = new DataView(new ArrayBuffer(63)), { x, l2, r2, face } = hid.now;
    [x, 128, 128, 128, l2, r2, 0, face].forEach((v, i) => d.setUint8(i, v));
    for (const f of heard) f({ device, reportId: 1, data: d });
  }, 8);
  Object.defineProperty(Navigator.prototype, 'hid', { configurable: true, get: () => ({
    addEventListener() {}, async getDevices() { return allowed() ? [device] : []; },
    async requestDevice() { if (!navigator.userActivation.isActive) throw new DOMException('Must be handling a user gesture', 'SecurityError'); localStorage.setItem('fake_dualsense', 'yes'); return [device]; },
  }) });
  window.hid = hid;
}
