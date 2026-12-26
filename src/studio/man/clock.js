const bedclock8 = (t) => {
  const knots = [
    [0, 0],
    [2.3, 2.73],
    [2.88, 3.67],
    [4.36, 5.31],
    [4.69, 5.76],
    [5.24, 6.64],
    [(13 * 5) / 11, 7.27],
    [(15 * 5) / 11, 8.57],
    [14.56, 16.31],
  ];
  for (let i = 1; i < knots.length; i++)
    if (t <= knots[i][0]) {
      const [a, b] = knots[i - 1],
        [u, v] = knots[i];
      return b + ((v - b) * (t - a)) / (u - a);
    }
  return 16.31;
};
const nightActor7 = (ctx, x, y, scale, seconds, good) =>
  render52(ctx, x, y, scale, "bedside7", seconds, 0, { good });
