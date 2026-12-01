//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
  #(
    "bezier_bouquet",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 12
  bouquet(0, n)
}

fn bouquet(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let hue = i * 360 / n
      let tip = Point({ i - n / 2 } * 40, -280 - i * 4)
      let left = Point(-160 - i * 8, -40)
      let right = Point(160 + i * 8, -40)
      [
        Path(Bezier(Point(0, 320), left, right, tip, hue), i * 2, i * 2 + 12, 3),
        Path(GlowLine(Point(0, 320), tip, hue), i * 2 + 4, i * 2 + 14, 2),
        ..bouquet(i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "stained_glass",
    "fn draw(shape_slider: Int) -> List(Path) {
  let spread = 120 + shape_slider
  list.flatten([
    pane(Point(0, 0 - spread), Point(spread, 0), Point(0, spread), Point(0 - spread, 0), 20, 0),
    pane(Point(0, 0 - spread / 2), Point(spread / 2, 0), Point(0, spread / 2), Point(0 - spread / 2, 0), 200, 8),
    accents(spread, shape_slider),
  ])
}

fn pane(a: Point, b: Point, c: Point, d: Point, hue: Int, t: Int) -> List(Path) {
  [
    Path(FilledPolygon([a, b, c, d], hue), t, t + 10, 2),
    Path(Polygon([a, b, c, d], hue + 30), t + 2, t + 12, 3),
  ]
}

fn accents(spread: Int, shape_slider: Int) -> List(Path) {
  [
    Path(DashLine(Point(0 - spread, 0), Point(spread, 0), 40), 16, 28, 2),
    Path(DashLine(Point(0, 0 - spread), Point(0, spread), 200), 16, 28, 2),
    Path(Circle(Point(0, 0), 40 + shape_slider / 4, 300), 20, 36, 3),
  ]
}
",
  ),
  #(
    "glow_orbits",
    "fn draw(shape_slider: Int) -> List(Path) {
  let rings = 4 + shape_slider / 25
  orbits(0, rings)
}

fn orbits(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> [
      Path(GlowLine(Point(-20, 0), Point(20, 0), 50), 0, 8, 4),
      Path(GlowLine(Point(0, -20), Point(0, 20), 50), 0, 8, 4),
    ]
    False -> {
      let r = 60 + i * 55
      let hue = i * 70
      [
        Path(Circle(Point(0, 0), r, hue), i * 3, i * 3 + 14, 2),
        Path(Arc(Point(0, 0), r - 20, i * 40, i * 40 + 220, hue + 40), i * 3 + 2, i * 3 + 16, 4),
        Path(GlowLine(Point(r, 0), Point(0, r), hue + 20), i * 3 + 4, i * 3 + 12, 3),
        ..orbits(i + 1, n)
      ]
    }
  }
}
",
  ),
]
