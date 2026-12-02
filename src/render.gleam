//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import shape.{
  type Path, type Point, Arc, Bezier, Circle, ColorLine, DashLine, DustArc,
  FilledPolygon, GlowLine, Line, Point, Polygon, PressureLine, Ribbon, SparkLine,
}

/// One path as canvas.mjs setDrawing consumes it (field by field).
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    // Second colour for ribbons; "" means a solid stroke.
    color_end: String,
    start: Float,
    end: Float,
    fill: Bool,
    glow: Bool,
    dash: Bool,
    sparkle: Bool,
    pressure: Bool,
    hue: Option(Int),
  )
}

@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

@external(javascript, "./canvas.mjs", "setLightPaint")
pub fn set_light_paint(on: Bool) -> Nil

@external(javascript, "./math_ffi.mjs", "sin")
fn sin(radians: Float) -> Float

@external(javascript, "./math_ffi.mjs", "cos")
fn cos(radians: Float) -> Float

@external(javascript, "./math_ffi.mjs", "atan2")
fn atan2(y: Float, x: Float) -> Float

@external(javascript, "./math_ffi.mjs", "sqrt")
fn sqrt(x: Float) -> Float

const tau = 6.283185307179586

const circle_samples = 64

const bezier_samples = 32

const ribbon_samples = 24

/// Map a hue in degrees to an HSL CSS colour.
pub fn hue_color(hue: Int) -> String {
  "hsl(" <> int.to_string(wrap_hue(hue)) <> ", 72%, 62%)"
}

fn wrap_hue(hue: Int) -> Int {
  case int.modulo(hue, by: 360) {
    Ok(h) -> h
    Error(_) -> 0
  }
}

pub fn render_path(path: Path, fallback_color: String) -> RenderPath {
  case path.shape {
    Line(a, b) ->
      styled(
        [a, b],
        path.thickness,
        fallback_color,
        "",
        path,
        None,
        False,
        False,
        False,
        False,
        False,
      )

    ColorLine(a, b, hue) ->
      styled(
        [a, b],
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        False,
      )

    GlowLine(a, b, hue) ->
      styled(
        [a, b],
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        True,
        False,
        False,
        False,
      )

    DashLine(a, b, hue) ->
      styled(
        [a, b],
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        True,
        False,
        False,
      )

    Circle(center, radius, hue) ->
      styled(
        sample_arc(center, radius, 0.0, 360.0, True),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        False,
      )

    Arc(center, radius, start_deg, end_deg, hue) ->
      styled(
        sample_arc(center, radius, start_deg, end_deg, False),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        False,
      )

    Bezier(a, b, c, d, hue) ->
      styled(
        sample_bezier(a, b, c, d),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        False,
      )

    Polygon(points, hue) ->
      styled(
        close_ring(points),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        False,
      )

    FilledPolygon(points, hue) ->
      styled(
        close_ring(points),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        True,
        False,
        False,
        False,
        False,
      )

    SparkLine(a, b, hue, density) ->
      styled(
        sample_line(a, b, density),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        True,
        False,
      )

    DustArc(center, radius, start_deg, end_deg, hue, density) ->
      styled(
        sample_arc_density(center, radius, start_deg, end_deg, density),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        True,
        False,
      )

    Ribbon(a, b, hue_a, hue_b, width) ->
      styled(
        sample_line(a, b, ribbon_samples),
        int.to_float(width),
        hue_color(hue_a),
        hue_color(hue_b),
        path,
        Some(hue_a),
        False,
        False,
        False,
        False,
        False,
      )

    PressureLine(a, b, hue) ->
      styled(
        sample_line(a, b, 20),
        path.thickness,
        hue_color(hue),
        "",
        path,
        Some(hue),
        False,
        False,
        False,
        False,
        True,
      )
  }
}

/// Rotate every point around the origin and, when a hue is present, shift it.
pub fn rotate_path(
  path: RenderPath,
  degrees: Float,
  hue_shift: Int,
) -> RenderPath {
  let radians = degrees *. tau /. 360.0
  let c = cos(radians)
  let s = sin(radians)
  let points =
    list.map(path.points, fn(p) {
      Point(p.x *. c -. p.y *. s, p.x *. s +. p.y *. c)
    })
  recolor(RenderPath(..path, points: points), hue_shift)
}

