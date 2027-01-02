const $ = id => document.getElementById(id);
const fmt = d => d.toISOString().slice(0, 10);
$('start').value = fmt(new Date(Date.now() + 86400000));
$('preset').addEventListener('change',e=>{if(!e.target.value)return;const[o,d]=e.target.value.split('|');$('origin').value=o;$('dest').value=d;});
$('copy').addEventListener('click',()=>navigator.clipboard?.writeText($('receipt').textContent));
const PEAK=['2027-01-01','2027-01-02','2027-01-03','2027-01-14','2027-01-15','2027-01-18'];
$('build').addEventListener('click', () => {
  const origin = $('origin').value.trim().toUpperCase();
  const dests = $('dest').value.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  const start = new Date($('start').value + 'T12:00:00');
  const days = Math.min(31, Math.max(1, Number($('days').value) || 1));
  const extras = Number($('extras').value) || 0;
  const ground = Number($('ground').value) || 0;
  const hotel = Number($('hotel').value) || 0;
  const taxEstimate = $('type').value === 'one' ? 15.41 : 30.82;
  const total = taxEstimate + extras + ground + hotel;
  $('receipt').textContent =
    `Receipt: origin=${origin} | destinations=${dests.join(',')} | start=${fmt(start)} | days=${days}\n` +
    `taxes_est=$${taxEstimate.toFixed(2)} extras=$${extras} ground=$${ground} hotel=$${hotel}\n` +
    `true_cost_est=$${total.toFixed(2)} | peak_dates_in_range=${Array.from({length:days},(_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return fmt(d)}).filter(x=>PEAK.includes(x)).join(',')||'none_known'} | peak_charge=unknown_check_frontier | seat=unknown_until_search\n` +
    `Domestic GoWild booking generally opens day before departure. Confirm on Frontier.`;
  const links = $('links'); links.innerHTML = '';
  for (const dest of dests) {
    for (let i = 0; i < days; i++) {
      const d = new Date(start); d.setDate(d.getDate() + i);
      const a = document.createElement('a');
      a.href = `https://www.flyfrontier.com/flight/search?origin=${origin}&destination=${dest}&departureDate=${fmt(d)}`;
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = `${origin} to ${dest} ${fmt(d)} on Frontier`;
      links.appendChild(a);
      if ($('type').value !== 'one') {
        const r=document.createElement('a');
        r.href=`https://www.flyfrontier.com/flight/search?origin=${dest}&destination=${origin}&departureDate=${fmt(d)}`;
        r.target='_blank'; r.rel='noopener'; r.textContent=`  return ${dest} to ${origin} ${fmt(d)}`;
        links.appendChild(r);
      }
    }
  }
  chrome.storage?.local.get(['hunts'],v=>{const hunts=[{origin,dests,start:fmt(start),days,total,at:Date.now()},...(v.hunts||[])].slice(0,10);chrome.storage.local.set({hunts,lastHunt:hunts[0]});$('saved').textContent='Saved hunts: '+hunts.map(h=>`${h.origin} ${h.start} $${h.total.toFixed(2)}`).join(' | ');});
});
