//# sourceMappingURL=drawing.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $errors from "./errors.mjs";
import { BadDrawing, EvalError$PathLimit$const } from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { VData, VInt, VList } from "./evaluator.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";
import * as $limits from "./limits.mjs";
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
  Path,
  Point,
  Polygon,
  PressureLine,
  Ribbon,
  SparkLine,
} from "./shape.mjs";

function to_point(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("expected a Point"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(new BadDrawing("expected a Point"));
      } else if ($1.tail instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let $3 = $1.head;
          if ($3 instanceof VInt && v.tag === "Point") {
            let x = $2[0];
            let y = $3[0];
            return new Ok(new Point($int.to_float(x), $int.to_float(y)));
          } else {
            return new Error(new BadDrawing("expected a Point"));
          }
        } else {
          return new Error(new BadDrawing("expected a Point"));
        }
      } else {
        return new Error(new BadDrawing("expected a Point"));
      }
    }
  } else {
    return new Error(new BadDrawing("expected a Point"));
  }
}

function to_points(v) {
  if (v instanceof VList) {
    let items = v[0];
    if (items instanceof $Empty) {
      return new Error(new BadDrawing("a polygon needs at least three points"));
    } else {
      return $result.try$(
        $list.try_map(items, to_point),
        (pts) => {
          let $ = $list.length(pts) < 3;
          if ($) {
            return new Error(
              new BadDrawing("a polygon needs at least three points"),
            );
          } else {
            return new Ok(pts);
          }
        },
      );
    }
  } else {
    return new Error(new BadDrawing("polygon points must be a list of Points"));
  }
}