/// Swirl points around the origin. Strength 0 leaves them alone; 100 is strong.
pub fn polar_warp_path(path: RenderPath, strength: Int) -> RenderPath {
  case strength <= 0 {
    True -> path
    False -> {
      let k = int.to_float(strength) /. 100.0 *. 1.8
      let points =
        list.map(path.points, fn(p) {
          let r = sqrt(p.x *. p.x +. p.y *. p.y)
          let angle = atan2(p.y, p.x) +. k *. r /. 500.0
          Point(r *. cos(angle), r *. sin(angle))
        })
      RenderPath(..path, points: points)
    }
  }
}

/// Replay a path later with a hue shift — used for echo delay.
pub fn echo_path(
  path: RenderPath,
  time_shift: Float,
  hue_shift: Int,
) -> RenderPath {
  recolor(
    RenderPath(
      ..path,
      start: path.start +. time_shift,
      end: path.end +. time_shift,
    ),
    hue_shift,
  )
}

fn recolor(path: RenderPath, hue_shift: Int) -> RenderPath {
  case path.hue {
    None -> path
    Some(h) -> {
      let shifted = wrap_hue(h + hue_shift)
      let end_color = case path.color_end {
        "" -> ""
        _ -> hue_color(wrap_hue(h + hue_shift + 40))
      }
      RenderPath(
        ..path,
        color: hue_color(shifted),
        color_end: end_color,
        hue: Some(shifted),
      )
    }
  }
}

fn styled(
  points: List(Point),
  thickness: Float,
  color: String,
  color_end: String,
  path: Path,
  hue: Option(Int),
  fill: Bool,
  glow: Bool,
  dash: Bool,
  sparkle: Bool,
  pressure: Bool,
) -> RenderPath {
  RenderPath(
    points: points,
    thickness: thickness,
    color: color,
    color_end: color_end,
    start: path.start,
    end: path.end,
    fill: fill,
    glow: glow,
    dash: dash,
    sparkle: sparkle,
    pressure: pressure,
    hue: hue,
  )
}

fn close_ring(points: List(Point)) -> List(Point) {
  case points {
    [first, ..] -> list.append(points, [first])
    [] -> []
  }
}

fn sample_line(a: Point, b: Point, steps: Int) -> List(Point) {
  let n = int.max(1, steps)
  list.map(inclusive_range(0, n), fn(i) {
    let t = int.to_float(i) /. int.to_float(n)
    Point(a.x +. { b.x -. a.x } *. t, a.y +. { b.y -. a.y } *. t)
  })
}

fn sample_arc(
  center: Point,
  radius: Float,
  start_deg: Float,
  end_deg: Float,
  closed: Bool,
) -> List(Point) {
  let span = end_deg -. start_deg
  let steps = case closed {
    True -> circle_samples
    False -> int.max(8, float.round(float.absolute_value(span) /. 6.0))
  }
  sample_arc_density(center, radius, start_deg, end_deg, steps)
}

fn sample_arc_density(
  center: Point,
  radius: Float,
  start_deg: Float,
  end_deg: Float,
  steps: Int,
) -> List(Point) {
  let span = end_deg -. start_deg
  let n = int.max(2, steps)
  list.map(inclusive_range(0, n), fn(i) {
    let t = int.to_float(i) /. int.to_float(n)
    let deg = start_deg +. span *. t
    let rad = deg *. tau /. 360.0
    Point(center.x +. radius *. cos(rad), center.y +. radius *. sin(rad))
  })
}

fn sample_bezier(a: Point, b: Point, c: Point, d: Point) -> List(Point) {
  list.map(inclusive_range(0, bezier_samples), fn(i) {
    let t = int.to_float(i) /. int.to_float(bezier_samples)
    let u = 1.0 -. t
    let uu = u *. u
    let tt = t *. t
    let uuu = uu *. u
    let ttt = tt *. t
    Point(
      uuu *. a.x +. 3.0 *. uu *. t *. b.x +. 3.0 *. u *. tt *. c.x +. ttt *. d.x,
      uuu *. a.y +. 3.0 *. uu *. t *. b.y +. 3.0 *. u *. tt *. c.y +. ttt *. d.y,
    )
  })
}

fn inclusive_range(from: Int, to: Int) -> List(Int) {
  inclusive_range_loop(from, to, [])
}

fn inclusive_range_loop(i: Int, to: Int, acc: List(Int)) -> List(Int) {
  case i > to {
    True -> list.reverse(acc)
    False -> inclusive_range_loop(i + 1, to, [i, ..acc])
  }
}
