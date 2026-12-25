// Vertical positions for labels (logos) stacked at the right end of a line
// chart, one per line, so they don't overlap but each sits as close as it
// can to its line's end point.
//
// Labels keep the order of their end points and are at least `gap` apart.
// Within that, the layout minimises the total squared distance between each
// label and its end point, so a clump of close end points spreads both up
// and down around its middle (using free space above as well as below)
// instead of only being pushed downward.
//
// Method: with z_i = y_i - i * gap the spacing rule becomes "z never
// decreases", which is isotonic regression, solved exactly by pooling
// adjacent violators. Clamping that answer to the plot's bounds keeps it
// optimal.

export interface EndLabelItem {
  /** The line's end point, in px (larger is lower). */
  idealY: number;
}

export interface EndLabelBounds {
  /** Smallest allowed label center, in px. */
  top: number;
  /** Largest allowed label center, in px. */
  bottom: number;
}

/**
 * Returns the label center for each item, in the items' own order. Items
 * are laid out in order of `idealY`; when they can't all fit `gap` apart
 * between the bounds, the gap shrinks to fit.
 */
export function layoutEndLabels(
  items: EndLabelItem[],
  gap: number,
  bounds: EndLabelBounds,
): number[] {
  const n = items.length;
  if (n === 0) return [];

  const { top, bottom } = bounds;
  const order = items
    .map((item, index) => ({ index, y: item.idealY }))
    .sort((a, b) => a.y - b.y || a.index - b.index);

  if (n === 1) {
    return [Math.min(bottom, Math.max(top, order[0].y))];
  }

  const step = Math.max(0, Math.min(gap, (bottom - top) / (n - 1)));

  // Pool adjacent violators over z_i = idealY_i - i * step.
  const blockSum: number[] = [];
  const blockCount: number[] = [];
  order.forEach(({ y }, i) => {
    blockSum.push(y - i * step);
    blockCount.push(1);
    while (blockSum.length > 1) {
      const last = blockSum.length - 1;
      if (blockSum[last - 1] / blockCount[last - 1] <= blockSum[last] / blockCount[last]) {
        break;
      }
      blockSum[last - 1] += blockSum[last];
      blockCount[last - 1] += blockCount[last];
      blockSum.pop();
      blockCount.pop();
    }
  });

  const zMin = top;
  const zMax = bottom - (n - 1) * step;
  const result = new Array<number>(n);
  let i = 0;
  blockSum.forEach((sum, b) => {
    const z = Math.min(zMax, Math.max(zMin, sum / blockCount[b]));
    for (let k = 0; k < blockCount[b]; k++, i++) {
      result[order[i].index] = z + i * step;
    }
  });
  return result;
}
