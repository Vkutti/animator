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
  setLightPaint as set_light_paint,
} from "./canvas.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { sin, cos, atan2, sqrt } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import {
  Arc,
  Bezier,
  Circle,
  ColorLine,
  DashLine,
  DustArc,
  FilledPolygon,
  GlowLine,
  Line,
  Point,
  Polygon,
  PressureLine,
  Ribbon,
  SparkLine,
} from "./shape.mjs";

export { reset_clock, set_drawing, set_light_paint, set_speed };

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, color_end, start, end, fill, glow, dash, sparkle, pressure, hue) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.color_end = color_end;
    this.start = start;
    this.end = end;
    this.fill = fill;
    this.glow = glow;
    this.dash = dash;
    this.sparkle = sparkle;
    this.pressure = pressure;
    this.hue = hue;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, color_end, start, end, fill, glow, dash, sparkle, pressure, hue) =>
  new RenderPath(points,
  thickness,
  color,
  color_end,
  start,
  end,
  fill,
  glow,
  dash,
  sparkle,
  pressure,
  hue);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$color_end = (value) => value.color_end;
export const RenderPath$RenderPath$3 = (value) => value.color_end;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$4 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$5 = (value) => value.end;
export const RenderPath$RenderPath$fill = (value) => value.fill;
export const RenderPath$RenderPath$6 = (value) => value.fill;
export const RenderPath$RenderPath$glow = (value) => value.glow;
export const RenderPath$RenderPath$7 = (value) => value.glow;
export const RenderPath$RenderPath$dash = (value) => value.dash;
export const RenderPath$RenderPath$8 = (value) => value.dash;
export const RenderPath$RenderPath$sparkle = (value) => value.sparkle;
export const RenderPath$RenderPath$9 = (value) => value.sparkle;
export const RenderPath$RenderPath$pressure = (value) => value.pressure;
export const RenderPath$RenderPath$10 = (value) => value.pressure;
export const RenderPath$RenderPath$hue = (value) => value.hue;
export const RenderPath$RenderPath$11 = (value) => value.hue;

const ribbon_samples = 24;

const tau = 6.283185307179586;

const bezier_samples = 32;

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

function sample_line(a, b, steps) {
  let n = $int.max(1, steps);
  return $list.map(
    inclusive_range(0, n),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(n));
      return new Point(a.x + ((b.x - a.x) * t), a.y + ((b.y - a.y) * t));
    },
  );
}

function styled(
  points,
  thickness,
  color,
  color_end,
  path,
  hue,
  fill,
  glow,
  dash,
  sparkle,
  pressure
) {
  return new RenderPath(
    points,
    thickness,
    color,
    color_end,
    path.start,
    path.end,
    fill,
    glow,
    dash,
    sparkle,
    pressure,
    hue,
  );
}

function sample_arc_density(center, radius, start_deg, end_deg, steps) {
  let span = end_deg - start_deg;
  let n = $int.max(2, steps);
  return $list.map(
    inclusive_range(0, n),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(n));
      let deg = start_deg + (span * t);
      let rad = ((deg * tau)) / 360.0;
      return new Point(
        center.x + (radius * cos(rad)),
        center.y + (radius * sin(rad)),
      );
    },
  );
}

function close_ring(points) {
  if (points instanceof $Empty) {
    return points;
  } else {
    let first = points.head;
    return $list.append(points, listPrepend(first, $List$Empty$const));
  }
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
  return sample_arc_density(center, radius, start_deg, end_deg, steps);
}

