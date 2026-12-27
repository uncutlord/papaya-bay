// Handing a file to the player. Inside Claude the page asks the app to save it; on the website the browser downloads it.
const inside = () => typeof window.claude?.use === 'function';
let door = null;
/** Ask early, so the answer is ready when a button is pressed. */
export const readyFiles = () => { if (inside()) door ??= Promise.resolve(window.claude.use('downloads')).catch(() => null); };
/** 'saved', 'no' if the player said no, or null if files cannot be saved here. */
export async function giveFile(filename, text) { // text, or a Blob
  if (inside()) { readyFiles(); const d = await Promise.race([door, new Promise(r => setTimeout(r, 5000, null))]); if (!d) return null; try { await d.save({ filename, data: text }); return 'saved'; } catch (e) { return ['declined', 'rate_limited'].includes(e?.code) ? 'no' : null; } }
  try { const a = document.createElement('a'), u = URL.createObjectURL(text instanceof Blob ? text : new Blob([text], { type: 'application/json' })); a.href = u; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); return 'saved'; } catch { return null; }
}
