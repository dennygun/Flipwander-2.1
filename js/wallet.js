/* Travel wallet: booking codes sync with the journey, attached files stay on this device. */
"use strict";

const walletDb = idb("flipwander-travel-wallet", 1, ["attachments"]);
const WALLET_TYPES = ["Flight", "Hotel", "Train", "Bus", "Car rental", "Activity", "Restaurant", "Insurance", "Passport / Visa", "Other"];
const fileSize = n => n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB";

function walletList(trip) {
  const list = [...trip.travelWallet].sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999"));
  return list.length ? h`<div class="wallet">${list.map(w => { const day = trip.days.findIndex(d => d.id === w.dayId), stop = w.stopId && findStop(trip.id, w.stopId); return h`<article class="pass" id="pass-${w.id}"><header><span class="eyebrow">${w.type}</span><button type="button" class="icon-btn" data-act="wallet-edit" data-item="${w.id}" aria-label="Edit ${w.title}">${icon("pencil")}</button></header>
      <h3>${w.title}</h3><p class="small muted">${[w.date && FW.formatDate(w.date, { weekday: "short", day: "numeric", month: "short", year: "numeric" }), day >= 0 && "Day " + (day + 1), stop && stop.stop.name, w.provider, w.location].filter(Boolean).join(" · ")}</p>
      ${w.reference && h`<button type="button" class="code" data-act="copy-code" data-code="${w.reference}" aria-label="Copy booking code ${w.reference}"><code>${w.reference}</code>${icon("copy")}</button>`}${w.notes && h`<p class="small">${w.notes}</p>`}
      ${w.attachmentId && h`<button type="button" class="btn small" data-act="wallet-file" data-item="${w.id}">${icon("file-text")} ${w.attachmentName} <small>${w.attachmentSize > 0 && fileSize(w.attachmentSize)}</small></button>`}</article>`; })}</div>`
    : h`<div class="empty flat">${icon("ticket")}<h2>Nothing here yet</h2><p>Keep flight numbers, booking codes and ticket files together, ready without a signal.</p></div>`;
}
function openWallet(focusId = "") {
  const trip = activeTrip();
  const d = openDialog({ title: "Travel wallet", eyebrow: trip.title, size: "lg", body: h`<div id="walletList">${walletList(trip)}</div><p class="small muted">Codes sync to your own account. Attached files stay on this device only. Nothing here is included when you share.</p><div class="btn-row end sticky"><button type="button" class="btn primary" data-act="wallet-add">${icon("plus")} Add a booking</button></div>` });
  const el = focusId && $("#pass-" + CSS.escape(focusId), d.el);
  if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("is-focus"); }
}
function openWalletForm(item = null, stopId = "") {
  const trip = activeTrip(), at = stopId ? findStop(trip.id, stopId) : null, w = item || {}, day = w.dayId || (at ? at.day.id : "");
  const d = openDialog({
    title: item ? "Edit booking" : "Add a booking", eyebrow: at ? at.stop.name : "", guard: true, body: h`<form data-submit="save-wallet" class="form"><div class="grid2">${field("Type", h`<select name="type">${options([...new Set([...WALLET_TYPES, ...(w.type ? [w.type] : [])])], w.type || (at && at.stop.category === "Stay" ? "Hotel" : at && at.stop.category === "Food & Drink" ? "Restaurant" : at ? "Activity" : "Flight"))}</select>`)}${field("Booking code", h`<input name="reference" value="${w.reference || ""}" autocapitalize="characters" autocomplete="off" spellcheck="false">`)}</div>
      ${field("Title", h`<input name="title" required maxlength="160" value="${w.title || (at ? at.stop.name : "")}" placeholder="e.g. Jakarta to Fukuoka, SQ 656" data-autofocus>`)}
      <div class="grid2">${field("Date", h`<input type="date" name="date" value="${w.date || (at ? FW.dayIso(trip, at.dayIndex) : "")}">`)}${field("Trip day", h`<select name="dayId">${options([["", "None"], ...trip.days.map((x, i) => [x.id, "Day " + (i + 1) + ": " + x.title])], day)}</select>`)}
      ${field("Company", h`<input name="provider" value="${w.provider || ""}">`)}${field("Place", h`<input name="location" value="${w.location || ""}">`)}</div>
      ${field("Notes", h`<textarea name="notes" rows="2">${w.notes || ""}</textarea>`)}
      ${field("Ticket file", h`<input type="file" name="file" accept="image/*,application/pdf">`, w.attachmentName ? "Now: " + w.attachmentName + ". Choose a file to replace it." : "PDF or photo up to 15 MB, kept on this device.")}
      <div class="btn-row end sticky">${item && h`<button type="button" class="btn danger-text" data-act="wallet-delete" data-item="${w.id}">Delete</button>`}<button class="btn primary">Save</button></div></form>`
  });
  d.itemId = w.id || ""; d.stopId = w.stopId || stopId; d.tripId = trip.id;
}
const refreshWallet = () => { const el = $("#walletList"); if (el) el.innerHTML = walletList(activeTrip()).s; };
on({
  wallet: el => openWallet(el.dataset.item),
  "wallet-add": () => openWalletForm(),
  "wallet-edit": el => openWalletForm(activeTrip().travelWallet.find(w => w.id === el.dataset.item)),
  "ticket-for": el => openWalletForm(null, el.dataset.stop),
  "copy-code": async el => toast(await copyText(el.dataset.code) ? "Copied " + el.dataset.code : "Copying is blocked in this browser"),
  "save-wallet": async form => {
    const d = topDialog(), v = formData(form), file = v.file && v.file.size ? v.file : null;
    if (file && file.size > 15 * 1048576) return toast("That file is over 15 MB. Choose a smaller one.");
    if (file && !/^image\/|^application\/pdf$/.test(file.type)) return toast("Only photos and PDF files can be attached");
    const id = d.itemId || "wallet_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    const next = { type: v.type, title: v.title.trim(), date: v.date, dayId: v.dayId, provider: v.provider.trim(), location: v.location.trim(), reference: v.reference.trim(), notes: v.notes.trim() };
    if (d.stopId) next.stopId = d.stopId;
    if (file) {
      Object.assign(next, { attachmentId: id + "_file", attachmentName: file.name, attachmentType: file.type, attachmentSize: file.size });
      await walletDb.put({ id: next.attachmentId, tripId: d.tripId, name: file.name, type: file.type, size: file.size, blob: file, savedAt: new Date().toISOString() });
    }
    const trip = findTrip(d.tripId), old = trip.travelWallet.find(w => w.id === id);
    if (old) Object.assign(old, next); else trip.travelWallet.push({ id, ...next, createdAt: new Date().toISOString() });
    d.close(); saveState(); render(); refreshWallet(); toast("Saved to your wallet");
  },
  "wallet-delete": el => { const t = activeTrip(); closeDialog(); undoable("Booking removed", () => { t.travelWallet = t.travelWallet.filter(w => w.id !== el.dataset.item); }); refreshWallet(); },
  "wallet-file": async el => {
    const w = activeTrip().travelWallet.find(x => x.id === el.dataset.item), tab = window.open("", "_blank"); // opened now, or the browser blocks it after the wait
    const f = await walletDb.get(w.attachmentId).catch(() => null);
    if (!f || !f.blob) { if (tab) tab.close(); return toast("This file is on the device where you added it"); }
    const url = URL.createObjectURL(f.blob);
    if (tab) tab.location = url; else { const a = document.createElement("a"); a.href = url; a.download = f.name; a.click(); }
    setTimeout(() => URL.revokeObjectURL(url), 120000);
  }
});
