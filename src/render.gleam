//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import shape.{
  type Path, type Point, Arc, Bezier, Circle, ColorLine, DashLine, FilledPolygon,
  GlowLine, Line, Point, Polygon,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, stroke colour/width, and the start and end times (in tenths of a second)
/// between which the reveal runs — so the renderer's clock needs no shape
/// knowledge.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
    fill: Bool,
    glow: Bool,
    dash: Bool,
    // Some(hue) when the shape carried a hue; None for plain Line fallbacks.
    hue: Option(Int),
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

@external(javascript, "./math_ffi.mjs", "sin")
fn sin(radians: Float) -> Float

@external(javascript, "./math_ffi.mjs", "cos")
fn cos(radians: Float) -> Float

const tau = 6.283185307179586

const circle_samples = 64

const bezier_samples = 32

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
      styled([a, b], path, fallback_color, None, False, False, False)

    ColorLine(a, b, hue) ->
      styled([a, b], path, hue_color(hue), Some(hue), False, False, False)

    GlowLine(a, b, hue) ->
      styled([a, b], path, hue_color(hue), Some(hue), False, True, False)

    DashLine(a, b, hue) ->
      styled([a, b], path, hue_color(hue), Some(hue), False, False, True)

    Circle(center, radius, hue) ->
      styled(
        sample_arc(center, radius, 0.0, 360.0, True),
        path,
        hue_color(hue),
        Some(hue),
        False,
        False,
        False,
      )

    Arc(center, radius, start_deg, end_deg, hue) ->
      styled(
        sample_arc(center, radius, start_deg, end_deg, False),
        path,
        hue_color(hue),
        Some(hue),
        False,
        False,
        False,
      )

    Bezier(a, b, c, d, hue) ->
      styled(
        sample_bezier(a, b, c, d),
        path,
        hue_color(hue),
        Some(hue),
        False,
        False,
        False,
      )

    Polygon(points, hue) ->
      styled(
        close_ring(points),
        path,
        hue_color(hue),
        Some(hue),
        False,
        False,
        False,
      )

    FilledPolygon(points, hue) ->
      styled(
        close_ring(points),
        path,
        hue_color(hue),
        Some(hue),
        True,
        False,
        False,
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
  let #(color, hue) = case path.hue {
    None -> #(path.color, None)
    Some(h) -> {
      let shifted = wrap_hue(h + hue_shift)
      #(hue_color(shifted), Some(shifted))
    }
  }
  RenderPath(..path, points: points, color: color, hue: hue)
}

fn styled(
  points: List(Point),
  path: Path,
  color: String,
  hue: Option(Int),
  fill: Bool,
  glow: Bool,
  dash: Bool,
) -> RenderPath {
  RenderPath(
    points: points,
    thickness: path.thickness,
    color: color,
    start: path.start,
    end: path.end,
    fill: fill,
    glow: glow,
    dash: dash,
    hue: hue,
  )
}

fn close_ring(points: List(Point)) -> List(Point) {
  case points {
    [first, ..] -> list.append(points, [first])
    [] -> []
  }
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
  list.map(inclusive_range(0, steps), fn(i) {
    let t = int.to_float(i) /. int.to_float(steps)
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
