const MIN_FILL = 0.75;
const GAP_COST = 1;

export const aspectRatio = (item) => item.width / item.height;

export function packRows(items, { targets, maxPerRow }) {
  const best = new Map();

  const solve = (start, rowIndex) => {
    if (start === items.length) return { cost: 0, rows: [] };

    const key = `${start}:${rowIndex % targets.length}`;
    if (best.has(key)) return best.get(key);

    const target = targets[rowIndex % targets.length];
    let total = 0;
    let winner = { cost: Infinity, rows: [] };

    for (let end = start + 1; end <= Math.min(items.length, start + maxPerRow); end += 1) {
      total += aspectRatio(items[end - 1]);
      const rest = solve(end, rowIndex + 1);
      const spare = total < target * MIN_FILL ? target - total : 0;
      const gapCost = spare > 0 && end < items.length ? GAP_COST : 0;
      const cost = Math.log(total / target) ** 2 + gapCost + rest.cost;
      if (cost < winner.cost) {
        winner = { cost, rows: [{ items: items.slice(start, end), spare }, ...rest.rows] };
      }
    }

    best.set(key, winner);
    return winner;
  };

  return solve(0, 0).rows;
}
