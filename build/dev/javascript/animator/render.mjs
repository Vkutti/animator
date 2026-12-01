//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  resetClock as reset_clock,
} from "./canvas.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { sin, cos } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import {
  Arc,
  Bezier,
  Circle,
  ColorLine,
  DashLine,
  FilledPolygon,
  GlowLine,
  Line,
  Point,
  Polygon,
} from "./shape.mjs";

export { reset_clock, set_drawing, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end, fill, glow, dash, hue) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
    this.fill = fill;
    this.glow = glow;
    this.dash = dash;
    this.hue = hue;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end, fill, glow, dash, hue) =>
  new RenderPath(points, thickness, color, start, end, fill, glow, dash, hue);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;
export const RenderPath$RenderPath$fill = (value) => value.fill;
export const RenderPath$RenderPath$5 = (value) => value.fill;
export const RenderPath$RenderPath$glow = (value) => value.glow;
export const RenderPath$RenderPath$6 = (value) => value.glow;
export const RenderPath$RenderPath$dash = (value) => value.dash;
export const RenderPath$RenderPath$7 = (value) => value.dash;
export const RenderPath$RenderPath$hue = (value) => value.hue;
export const RenderPath$RenderPath$8 = (value) => value.hue;

const bezier_samples = 32;

const tau = 6.283185307179586;

const circle_samples = 64;

function wrap_hue(hue) {
  let $ = $int.modulo(hue, 360);
  if ($ instanceof Ok) {
    let h = $[0];
    return h;
  } else {
    return 0;
  }
}

/**
 * Map a hue in degrees to an HSL CSS colour.
 */
export function hue_color(hue) {
  return ("hsl(" + $int.to_string(wrap_hue(hue))) + ", 72%, 62%)";
}

function close_ring(points) {
  if (points instanceof $Empty) {
    return points;
  } else {
    let first = points.head;
    return $list.append(points, listPrepend(first, $List$Empty$const));
  }
}

function styled(points, path, color, hue, fill, glow, dash) {
  return new RenderPath(
    points,
    path.thickness,
    color,
    path.start,
    path.end,
    fill,
    glow,
    dash,
    hue,
  );
}

function inclusive_range_loop(loop$i, loop$to, loop$acc) {
  while (true) {
    let i = loop$i;
    let to = loop$to;
    let acc = loop$acc;
    let $ = i > to;
    if ($) {
      return $list.reverse(acc);
    } else {
      loop$i = i + 1;
      loop$to = to;
      loop$acc = listPrepend(i, acc);
    }
  }
}

function inclusive_range(from, to) {
  return inclusive_range_loop(from, to, $List$Empty$const);
}

function sample_bezier(a, b, c, d) {
  return $list.map(
    inclusive_range(0, bezier_samples),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(bezier_samples));
      let u = 1.0 - t;
      let uu = u * u;
      let tt = t * t;
      let uuu = uu * u;
      let ttt = tt * t;
      return new Point(
        (((uuu * a.x) + (((3.0 * uu) * t) * b.x)) + (((3.0 * u) * tt) * c.x)) + (ttt * d.x),
        (((uuu * a.y) + (((3.0 * uu) * t) * b.y)) + (((3.0 * u) * tt) * c.y)) + (ttt * d.y),
      );
    },
  );
}

function sample_arc(center, radius, start_deg, end_deg, closed) {
  let span = end_deg - start_deg;
  let _block;
  if (closed) {
    _block = circle_samples;
  } else {
    _block = $int.max(8, $float.round($float.absolute_value(span) / 6.0));
  }
  let steps = _block;
  return $list.map(
    inclusive_range(0, steps),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(steps));
      let deg = start_deg + (span * t);
      let rad = ((deg * tau)) / 360.0;
      return new Point(
        center.x + (radius * cos(rad)),
        center.y + (radius * sin(rad)),
      );
    },
  );
}

export function render_path(path, fallback_color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path,
      fallback_color,
      Option$None$const,
      false,
      false,
      false,
    );
  } else if ($ instanceof ColorLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      false,
    );
  } else if ($ instanceof GlowLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      true,
      false,
    );
  } else if ($ instanceof DashLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      true,
    );
  } else if ($ instanceof Circle) {
    let center = $.center;
    let radius = $.radius;
    let hue = $.hue;
    return styled(
      sample_arc(center, radius, 0.0, 360.0, true),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      false,
    );
  } else if ($ instanceof Arc) {
    let center = $.center;
    let radius = $.radius;
    let start_deg = $.start_deg;
    let end_deg = $.end_deg;
    let hue = $.hue;
    return styled(
      sample_arc(center, radius, start_deg, end_deg, false),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      false,
    );
  } else if ($ instanceof Bezier) {
    let a = $.a;
    let b = $.b;
    let c = $.c;
    let d = $.d;
    let hue = $.hue;
    return styled(
      sample_bezier(a, b, c, d),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      false,
    );
  } else if ($ instanceof Polygon) {
    let points = $.points;
    let hue = $.hue;
    return styled(
      close_ring(points),
      path,
      hue_color(hue),
      new Some(hue),
      false,
      false,
      false,
    );
  } else {
    let points = $.points;
    let hue = $.hue;
    return styled(
      close_ring(points),
      path,
      hue_color(hue),
      new Some(hue),
      true,
      false,
      false,
    );
  }
}

/**
 * Rotate every point around the origin and, when a hue is present, shift it.
 */
export function rotate_path(path, degrees, hue_shift) {
  let radians = ((degrees * tau)) / 360.0;
  let c = cos(radians);
  let s = sin(radians);
  let points = $list.map(
    path.points,
    (p) => { return new Point((p.x * c) - (p.y * s), (p.x * s) + (p.y * c)); },
  );
  let _block;
  let $1 = path.hue;
  if ($1 instanceof Some) {
    let h = $1[0];
    let shifted = wrap_hue(h + hue_shift);
    _block = [hue_color(shifted), new Some(shifted)];
  } else {
    _block = [path.color, Option$None$const];
  }
  let $ = _block;
  let color = $[0];
  let hue = $[1];
  return new RenderPath(
    points,
    path.thickness,
    color,
    path.start,
    path.end,
    path.fill,
    path.glow,
    path.dash,
    hue,
  );
}
