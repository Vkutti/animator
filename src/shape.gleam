//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  ColorLine(start: Point, end: Point, hue: Int)
  GlowLine(start: Point, end: Point, hue: Int)
  DashLine(start: Point, end: Point, hue: Int)
  Circle(center: Point, radius: Float, hue: Int)
  Arc(center: Point, radius: Float, start_deg: Float, end_deg: Float, hue: Int)
  Bezier(a: Point, b: Point, c: Point, d: Point, hue: Int)
  Polygon(points: List(Point), hue: Int)
  FilledPolygon(points: List(Point), hue: Int)
  // Stippled sparkle stroke; density is dots along the segment (roughly).
  SparkLine(start: Point, end: Point, hue: Int, density: Int)
  // Stippled sparkles along an arc.
  DustArc(
    center: Point,
    radius: Float,
    start_deg: Float,
    end_deg: Float,
    hue: Int,
    density: Int,
  )
  // Thick band whose colour lerps from hue_a to hue_b.
  Ribbon(start: Point, end: Point, hue_a: Int, hue_b: Int, width: Int)
  // Line whose thickness swells in the middle (ink pressure).
  PressureLine(start: Point, end: Point, hue: Int)
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
