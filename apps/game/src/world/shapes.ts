export function shapes(c: CanvasRenderingContext2D) {
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    color: string,
  ) {
    c.fillStyle = color;
    c.beginPath();
    if (typeof c.roundRect === 'function') c.roundRect(x, y, w, h, r);
    else {
      const radius = Math.min(r, w / 2, h / 2);
      c.moveTo(x + radius, y);
      c.arcTo(x + w, y, x + w, y + h, radius);
      c.arcTo(x + w, y + h, x, y + h, radius);
      c.arcTo(x, y + h, x, y, radius);
      c.arcTo(x, y, x + w, y, radius);
      c.closePath();
    }
    c.fill();
  }
  function circle(x: number, y: number, r: number, color: string) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
  function stroke(points: readonly number[], color: string, width: number) {
    c.beginPath();
    c.moveTo(points[0]!, points[1]!);
    for (let i = 2; i < points.length; i += 2)
      c.lineTo(points[i]!, points[i + 1]!);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function ring(x: number, y: number, r: number, color: string, width: number) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  return { box, circle, stroke, ring };
}
