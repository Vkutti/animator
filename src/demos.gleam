//// Demo drawings for the video / live showcase. These are not in examples.gleam;
//// the library loader merges them in so they appear in the drawing menu.

pub const all = [
  #(
    "aurora_curtain",
    "fn draw(shape_slider: Int) -> List(Path) {
  let bands = 7 + shape_slider / 14
  list.flatten([curtain(0, bands), sparks(0, bands)])
}

fn curtain(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let hue = 140 + i * 18
      let x = i * 55 - 180
      [
        Path(Ribbon(Point(x, 320), Point(x + 40, 0 - 280), hue, complement(hue), 12 + i), i * 2, i * 2 + 18, 2),
        Path(PressureLine(Point(x + 20, 300), Point(x + 10, 0 - 260), hue + 30), i * 2 + 3, i * 2 + 20, 4),
        ..curtain(i + 1, n)
      ]
    }
  }
}

fn sparks(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> [
      Path(SparkLine(Point(0 - 250, i * 35 - 100), Point(250, 100 - i * 35), complement(160 + i * 20), 32), i * 2 + 6, i * 2 + 22, 2),
      Path(DustArc(Point(0, 40), 90 + i * 28, 200 - i * 8, 340 + i * 5, 280 + i * 15, 45), i * 2 + 8, i * 2 + 24, 2),
      ..sparks(i + 1, n)
    ]
  }
}
",
  ),
  #(
    "comet_garden",
    "fn draw(shape_slider: Int) -> List(Path) {
  let comets = 6 + shape_slider / 18
  list.append(garden(0, comets), blooms(0, 5 + shape_slider / 25))
}

fn garden(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let hue = i * 55
      let tip = Point({ i - n / 2 } * 70, 0 - 320 + i * 12)
      [
        Path(SparkLine(Point(0, 260), tip, hue, 40), i * 3, i * 3 + 16, 3),
        Path(GlowLine(Point(0, 260), tip, complement(hue)), i * 3 + 2, i * 3 + 18, 2),
        Path(DustArc(tip, 35 + i * 8, 0, 270, hue + 40, 30), i * 3 + 4, i * 3 + 20, 2),
        ..garden(i + 1, n)
      ]
    }
  }
}

fn blooms(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let hue = 30 + i * 50
      let c = Point({ i - n / 2 } * 90, 80)
      [
        Path(Circle(c, 25 + i * 6, hue), 18 + i * 2, 30 + i * 2, 2),
        Path(FilledPolygon([
          Point(c.x, c.y - 40),
          Point(c.x + 35, c.y),
          Point(c.x, c.y + 40),
          Point(c.x - 35, c.y),
        ], complement(hue)), 20 + i * 2, 32 + i * 2, 2),
        ..blooms(i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "warp_mandala",
    "fn draw(shape_slider: Int) -> List(Path) {
  let rings = 5 + shape_slider / 22
  mandala(0, rings)
}

fn mandala(i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> hub()
    False -> {
      let r = 50 + i * 55
      let hue = i * 60
      [
        Path(Circle(Point(0, 0), r, hue), i * 3, i * 3 + 14, 2),
        Path(DashLine(Point(0 - r, 0), Point(r, 0), complement(hue)), i * 3 + 1, i * 3 + 12, 2),
        Path(DashLine(Point(0, 0 - r), Point(0, r), hue + 40), i * 3 + 1, i * 3 + 12, 2),
        Path(Ribbon(Point(0 - r, 0 - r / 2), Point(r, r / 2), hue, complement(hue), 6 + i), i * 3 + 2, i * 3 + 16, 2),
        Path(PressureLine(Point(0 - r / 2, r), Point(r / 2, 0 - r), hue + 90), i * 3 + 3, i * 3 + 15, 5),
        Path(SparkLine(Point(0 - r, r), Point(r, 0 - r), complement(hue + 20), 24), i * 3 + 4, i * 3 + 17, 2),
        ..mandala(i + 1, n)
      ]
    }
  }
}

fn hub() -> List(Path) {
  [
    Path(GlowLine(Point(0 - 25, 0), Point(25, 0), 50), 0, 10, 5),
    Path(GlowLine(Point(0, 0 - 25), Point(0, 25), 200), 0, 10, 5),
    Path(DustArc(Point(0, 0), 40, 0, 360, 300, 50), 2, 14, 2),
  ]
}
",
  ),
]
