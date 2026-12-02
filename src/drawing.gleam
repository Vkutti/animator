//// Drawing a program: call its draw function on the shape slider's value and
//// convert the list it returns into the Paths the animator renders.
////
//// The user's integers become the Float fields the geometry needs.

import errors.{type EvalError, BadDrawing, PathLimit}
import evaluator.{type GlobalFrame, type Value, VData, VInt, VList}
import gleam/int
import gleam/list
import gleam/result
import limits
import shape.{
  type Path, type Point, type Shape, Arc, Bezier, Circle, ColorLine, DashLine,
  DustArc, FilledPolygon, GlowLine, Line, Path, Point, Polygon, PressureLine,
  Ribbon, SparkLine,
}

/// Call the program's draw function on shape_slider, returning its list of
/// paths or the evaluation error, so the app can show failures.
pub fn try_draw(
  shape_slider: Int,
  global: GlobalFrame,
) -> Result(List(Path), EvalError) {
  case evaluator.run("draw", [VInt(shape_slider)], global) {
    Ok(VList(items)) ->
      case list.length(items) > limits.path_limit {
        True -> Error(PathLimit)
        False -> list.try_map(items, to_path)
      }
    Ok(_) -> Error(BadDrawing("return value of draw is not a list"))
    Error(err) -> Error(err)
  }
}

fn to_path(v: Value) -> Result(Path, EvalError) {
  case v {
    VData("Path", [shape, VInt(start), VInt(end), VInt(thickness)]) -> {
      use s <- result.try(to_shape(shape))
      Ok(Path(
        s,
        int.to_float(start),
        int.to_float(end),
        int.to_float(thickness),
      ))
    }
    _ -> Error(BadDrawing("some element is not a well-formed path"))
  }
}

fn to_shape(v: Value) -> Result(Shape, EvalError) {
  case v {
    VData("Line", [start, end]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Line(a, b))
    }
    VData("ColorLine", [start, end, VInt(hue)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(ColorLine(a, b, hue))
    }
    VData("GlowLine", [start, end, VInt(hue)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(GlowLine(a, b, hue))
    }
    VData("DashLine", [start, end, VInt(hue)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(DashLine(a, b, hue))
    }
    VData("Circle", [center, VInt(radius), VInt(hue)]) -> {
      use c <- result.try(to_point(center))
      Ok(Circle(c, int.to_float(radius), hue))
    }
    VData("Arc", [center, VInt(radius), VInt(a0), VInt(a1), VInt(hue)]) -> {
      use c <- result.try(to_point(center))
      Ok(Arc(c, int.to_float(radius), int.to_float(a0), int.to_float(a1), hue))
    }
    VData("Bezier", [a, b, c, d, VInt(hue)]) -> {
      use p0 <- result.try(to_point(a))
      use p1 <- result.try(to_point(b))
      use p2 <- result.try(to_point(c))
      use p3 <- result.try(to_point(d))
      Ok(Bezier(p0, p1, p2, p3, hue))
    }
    VData("Polygon", [points, VInt(hue)]) -> {
      use pts <- result.try(to_points(points))
      Ok(Polygon(pts, hue))
    }
    VData("FilledPolygon", [points, VInt(hue)]) -> {
      use pts <- result.try(to_points(points))
      Ok(FilledPolygon(pts, hue))
    }
    VData("SparkLine", [start, end, VInt(hue), VInt(density)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(SparkLine(a, b, hue, int.max(2, density)))
    }
    VData(
      "DustArc",
      [center, VInt(radius), VInt(a0), VInt(a1), VInt(hue), VInt(density)],
    ) -> {
      use c <- result.try(to_point(center))
      Ok(DustArc(
        c,
        int.to_float(radius),
        int.to_float(a0),
        int.to_float(a1),
        hue,
        int.max(2, density),
      ))
    }
    VData("Ribbon", [start, end, VInt(hue_a), VInt(hue_b), VInt(width)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Ribbon(a, b, hue_a, hue_b, int.max(1, width)))
    }
    VData("PressureLine", [start, end, VInt(hue)]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(PressureLine(a, b, hue))
    }
    _ -> Error(BadDrawing("a Path's shape must be a recognized shape"))
  }
}

fn to_points(v: Value) -> Result(List(Point), EvalError) {
  case v {
    VList(items) ->
      case items {
        [] -> Error(BadDrawing("a polygon needs at least three points"))
        _ -> {
          use pts <- result.try(list.try_map(items, to_point))
          case list.length(pts) < 3 {
            True -> Error(BadDrawing("a polygon needs at least three points"))
            False -> Ok(pts)
          }
        }
      }
    _ -> Error(BadDrawing("polygon points must be a list of Points"))
  }
}

fn to_point(v: Value) -> Result(Point, EvalError) {
  case v {
    VData("Point", [VInt(x), VInt(y)]) ->
      Ok(Point(int.to_float(x), int.to_float(y)))
    _ -> Error(BadDrawing("expected a Point"))
  }
}