function to_shape(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(
        new BadDrawing("a Path's shape must be a recognized shape"),
      );
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("a Path's shape must be a recognized shape"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = v.tag;
          if ($3 === "Line") {
            let start = $.head;
            let end = $1.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(end),
                  (b) => { return new Ok(new Line(a, b)); },
                );
              },
            );
          } else if ($3 === "Polygon") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let points = $.head;
              let hue = $4[0];
              return $result.try$(
                to_points(points),
                (pts) => { return new Ok(new Polygon(pts, hue)); },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else if ($3 === "FilledPolygon") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let points = $.head;
              let hue = $4[0];
              return $result.try$(
                to_points(points),
                (pts) => { return new Ok(new FilledPolygon(pts, hue)); },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let $4 = $2.head;
            if ($4 instanceof VInt) {
              let $5 = v.tag;
              if ($5 === "ColorLine") {
                let start = $.head;
                let end = $1.head;
                let hue = $4[0];
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(end),
                      (b) => { return new Ok(new ColorLine(a, b, hue)); },
                    );
                  },
                );
              } else if ($5 === "GlowLine") {
                let start = $.head;
                let end = $1.head;
                let hue = $4[0];
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(end),
                      (b) => { return new Ok(new GlowLine(a, b, hue)); },
                    );
                  },
                );
              } else if ($5 === "DashLine") {
                let start = $.head;
                let end = $1.head;
                let hue = $4[0];
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(end),
                      (b) => { return new Ok(new DashLine(a, b, hue)); },
                    );
                  },
                );
              } else if ($5 === "Circle") {
                let $6 = $1.head;
                if ($6 instanceof VInt) {
                  let center = $.head;
                  let hue = $4[0];
                  let radius = $6[0];
                  return $result.try$(
                    to_point(center),
                    (c) => {
                      return new Ok(new Circle(c, $int.to_float(radius), hue));
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else if ($5 === "PressureLine") {
                let start = $.head;
                let end = $1.head;
                let hue = $4[0];
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(end),
                      (b) => { return new Ok(new PressureLine(a, b, hue)); },
                    );
                  },
                );
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            let $4 = $3.tail;
            if ($4 instanceof $Empty) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt && v.tag === "SparkLine") {
                  let start = $.head;
                  let end = $1.head;
                  let hue = $5[0];
                  let density = $6[0];
                  return $result.try$(
                    to_point(start),
                    (a) => {
                      return $result.try$(
                        to_point(end),
                        (b) => {
                          return new Ok(
                            new SparkLine(a, b, hue, $int.max(2, density)),
                          );
                        },
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else {
              let $5 = $4.tail;
              if ($5 instanceof $Empty) {
                let $6 = $4.head;
                if ($6 instanceof VInt) {
                  let $7 = $2.head;
                  if ($7 instanceof VInt) {
                    let $8 = $3.head;
                    if ($8 instanceof VInt) {
                      let $9 = $1.head;
                      if ($9 instanceof VInt) {
                        let $10 = v.tag;
                        if ($10 === "Arc") {
                          let center = $.head;
                          let hue = $6[0];
                          let a0 = $7[0];
                          let a1 = $8[0];
                          let radius = $9[0];
                          return $result.try$(
                            to_point(center),
                            (c) => {
                              return new Ok(
                                new Arc(
                                  c,
                                  $int.to_float(radius),
                                  $int.to_float(a0),
                                  $int.to_float(a1),
                                  hue,
                                ),
                              );
                            },
                          );
                        } else if ($10 === "Bezier") {
                          let a = $.head;
                          let b = $9;
                          let c = $7;
                          let d = $8;
                          let hue = $6[0];
                          return $result.try$(
                            to_point(a),
                            (p0) => {
                              return $result.try$(
                                to_point(b),
                                (p1) => {
                                  return $result.try$(
                                    to_point(c),
                                    (p2) => {
                                      return $result.try$(
                                        to_point(d),
                                        (p3) => {
                                          return new Ok(
                                            new Bezier(p0, p1, p2, p3, hue),
                                          );
                                        },
                                      );
                                    },
                                  );
                                },
                              );
                            },
                          );
                        } else if ($10 === "Ribbon") {
                          let start = $.head;
                          let end = $9;
                          let width = $6[0];
                          let hue_a = $7[0];
                          let hue_b = $8[0];
                          return $result.try$(
                            to_point(start),
                            (a) => {
                              return $result.try$(
                                to_point(end),
                                (b) => {
                                  return new Ok(
                                    new Ribbon(
                                      a,
                                      b,
                                      hue_a,
                                      hue_b,
                                      $int.max(1, width),
                                    ),
                                  );
                                },
                              );
                            },
                          );
                        } else {
                          return new Error(
                            new BadDrawing(
                              "a Path's shape must be a recognized shape",
                            ),
                          );
                        }
                      } else {
                        let $10 = v.tag;
                        if ($10 === "Bezier") {
                          let a = $.head;
                          let b = $9;
                          let c = $7;
                          let d = $8;
                          let hue = $6[0];
                          return $result.try$(
                            to_point(a),
                            (p0) => {
                              return $result.try$(
                                to_point(b),
                                (p1) => {
                                  return $result.try$(
                                    to_point(c),
                                    (p2) => {
                                      return $result.try$(
                                        to_point(d),
                                        (p3) => {
                                          return new Ok(
                                            new Bezier(p0, p1, p2, p3, hue),
                                          );
                                        },
                                      );
                                    },
                                  );
                                },
                              );
                            },
                          );
                        } else if ($10 === "Ribbon") {
                          let start = $.head;
                          let end = $9;
                          let width = $6[0];
                          let hue_a = $7[0];
                          let hue_b = $8[0];
                          return $result.try$(
                            to_point(start),
                            (a) => {
                              return $result.try$(
                                to_point(end),
                                (b) => {
                                  return new Ok(
                                    new Ribbon(
                                      a,
                                      b,
                                      hue_a,
                                      hue_b,
                                      $int.max(1, width),
                                    ),
                                  );
                                },
                              );
                            },
                          );
                        } else {
                          return new Error(
                            new BadDrawing(
                              "a Path's shape must be a recognized shape",
                            ),
                          );
                        }
                      }
                    } else if (v.tag === "Bezier") {
                      let a = $.head;
                      let b = $1.head;
                      let c = $7;
                      let d = $8;
                      let hue = $6[0];
                      return $result.try$(
                        to_point(a),
                        (p0) => {
                          return $result.try$(
                            to_point(b),
                            (p1) => {
                              return $result.try$(
                                to_point(c),
                                (p2) => {
                                  return $result.try$(
                                    to_point(d),
                                    (p3) => {
                                      return new Ok(
                                        new Bezier(p0, p1, p2, p3, hue),
                                      );
                                    },
                                  );
                                },
                              );
                            },
                          );
                        },
                      );
                    } else {
                      return new Error(
                        new BadDrawing(
                          "a Path's shape must be a recognized shape",
                        ),
                      );
                    }
                  } else if (v.tag === "Bezier") {
                    let a = $.head;
                    let b = $1.head;
                    let c = $7;
                    let d = $3.head;
                    let hue = $6[0];
                    return $result.try$(
                      to_point(a),
                      (p0) => {
                        return $result.try$(
                          to_point(b),
                          (p1) => {
                            return $result.try$(
                              to_point(c),
                              (p2) => {
                                return $result.try$(
                                  to_point(d),
                                  (p3) => {
                                    return new Ok(
                                      new Bezier(p0, p1, p2, p3, hue),
                                    );
                                  },
                                );
                              },
                            );
                          },
                        );
                      },
                    );
                  } else {
                    return new Error(
                      new BadDrawing(
                        "a Path's shape must be a recognized shape",
                      ),
                    );
                  }
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else if ($5.tail instanceof $Empty) {
                let $6 = $1.head;
                if ($6 instanceof VInt) {
                  let $7 = $2.head;
                  if ($7 instanceof VInt) {
                    let $8 = $3.head;
                    if ($8 instanceof VInt) {
                      let $9 = $4.head;
                      if ($9 instanceof VInt) {
                        let $10 = $5.head;
                        if ($10 instanceof VInt && v.tag === "DustArc") {
                          let center = $.head;
                          let radius = $6[0];
                          let a0 = $7[0];
                          let a1 = $8[0];
                          let hue = $9[0];
                          let density = $10[0];
                          return $result.try$(
                            to_point(center),
                            (c) => {
                              return new Ok(
                                new DustArc(
                                  c,
                                  $int.to_float(radius),
                                  $int.to_float(a0),
                                  $int.to_float(a1),
                                  hue,
                                  $int.max(2, density),
                                ),
                              );
                            },
                          );
                        } else {
                          return new Error(
                            new BadDrawing(
                              "a Path's shape must be a recognized shape",
                            ),
                          );
                        }
                      } else {
                        return new Error(
                          new BadDrawing(
                            "a Path's shape must be a recognized shape",
                          ),
                        );
                      }
                    } else {
                      return new Error(
                        new BadDrawing(
                          "a Path's shape must be a recognized shape",
                        ),
                      );
                    }
                  } else {
                    return new Error(
                      new BadDrawing(
                        "a Path's shape must be a recognized shape",
                      ),
                    );
                  }
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            }
          }
        }
      }
    }
  } else {
    return new Error(
      new BadDrawing("a Path's shape must be a recognized shape"),
    );
  }
}

function to_path(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("some element is not a well-formed path"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("some element is not a well-formed path"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("some element is not a well-formed path"),
          );
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          } else if ($3.tail instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt && v.tag === "Path") {
                  let shape = $.head;
                  let start = $4[0];
                  let end = $5[0];
                  let thickness = $6[0];
                  return $result.try$(
                    to_shape(shape),
                    (s) => {
                      return new Ok(
                        new Path(
                          s,
                          $int.to_float(start),
                          $int.to_float(end),
                          $int.to_float(thickness),
                        ),
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("some element is not a well-formed path"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("some element is not a well-formed path"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("some element is not a well-formed path"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          }
        }
      }
    }
  } else {
    return new Error(new BadDrawing("some element is not a well-formed path"));
  }
}

/**
 * Call the program's draw function on shape_slider, returning its list of
 * paths or the evaluation error, so the app can show failures.
 */
export function try_draw(shape_slider, global) {
  let $ = $evaluator.run(
    "draw",
    listPrepend(new VInt(shape_slider), $List$Empty$const),
    global,
  );
  if ($ instanceof Ok) {
    let $1 = $[0];
    if ($1 instanceof VList) {
      let items = $1[0];
      let $2 = $list.length(items) > $limits.path_limit;
      if ($2) {
        return new Error(EvalError$PathLimit$const);
      } else {
        return $list.try_map(items, to_path);
      }
    } else {
      return new Error(new BadDrawing("return value of draw is not a list"));
    }
  } else {
    return $;
  }
}
