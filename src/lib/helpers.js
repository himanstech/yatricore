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

export function getEventGstState(ev, cityToState = {}) {
  return ev?.state || (ev?.city ? cityToState[ev.city] : undefined) || '';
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

export function getEventDurationLabel(ev) {
  if (!ev) return '';
  if (ev.category === 'Group Trips') {
    const hasDays = ev.durationDays !== null && ev.durationDays !== undefined;
    const hasNights = ev.durationNights !== null && ev.durationNights !== undefined;
    if (hasDays || hasNights) {
      const d = hasDays ? Math.max(0, Math.floor(Number(ev.durationDays) || 0)) : 0;
      const n = hasNights ? Math.max(0, Math.floor(Number(ev.durationNights) || 0)) : 0;
      return n > 0 ? `${d}D / ${n}N` : `${d}D`;
    }
  } else {
    const hasHours = ev.durationHours !== null && ev.durationHours !== undefined;
    const hasMins = ev.durationMinutes !== null && ev.durationMinutes !== undefined;
    if (hasHours || hasMins) {
      const h = hasHours ? Math.max(0, Math.floor(Number(ev.durationHours) || 0)) : 0;
      const m = hasMins ? Math.min(59, Math.max(0, Math.floor(Number(ev.durationMinutes) || 0))) : 0;
      const parts = [];
      if (h > 0) parts.push(`${h} ${h === 1 ? 'Hour' : 'Hours'}`);
      if (m > 0) parts.push(`${m} ${m === 1 ? 'Min' : 'Mins'}`);
      if (parts.length > 0) return parts.join(' ');
    }
  }
  return ev.duration || '';
}

export function getEventDepartureCity(ev) {
  return ev?.departureCity || ev?.city || '';
}

export function getEventTime(ev) {
  return ev?.departureTime || ev?.startTime || '';
}

export function getCategoryLabel(cat) {
  if (cat === 'Group Trips') return 'Trips';
  if (cat === 'Group Experiences') return 'Experiences';
  if (cat === 'Things to Do') return 'Activities';
  if (cat === 'All') return 'All Events';
  return cat || '';
}

export function getPlaceholderImg(title, size = '800x500') {
  return `https://placehold.co/${size}/141416/FF3D9A?text=${encodeURIComponent(title)}`;
}
