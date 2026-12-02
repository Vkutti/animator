//# sourceMappingURL=examples.mjs.map
import { List$Empty$const as $List$Empty$const, prepend as listPrepend } from "./gleam.mjs";

export const all = /* @__PURE__ */ listPrepend(
  [
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {\n  fan(30, Point(-200, -200))\n}\n\nfn fan(n: Int, start: Point) -> List(Path) {\n  case n > 0 {\n    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]\n    False -> []\n  }\n}\n",
  ],
  listPrepend(
    [
      "square_spiral",
      "fn draw(shape_slider: Int) -> List(Path) {\n  let turns = 20 + shape_slider / 4\n  spiral(Point(0, 0), Point(1, 0), 0, turns)\n}\n\nfn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let len = { i / 2 + 1 } * 24\n      let q = Point(p.x + d.x * len, p.y + d.y * len)\n      [\n        Path(Line(p, q), i * 3, i * 3 + 3, 3),\n        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)\n      ]\n    }\n  }\n}\n",
    ],
    listPrepend(
      [
        "string_art",
        "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  list.flatten([\n    quadrant(1, 1, n, 0),\n    quadrant(-1, 1, n, n + 1),\n    quadrant(-1, -1, n, { n + 1 } * 2),\n    quadrant(1, -1, n, { n + 1 } * 3),\n  ])\n}\n\nfn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  strings(0, sx, sy, n, base)\n}\n\nfn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  case i > n {\n    True -> []\n    False -> {\n      let a = Point(sx * 420 * i / n, 0)\n      let b = Point(0, sy * 420 * { n - i } / n)\n      let t = { base + i } * 2\n      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]\n    }\n  }\n}\n",
      ],
      listPrepend(
        [
          "tree",
          "fn draw(shape_slider: Int) -> List(Path) {\n  let depth = 4 + shape_slider / 20\n  branch(Point(0, 420), Point(0, -220), 0, depth)\n}\n\nfn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {\n  case level == depth {\n    True -> []\n    False -> {\n      let q = Point(p.x + d.x, p.y + d.y)\n      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)\n      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)\n      [\n        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),\n        ..list.append(\n          branch(q, left, level + 1, depth),\n          branch(q, right, level + 1, depth),\n        )\n      ]\n    }\n  }\n}\n",
        ],
        listPrepend(
          [
            "bezier_bouquet",
            "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 12\n  bouquet(0, n)\n}\n\nfn bouquet(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let hue = i * 360 / n\n      let tip = Point({ i - n / 2 } * 40, -280 - i * 4)\n      let left = Point(-160 - i * 8, -40)\n      let right = Point(160 + i * 8, -40)\n      [\n        Path(Bezier(Point(0, 320), left, right, tip, hue), i * 2, i * 2 + 12, 3),\n        Path(GlowLine(Point(0, 320), tip, hue), i * 2 + 4, i * 2 + 14, 2),\n        ..bouquet(i + 1, n)\n      ]\n    }\n  }\n}\n",
          ],
          listPrepend(
            [
              "stained_glass",
              "fn draw(shape_slider: Int) -> List(Path) {\n  let spread = 120 + shape_slider\n  list.flatten([\n    pane(Point(0, 0 - spread), Point(spread, 0), Point(0, spread), Point(0 - spread, 0), 20, 0),\n    pane(Point(0, 0 - spread / 2), Point(spread / 2, 0), Point(0, spread / 2), Point(0 - spread / 2, 0), 200, 8),\n    accents(spread, shape_slider),\n  ])\n}\n\nfn pane(a: Point, b: Point, c: Point, d: Point, hue: Int, t: Int) -> List(Path) {\n  [\n    Path(FilledPolygon([a, b, c, d], hue), t, t + 10, 2),\n    Path(Polygon([a, b, c, d], hue + 30), t + 2, t + 12, 3),\n  ]\n}\n\nfn accents(spread: Int, shape_slider: Int) -> List(Path) {\n  [\n    Path(DashLine(Point(0 - spread, 0), Point(spread, 0), 40), 16, 28, 2),\n    Path(DashLine(Point(0, 0 - spread), Point(0, spread), 200), 16, 28, 2),\n    Path(Circle(Point(0, 0), 40 + shape_slider / 4, 300), 20, 36, 3),\n  ]\n}\n",
            ],
            listPrepend(
              [
                "glow_orbits",
                "fn draw(shape_slider: Int) -> List(Path) {\n  let rings = 4 + shape_slider / 25\n  orbits(0, rings)\n}\n\nfn orbits(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> [\n      Path(GlowLine(Point(-20, 0), Point(20, 0), 50), 0, 8, 4),\n      Path(GlowLine(Point(0, -20), Point(0, 20), 50), 0, 8, 4),\n    ]\n    False -> {\n      let r = 60 + i * 55\n      let hue = i * 70\n      [\n        Path(Circle(Point(0, 0), r, hue), i * 3, i * 3 + 14, 2),\n        Path(Arc(Point(0, 0), r - 20, i * 40, i * 40 + 220, hue + 40), i * 3 + 2, i * 3 + 16, 4),\n        Path(GlowLine(Point(r, 0), Point(0, r), hue + 20), i * 3 + 4, i * 3 + 12, 3),\n        ..orbits(i + 1, n)\n      ]\n    }\n  }\n}\n",
              ],
              listPrepend(
                [
                  "nebula_ribbons",
                  "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 6 + shape_slider / 15\n  list.flatten([ribbons(0, n), dust(0, n), pressure_spokes(0, n)])\n}\n\nfn ribbons(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let a = i * 40\n      [\n        Path(Ribbon(Point(0 - 220, i * 30 - 120), Point(220, 120 - i * 30), a, complement(a), 8 + i), i * 2, i * 2 + 16, 2),\n        ..ribbons(i + 1, n)\n      ]\n    }\n  }\n}\n\nfn dust(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> [\n      Path(DustArc(Point(0, 0), 80 + i * 35, i * 25, i * 25 + 200, i * 55, 40 + i * 4), i * 2 + 4, i * 2 + 20, 2),\n      Path(SparkLine(Point(0 - 180, i * 20), Point(180, 0 - i * 20), complement(i * 55), 28), i * 2 + 6, i * 2 + 18, 2),\n      ..dust(i + 1, n)\n    ]\n  }\n}\n\nfn pressure_spokes(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> [\n      Path(PressureLine(Point(0, 0), Point({ i - n / 2 } * 50, 0 - 260), i * 48), 20 + i, 34 + i, 5),\n      ..pressure_spokes(i + 1, n)\n    ]\n  }\n}\n",
                ],
                listPrepend(
                  [
                    "light_painter",
                    "fn draw(shape_slider: Int) -> List(Path) {\n  let arms = 5 + shape_slider / 20\n  paint(0, arms)\n}\n\nfn paint(i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let hue = i * 360 / n\n      let tip = Point({ i - n / 2 } * 55, 0 - 300 + i * 8)\n      [\n        Path(SparkLine(Point(0, 280), tip, hue, 36), i * 3, i * 3 + 18, 3),\n        Path(Ribbon(Point(0 - 40, 200), tip, hue, complement(hue), 10), i * 3 + 2, i * 3 + 20, 2),\n        Path(PressureLine(Point(40, 200), tip, complement(hue)), i * 3 + 4, i * 3 + 22, 4),\n        Path(DustArc(Point(0, 0), 120 + i * 20, i * 30, i * 30 + 160, hue + 60, 50), i * 3 + 6, i * 3 + 24, 2),\n        ..paint(i + 1, n)\n      ]\n    }\n  }\n}\n",
                  ],
                  $List$Empty$const,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  ),
);
