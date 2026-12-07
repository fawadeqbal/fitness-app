import { xLabelAnchor } from '../charts/line-chart';

const WIDTH = 300;
const CHAR = 7;

describe('xLabelAnchor', () => {
  it('centres a label that fits around its point', () => {
    expect(xLabelAnchor(150, 'Dec 3', WIDTH, CHAR)).toEqual({ x: 150, anchor: 'middle' });
  });

  it('pins the last label to the end edge instead of cutting it', () => {
    expect(xLabelAnchor(292, 'Dec 7', WIDTH, CHAR)).toEqual({ x: WIDTH, anchor: 'end' });
  });

  it('pins a label near the start edge to the start', () => {
    expect(xLabelAnchor(10, 'Sep 11', WIDTH, CHAR)).toEqual({ x: 0, anchor: 'start' });
  });
});