export function render_path(path, fallback_color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      fallback_color,
      "",
      path,
      Option$None$const,
      false,
      false,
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
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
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
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      true,
      false,
      false,
      false,
    );
  } else if ($ instanceof DashLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return styled(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      true,
      false,
      false,
    );
  } else if ($ instanceof Circle) {
    let center = $.center;
    let radius = $.radius;
    let hue = $.hue;
    return styled(
      sample_arc(center, radius, 0.0, 360.0, true),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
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
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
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
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      false,
      false,
      false,
    );
  } else if ($ instanceof Polygon) {
    let points = $.points;
    let hue = $.hue;
    return styled(
      close_ring(points),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      false,
      false,
      false,
    );
  } else if ($ instanceof FilledPolygon) {
    let points = $.points;
    let hue = $.hue;
    return styled(
      close_ring(points),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      true,
      false,
      false,
      false,
      false,
    );
  } else if ($ instanceof SparkLine) {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    let density = $.density;
    return styled(
      sample_line(a, b, density),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      false,
      true,
      false,
    );
  } else if ($ instanceof DustArc) {
    let center = $.center;
    let radius = $.radius;
    let start_deg = $.start_deg;
    let end_deg = $.end_deg;
    let hue = $.hue;
    let density = $.density;
    return styled(
      sample_arc_density(center, radius, start_deg, end_deg, density),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      false,
      true,
      false,
    );
  } else if ($ instanceof Ribbon) {
    let a = $.start;
    let b = $.end;
    let hue_a = $.hue_a;
    let hue_b = $.hue_b;
    let width = $.width;
    return styled(
      sample_line(a, b, ribbon_samples),
      $int.to_float(width),
      hue_color(hue_a),
      hue_color(hue_b),
      path,
      new Some(hue_a),
      false,
      false,
      false,
      false,
      false,
    );
  } else {
    let a = $.start;
    let b = $.end;
    let hue = $.hue;
    return styled(
      sample_line(a, b, 20),
      path.thickness,
      hue_color(hue),
      "",
      path,
      new Some(hue),
      false,
      false,
      false,
      false,
      true,
    );
  }
}

function recolor(path, hue_shift) {
  let $ = path.hue;
  if ($ instanceof Some) {
    let h = $[0];
    let shifted = wrap_hue(h + hue_shift);
    let _block;
    let $1 = path.color_end;
    if ($1 === "") {
      _block = $1;
    } else {
      _block = hue_color(wrap_hue((h + hue_shift) + 40));
    }
    let end_color = _block;
    return new RenderPath(
      path.points,
      path.thickness,
      hue_color(shifted),
      end_color,
      path.start,
      path.end,
      path.fill,
      path.glow,
      path.dash,
      path.sparkle,
      path.pressure,
      new Some(shifted),
    );
  } else {
    return path;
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
  return recolor(
    new RenderPath(
      points,
      path.thickness,
      path.color,
      path.color_end,
      path.start,
      path.end,
      path.fill,
      path.glow,
      path.dash,
      path.sparkle,
      path.pressure,
      path.hue,
    ),
    hue_shift,
  );
}

/**
 * Swirl points around the origin. Strength 0 leaves them alone; 100 is strong.
 */
export function polar_warp_path(path, strength) {
  let $ = strength <= 0;
  if ($) {
    return path;
  } else {
    let k = ($int.to_float(strength) / 100.0) * 1.8;
    let points = $list.map(
      path.points,
      (p) => {
        let r = sqrt((p.x * p.x) + (p.y * p.y));
        let angle = atan2(p.y, p.x) + (((k * r)) / 500.0);
        return new Point(r * cos(angle), r * sin(angle));
      },
    );
    return new RenderPath(
      points,
      path.thickness,
      path.color,
      path.color_end,
      path.start,
      path.end,
      path.fill,
      path.glow,
      path.dash,
      path.sparkle,
      path.pressure,
      path.hue,
    );
  }
}

/**
 * Replay a path later with a hue shift — used for echo delay.
 */
export function echo_path(path, time_shift, hue_shift) {
  return recolor(
    new RenderPath(
      path.points,
      path.thickness,
      path.color,
      path.color_end,
      path.start + time_shift,
      path.end + time_shift,
      path.fill,
      path.glow,
      path.dash,
      path.sparkle,
      path.pressure,
      path.hue,
    ),
    hue_shift,
  );
}
