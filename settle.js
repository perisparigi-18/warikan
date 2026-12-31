// Who pays whom. All amounts are whole cents.
// balances: [{ id, v }] where v > 0 is owed money and v < 0 owes it. The values add up to zero.

// The fewest payments that settle everyone. n people need n - k payments, where k is the largest number of
// separate subsets that already cancel out among themselves, so we look for the split with the most subsets.
export function fewest(balances) {
  const b = balances.filter(x => x.v), n = b.length;
  if (!n) return [];
  if (n > 16) return pairOff(b);            // exact search gets slow past 16 people; this is still at most n - 1
  const size = 1 << n, sum = new Array(size).fill(0), best = new Int8Array(size), from = new Int8Array(size);
  for (let m = 1; m < size; m++) {
    const low = 31 - Math.clz32(m & -m);
    sum[m] = sum[m & (m - 1)] + b[low].v;
    let top = -1;
    for (let i = 0; i < n; i++) if (m >> i & 1 && best[m ^ 1 << i] > top) { top = best[m ^ 1 << i]; from[m] = i; }
    best[m] = top + (sum[m] === 0 ? 1 : 0);
  }
  const out = [];
  let group = [];
  for (let m = size - 1; m; m ^= 1 << from[m]) {
    if (sum[m] === 0 && group.length) { out.push(...pairOff(group)); group = []; }
    group.push(b[from[m]]);
  }
  out.push(...pairOff(group));
  return out.sort((x, y) => y.v - x.v);
}

// Settles one subset. Any order of people gives the same number of payments, so try many orders and keep the one
// where nobody has to make, or deal with, more payments than necessary.
function pairOff(list) {
  const owe = list.filter(x => x.v < 0).map(x => ({ id: x.id, v: -x.v })), get = list.filter(x => x.v > 0), big = (x, y) => y.v - x.v;
  let best = null, score = Infinity, seed = 7;
  const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { seed = seed * 48271 % 2147483647; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  for (let t = 0; t < (list.length > 3 ? 1500 : 1); t++) {
    const o = (t ? mix(owe) : [...owe].sort(big)).map(x => ({ ...x })), g = (t ? mix(get) : [...get].sort(big)).map(x => ({ ...x })), out = [], pays = {}, all = {};
    for (let i = 0, j = 0; i < o.length && j < g.length;) {
      const v = Math.min(o[i].v, g[j].v);
      out.push({ from: o[i].id, to: g[j].id, v });
      pays[o[i].id] = (pays[o[i].id] || 0) + 1;
      all[o[i].id] = (all[o[i].id] || 0) + 1; all[g[j].id] = (all[g[j].id] || 0) + 1;
      if (!(o[i].v -= v)) i++;
      if (!(g[j].v -= v)) j++;
    }
    const s = out.length * 1e6 + Math.max(0, ...Object.values(pays)) * 1e4 + Math.max(0, ...Object.values(all)) * 100;
    if (s < score) { score = s; best = out; }
  }
  return best;
}

// Everyone pays back exactly the people who paid for them. entries: [{ p: payer, a, sh: [{ i, c }] }]
export function direct(entries) {
  const d = {};
  for (const e of entries) for (const { i, c } of e.sh || []) if (i !== e.p && c) {
    const [x, y, s] = i < e.p ? [i, e.p, 1] : [e.p, i, -1];
    d[x + '|' + y] = (d[x + '|' + y] || 0) + s * c;
  }
  return Object.entries(d).filter(([, v]) => v).map(([k, v]) => {
    const [x, y] = k.split('|');
    return v > 0 ? { from: x, to: y, v } : { from: y, to: x, v: -v };
  }).sort((x, y) => y.v - x.v);
}

// Splits a into equal shares; leftover cents go one each to the first people, starting at a different place each time.
export function equally(a, ids) {
  const n = ids.length, base = Math.floor(a / n), extra = a - base * n, start = a % n;
  return ids.map((i, k) => ({ i, c: base + ((k - start + n) % n < extra ? 1 : 0) }));
}
