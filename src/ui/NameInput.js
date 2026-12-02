/**
 * A small "What's their name?" box with the phone keyboard.
 * Plain HTML on top of the game (typing inside a canvas doesn't bring up phone keyboards).
 * Calls onDone(name) with the new name, or doesn't call it if cancelled.
 */
export function askName(current, onDone) {
  const el = document.createElement('div');
  el.style.cssText = [
    'position:fixed', 'inset:0', 'z-index:30', 'display:flex', 'align-items:center', 'justify-content:center',
    'background:rgba(27,27,36,.6)', 'font-family:"Arial Black",Arial,sans-serif',
  ].join(';');
  el.innerHTML = `
    <div style="background:#f2e6c9;border:4px solid #2b2b35;border-radius:20px;padding:22px;width:min(80vw,360px);text-align:center">
      <div style="font-size:22px;color:#2b2b35;margin-bottom:14px">Their name?</div>
      <input maxlength="12" style="width:100%;box-sizing:border-box;font:24px 'Arial Black',Arial,sans-serif;
        text-transform:uppercase;text-align:center;padding:10px;border:3px solid #2b2b35;border-radius:12px">
      <div style="display:flex;gap:12px;margin-top:16px">
        <button data-act="cancel" style="flex:1;font:18px 'Arial Black',Arial;padding:12px;border:3px solid #2b2b35;border-radius:12px;background:#ddd">Cancel</button>
        <button data-act="ok" style="flex:1;font:18px 'Arial Black',Arial;padding:12px;border:3px solid #2b2b35;border-radius:12px;background:#4cc35a;color:#fff">OK</button>
      </div>
    </div>`;
  document.body.appendChild(el);
  const input = el.querySelector('input');
  input.value = current;
  input.focus();
  input.select();

  const close = (save) => {
    el.remove();
    const name = input.value.trim().toUpperCase();
    if (save && name) onDone(name);
  };
  el.querySelector('[data-act=ok]').addEventListener('click', () => close(true));
  el.querySelector('[data-act=cancel]').addEventListener('click', () => close(false));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') close(true);
    if (e.key === 'Escape') close(false);
  });
}
