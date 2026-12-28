export function inr(n) {
  return '₹' + Number(n || 0).toLocaleString('en-IN');
}

export function inrExact(n) {
  return (
    '₹' +
    Number(n || 0).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

export function calcGst(base) {
  return Math.round(Number(base || 0) * 0.05);
}

export function isGenderPricing(cat) {
  return cat === 'Group Experiences' || cat === 'Things to Do';
}

export function getFromPrice(ev) {
  return isGenderPricing(ev.category)
    ? Math.min(ev.malePrice, ev.femalePrice)
    : ev.price;
}

export function calcPaymentBreakdown(unitTicketPrice, qty) {
  const safeQty = Math.max(1, Number(qty || 1));
  const ticketPrice = Number((unitTicketPrice * safeQty).toFixed(2));
  const spotlyteFee = Number((ticketPrice * 0.05).toFixed(2));
  const gstOnFee = Number((spotlyteFee * 0.18).toFixed(2));
  const rawTotal = ticketPrice + spotlyteFee + gstOnFee;
  const amountPaid = Math.round(rawTotal);
  const roundOff = Number((amountPaid - rawTotal).toFixed(2));
  return { ticketPrice, spotlyteFee, gstOnFee, roundOff, amountPaid };
}

export function getEventGstState(ev) {
  const cityStateMap = {
    Mumbai: 'Maharashtra',
    Delhi: 'Delhi',
    Kolkata: 'West Bengal',
    Bengaluru: 'Karnataka',
    Shimla: 'Himachal Pradesh',
  };
  return ev?.state || (ev?.city ? cityStateMap[ev.city] : undefined) || 'West Bengal';
}

export function fmtDate(iso) {
  if (!iso) return 'TBD';
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function fmtTimeAMPM(hhmm) {
  if (!hhmm) return '';
  const [hStr, mStr] = hhmm.split(':');
  let h = parseInt(hStr, 10);
  const m = mStr || '00';
  if (Number.isNaN(h)) return hhmm;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${String(h).padStart(2, '0')}:${m} ${ampm}`;
}

export function getInitials(name) {
  return (name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getPlaceholderImg(title, size = '800x500') {
  return `https://placehold.co/${size}/162038/FF3D9A?text=${encodeURIComponent(title)}`;
}
