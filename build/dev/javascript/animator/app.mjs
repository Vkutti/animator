//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  Error,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  divideFloat,
  divideInt,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, error_text, shape_slider, speed_input, paused, kaleidoscope, echoes, polar_warp, light_paint, drawings, current) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.error_text = error_text;
    this.shape_slider = shape_slider;
    this.speed_input = speed_input;
    this.paused = paused;
    this.kaleidoscope = kaleidoscope;
    this.echoes = echoes;
    this.polar_warp = polar_warp;
    this.light_paint = light_paint;
    this.drawings = drawings;
    this.current = current;
  }
}
export const Model$Model = (source, code_open, error_text, shape_slider, speed_input, paused, kaleidoscope, echoes, polar_warp, light_paint, drawings, current) =>
  new Model(source,
  code_open,
  error_text,
  shape_slider,
  speed_input,
  paused,
  kaleidoscope,
  echoes,
  polar_warp,
  light_paint,
  drawings,
  current);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$error_text = (value) => value.error_text;
export const Model$Model$2 = (value) => value.error_text;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$3 = (value) => value.shape_slider;
export const Model$Model$speed_input = (value) => value.speed_input;
export const Model$Model$4 = (value) => value.speed_input;
export const Model$Model$paused = (value) => value.paused;
export const Model$Model$5 = (value) => value.paused;
export const Model$Model$kaleidoscope = (value) => value.kaleidoscope;
export const Model$Model$6 = (value) => value.kaleidoscope;
export const Model$Model$echoes = (value) => value.echoes;
export const Model$Model$7 = (value) => value.echoes;
export const Model$Model$polar_warp = (value) => value.polar_warp;
export const Model$Model$8 = (value) => value.polar_warp;
export const Model$Model$light_paint = (value) => value.light_paint;
export const Model$Model$9 = (value) => value.light_paint;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$10 = (value) => value.drawings;
export const Model$Model$current = (value) => value.current;
export const Model$Model$11 = (value) => value.current;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class SetKaleidoscope extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetKaleidoscope = ($0) => new SetKaleidoscope($0);
export const Msg$isSetKaleidoscope = (value) =>
  value instanceof SetKaleidoscope;
export const Msg$SetKaleidoscope$0 = (value) => value[0];

export class SetEchoes extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetEchoes = ($0) => new SetEchoes($0);
export const Msg$isSetEchoes = (value) => value instanceof SetEchoes;
export const Msg$SetEchoes$0 = (value) => value[0];

export class SetPolarWarp extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetPolarWarp = ($0) => new SetPolarWarp($0);
export const Msg$isSetPolarWarp = (value) => value instanceof SetPolarWarp;
export const Msg$SetPolarWarp$0 = (value) => value[0];

export class ToggleLightPaint extends $CustomType {}
export const Msg$ToggleLightPaint$const = new ToggleLightPaint();
export const Msg$ToggleLightPaint = () => Msg$ToggleLightPaint$const;
export const Msg$isToggleLightPaint = (value) =>
  value instanceof ToggleLightPaint;

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class CreateDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$CreateDrawing = ($0) => new CreateDrawing($0);
export const Msg$isCreateDrawing = (value) => value instanceof CreateDrawing;
export const Msg$CreateDrawing$0 = (value) => value[0];

export class TogglePause extends $CustomType {}
export const Msg$TogglePause$const = new TogglePause();
export const Msg$TogglePause = () => Msg$TogglePause$const;
export const Msg$isTogglePause = (value) => value instanceof TogglePause;

export class ResetClock extends $CustomType {}
export const Msg$ResetClock$const = new ResetClock();
export const Msg$ResetClock = () => Msg$ResetClock$const;
export const Msg$isResetClock = (value) => value instanceof ResetClock;

const starter_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

const stroke = "#f3e6c8";

const new_drawing = "new";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://Vkutti.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = true;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

export function init(_) {
  let library = $data.load_library();
  let _block;
  let $ = $data.drawing_source(library, library.current);
  if ($ instanceof Ok) {
    let source = $[0];
    _block = source;
  } else {
    _block = starter_code;
  }
  let source = _block;
  return [
    new Model(
      source,
      true,
      "",
      0,
      "1",
      false,
      1,
      0,
      0,
      false,
      library.drawings,
      library.current,
    ),
    $effect.batch(
      listPrepend(
        $effect.from(
          (_) => {
            $render.set_speed(1.0);
            $render.set_light_paint(false);
            return $render.reset_clock();
          },
        ),
        listPrepend(
          $editor.mount(source, (var0) => { return new SetCode(var0); }),
          listPrepend(
            $effect.from(
              (dispatch) => { return dispatch(new SetCode(source)); },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  ];
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function sector_indexes_loop(loop$i, loop$sectors, loop$acc) {
  while (true) {
    let i = loop$i;
    let sectors = loop$sectors;
    let acc = loop$acc;
    let $ = i >= sectors;
    if ($) {
      return $list.reverse(acc);
    } else {
      loop$i = i + 1;
      loop$sectors = sectors;
      loop$acc = listPrepend(i, acc);
    }
  }
}

function sector_indexes(sectors) {
  return sector_indexes_loop(0, sectors, $List$Empty$const);
}

function mirror_sectors(paths, sectors) {
  return $list.flat_map(
    sector_indexes(sectors),
    (i) => {
      let degrees = divideFloat(
        (360.0 * $int.to_float(i)),
        $int.to_float(sectors)
      );
      let hue_shift = divideInt(360 * i, sectors);
      return $list.map(
        paths,
        (path) => { return $render.rotate_path(path, degrees, hue_shift); },
      );
    },
  );
}

function echo_indexes(echoes) {
  return sector_indexes_loop(0, echoes + 1, $List$Empty$const);
}

function apply_echoes(paths, echoes) {
  let $ = echoes <= 0;
  if ($) {
    return paths;
  } else {
    return $list.flat_map(
      echo_indexes(echoes),
      (i) => {
        let shift = $int.to_float(i) * 6.0;
        let hue = i * 28;
        return $list.map(
          paths,
          (path) => { return $render.echo_path(path, shift, hue); },
        );
      },
    );
  }
}

function render_paths(model, paths) {
  let base = $list.map(
    paths,
    (path) => { return $render.render_path(path, stroke); },
  );
  let echoed = apply_echoes(base, model.echoes);
  let _block;
  let $ = model.kaleidoscope <= 1;
  if ($) {
    _block = echoed;
  } else {
    _block = mirror_sectors(echoed, model.kaleidoscope);
  }
  let mirrored = _block;
  return $list.map(
    mirrored,
    (path) => { return $render.polar_warp_path(path, model.polar_warp); },
  );
}

function snap_kaleidoscope(n) {
  if (n === 2) {
    return n;
  } else if (n === 4) {
    return n;
  } else if (n === 6) {
    return n;
  } else if (n === 8) {
    return n;
  } else {
    return 1;
  }
}

function show_drawing(model, paths, restart) {
  return $effect.from(
    (_) => {
      if (restart) {
        $render.reset_clock();
      } else {
        undefined;
      }
      return $render.set_drawing(render_paths(model, paths));
    },
  );
}

function clear_drawing(restart) {
  return $effect.from(
    (_) => {
      if (restart) {
        $render.reset_clock();
      } else {
        undefined;
      }
      return $render.set_drawing($List$Empty$const);
    },
  );
}

function apply_program(model, restart) {
  let restart$1 = restart || (model.error_text !== "");
  let $ = run_source(model.shape_slider, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let model$1 = new Model(
      model.source,
      model.code_open,
      "",
      model.shape_slider,
      model.speed_input,
      model.paused,
      model.kaleidoscope,
      model.echoes,
      model.polar_warp,
      model.light_paint,
      model.drawings,
      model.current,
    );
    return [model$1, show_drawing(model$1, paths, restart$1)];
  } else {
    let message = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        message,
        model.shape_slider,
        model.speed_input,
        model.paused,
        model.kaleidoscope,
        model.echoes,
        model.polar_warp,
        model.light_paint,
        model.drawings,
        model.current,
      ),
      clear_drawing(restart$1),
    ];
  }
}

function remember(model, source) {
  let _block;
  let $ = $list.key_find(model.drawings, model.current);
  if ($ instanceof Ok) {
    _block = $list.map(
      model.drawings,
      (drawing) => {
        let name = drawing[0];
        let saved = drawing[1];
        let $1 = name === model.current;
        if ($1) {
          return [name, source];
        } else {
          return [name, saved];
        }
      },
    );
  } else {
    _block = $list.append(
      model.drawings,
      listPrepend([model.current, source], $List$Empty$const),
    );
  }
  let drawings = _block;
  $data.save_library(new $data.Library(model.current, drawings));
  return new Model(
    source,
    model.code_open,
    model.error_text,
    model.shape_slider,
    model.speed_input,
    model.paused,
    model.kaleidoscope,
    model.echoes,
    model.polar_warp,
    model.light_paint,
    drawings,
    model.current,
  );
}

function open_named(model, name) {
  let $ = name === model.current;
  if ($) {
    return [model, $effect.none()];
  } else {
    let $1 = $list.key_find(model.drawings, name);
    if ($1 instanceof Ok) {
      let source = $1[0];
      let model$1 = new Model(
        source,
        model.code_open,
        model.error_text,
        model.shape_slider,
        model.speed_input,
        model.paused,
        model.kaleidoscope,
        model.echoes,
        model.polar_warp,
        model.light_paint,
        model.drawings,
        name,
      );
      $data.save_library(new $data.Library(name, model$1.drawings));
      let $2 = apply_program(model$1, true);
      let model$2 = $2[0];
      let draw = $2[1];
      return [
        model$2,
        $effect.batch(
          listPrepend(
            $editor.mount(source, (var0) => { return new SetCode(var0); }),
            listPrepend(draw, $List$Empty$const),
          ),
        ),
      ];
    } else {
      return [model, $effect.none()];
    }
  }
}

function sanitize_name(raw) {
  let _pipe = raw;
  let _pipe$1 = $string.replace(_pipe, "\r\n", " ");
  let _pipe$2 = $string.replace(_pipe$1, "\n", " ");
  let _pipe$3 = $string.replace(_pipe$2, "\r", " ");
  return $string.trim(_pipe$3);
}

function parse_rate(raw) {
  let $ = $float.parse(raw);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = $int.parse(raw);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($int.to_float(n));
    } else {
      return new Error(undefined);
    }
  }
}

function speed_rate(model) {
  let $ = parse_rate(model.speed_input);
  if ($ instanceof Ok) {
    let rate = $[0];
    return rate;
  } else {
    return 1.0;
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    return apply_program(remember(model, text), false);
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.error_text,
        model.shape_slider,
        model.speed_input,
        model.paused,
        model.kaleidoscope,
        model.echoes,
        model.polar_warp,
        model.light_paint,
        model.drawings,
        model.current,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShape) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let n = $[0];
      return apply_program(
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          $int.clamp(n, 0, 100),
          model.speed_input,
          model.paused,
          model.kaleidoscope,
          model.echoes,
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        false,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let raw = msg[0];
    let $ = parse_rate(raw);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          raw,
          false,
          model.kaleidoscope,
          model.echoes,
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetKaleidoscope) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let n = $[0];
      return apply_program(
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          model.speed_input,
          model.paused,
          snap_kaleidoscope(n),
          model.echoes,
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        false,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetEchoes) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let n = $[0];
      return apply_program(
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          model.speed_input,
          model.paused,
          model.kaleidoscope,
          $int.clamp(n, 0, 5),
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        false,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetPolarWarp) {
    let raw = msg[0];
    let $ = $int.parse(raw);
    if ($ instanceof Ok) {
      let n = $[0];
      return apply_program(
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          model.speed_input,
          model.paused,
          model.kaleidoscope,
          model.echoes,
          $int.clamp(n, 0, 100),
          model.light_paint,
          model.drawings,
          model.current,
        ),
        false,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof ToggleLightPaint) {
    let on = !model.light_paint;
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.error_text,
      model.shape_slider,
      model.speed_input,
      model.paused,
      model.kaleidoscope,
      model.echoes,
      model.polar_warp,
      on,
      model.drawings,
      model.current,
    );
    return [
      model$1,
      $effect.batch(
        listPrepend(
          $effect.from((_) => { return $render.set_light_paint(on); }),
          listPrepend(
            (() => {
              let $ = run_source(model$1.shape_slider, model$1.source);
              if ($ instanceof Ok) {
                let paths = $[0];
                return show_drawing(model$1, paths, false);
              } else {
                return $effect.none();
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  } else if (msg instanceof SelectDrawing) {
    let choice = msg[0];
    let $ = choice === new_drawing;
    if ($) {
      return [
        model,
        $effect.from(
          (dispatch) => {
            return dispatch(new CreateDrawing($data.prompt_drawing_name()));
          },
        ),
      ];
    } else {
      let $1 = $string.split_once(choice, "drawing:");
      if ($1 instanceof Ok && $1[0][0] === "") {
        let name = $1[0][1];
        return open_named(model, name);
      } else {
        return [model, $effect.none()];
      }
    }
  } else if (msg instanceof CreateDrawing) {
    let raw = msg[0];
    let name = sanitize_name(raw);
    let $ = name === "";
    if ($) {
      return [model, $effect.none()];
    } else {
      let $1 = $list.key_find(model.drawings, name);
      if ($1 instanceof Ok) {
        return open_named(model, name);
      } else {
        return open_named(
          new Model(
            model.source,
            model.code_open,
            model.error_text,
            model.shape_slider,
            model.speed_input,
            model.paused,
            model.kaleidoscope,
            model.echoes,
            model.polar_warp,
            model.light_paint,
            $list.append(
              model.drawings,
              listPrepend([name, starter_code], $List$Empty$const),
            ),
            model.current,
          ),
          name,
        );
      }
    }
  } else if (msg instanceof TogglePause) {
    let $ = model.paused;
    if ($) {
      return [
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          model.speed_input,
          false,
          model.kaleidoscope,
          model.echoes,
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        $effect.from((_) => { return $render.set_speed(speed_rate(model)); }),
      ];
    } else {
      return [
        new Model(
          model.source,
          model.code_open,
          model.error_text,
          model.shape_slider,
          model.speed_input,
          true,
          model.kaleidoscope,
          model.echoes,
          model.polar_warp,
          model.light_paint,
          model.drawings,
          model.current,
        ),
        $effect.from((_) => { return $render.set_speed(0.0); }),
      ];
    }
  } else {
    return [model, $effect.from((_) => { return $render.reset_clock(); })];
  }
}

function view_error(model) {
  let $ = model.error_text;
  if ($ === "") {
    return $element.none();
  } else {
    let message = $;
    return $html.div(
      listPrepend(
        $attr.class$("error-banner"),
        listPrepend($attr.attribute("role", "alert"), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("error-title"), $List$Empty$const),
          listPrepend($html.text("Draw error"), $List$Empty$const),
        ),
        listPrepend(
          $html.pre(
            listPrepend($attr.class$("error-message"), $List$Empty$const),
            listPrepend($html.text(message), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      ),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.type_("button"),
        listPrepend(
          $attr.class$("icon-btn reveal-code"),
          listPrepend(
            $attr.attribute("title", "Show code"),
            listPrepend(
              $event.on_click(Msg$ToggleCode$const),
              $List$Empty$const,
            ),
          ),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(view_error(model), $List$Empty$const),
      ),
    ),
  );
}

function view_playback(model) {
  let _block;
  let $1 = model.paused;
  if ($1) {
    _block = ["Play", "Play"];
  } else {
    _block = ["Pause", "Pause"];
  }
  let $ = _block;
  let label = $[0];
  let title = $[1];
  return $html.div(
    listPrepend($attr.class$("playback"), $List$Empty$const),
    listPrepend(
      $html.button(
        listPrepend(
          $attr.type_("button"),
          listPrepend(
            $attr.class$("icon-btn"),
            listPrepend(
              $attr.attribute("title", title),
              listPrepend(
                $event.on_click(Msg$TogglePause$const),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        listPrepend($html.text(label), $List$Empty$const),
      ),
      listPrepend(
        $html.button(
          listPrepend(
            $attr.type_("button"),
            listPrepend(
              $attr.class$("icon-btn"),
              listPrepend(
                $attr.attribute("title", "Restart animation"),
                listPrepend(
                  $event.on_click(Msg$ResetClock$const),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
          listPrepend($html.text("Reset"), $List$Empty$const),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function speed_readout(model) {
  let $ = model.paused;
  if ($) {
    return model.speed_input + "× paused";
  } else {
    return model.speed_input + "×";
  }
}

function drawing_options(drawings, current) {
  return $list.append(
    $list.map(
      drawings,
      (drawing) => {
        let name = drawing[0];
        return $html.option(
          listPrepend(
            $attr.value("drawing:" + name),
            listPrepend($attr.selected(name === current), $List$Empty$const),
          ),
          name,
        );
      },
    ),
    listPrepend(
      $html.option(
        listPrepend($attr.value(new_drawing), $List$Empty$const),
        "New drawing…",
      ),
      $List$Empty$const,
    ),
  );
}

function view_toolbar(model) {
  return $html.div(
    listPrepend($attr.class$("toolbar"), $List$Empty$const),
    listPrepend(
      $html.label(
        listPrepend($attr.class$("control"), $List$Empty$const),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("control-label"), $List$Empty$const),
            listPrepend($html.text("Drawing"), $List$Empty$const),
          ),
          listPrepend(
            $html.select(
              listPrepend(
                $attr.class$("drawing-select"),
                listPrepend(
                  $attr.attribute("data-test-id", "drawing-select"),
                  listPrepend(
                    $attr.value("drawing:" + model.current),
                    listPrepend(
                      $event.on_change(
                        (var0) => { return new SelectDrawing(var0); },
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              drawing_options(model.drawings, model.current),
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        $html.label(
          listPrepend($attr.class$("control"), $List$Empty$const),
          listPrepend(
            $html.span(
              listPrepend($attr.class$("control-label"), $List$Empty$const),
              listPrepend($html.text("Shape"), $List$Empty$const),
            ),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.min("0"),
                    listPrepend(
                      $attr.max("100"),
                      listPrepend(
                        $attr.step("1"),
                        listPrepend(
                          $attr.value($int.to_string(model.shape_slider)),
                          listPrepend(
                            $attr.attribute("data-test-id", "shape-slider"),
                            listPrepend(
                              $attr.attribute("aria-label", "Shape slider"),
                              listPrepend(
                                $event.on_input(
                                  (var0) => { return new SetShape(var0); },
                                ),
                                listPrepend(
                                  $event.on_change(
                                    (var0) => { return new SetShape(var0); },
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              listPrepend(
                $html.span(
                  listPrepend($attr.class$("control-value"), $List$Empty$const),
                  listPrepend(
                    $html.text($int.to_string(model.shape_slider)),
                    $List$Empty$const,
                  ),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        listPrepend(
          $html.label(
            listPrepend($attr.class$("control"), $List$Empty$const),
            listPrepend(
              $html.span(
                listPrepend($attr.class$("control-label"), $List$Empty$const),
                listPrepend($html.text("Speed"), $List$Empty$const),
              ),
              listPrepend(
                $html.input(
                  listPrepend(
                    $attr.type_("range"),
                    listPrepend(
                      $attr.min("-3"),
                      listPrepend(
                        $attr.max("3"),
                        listPrepend(
                          $attr.step("0.1"),
                          listPrepend(
                            $attr.value(model.speed_input),
                            listPrepend(
                              $attr.attribute("data-test-id", "speed-slider"),
                              listPrepend(
                                $attr.attribute("aria-label", "Animation speed"),
                                listPrepend(
                                  $event.on_input(
                                    (var0) => { return new SetSpeed(var0); },
                                  ),
                                  listPrepend(
                                    $event.on_change(
                                      (var0) => { return new SetSpeed(var0); },
                                    ),
                                    $List$Empty$const,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("control-value"),
                      $List$Empty$const,
                    ),
                    listPrepend(
                      $html.text(speed_readout(model)),
                      $List$Empty$const,
                    ),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
          listPrepend(
            $html.label(
              listPrepend($attr.class$("control"), $List$Empty$const),
              listPrepend(
                $html.span(
                  listPrepend($attr.class$("control-label"), $List$Empty$const),
                  listPrepend($html.text("Kaleido"), $List$Empty$const),
                ),
                listPrepend(
                  $html.select(
                    listPrepend(
                      $attr.class$("drawing-select"),
                      listPrepend(
                        $attr.attribute("data-test-id", "kaleidoscope-slider"),
                        listPrepend(
                          $attr.attribute("aria-label", "Kaleidoscope sectors"),
                          listPrepend(
                            $attr.value($int.to_string(model.kaleidoscope)),
                            listPrepend(
                              $event.on_change(
                                (var0) => { return new SetKaleidoscope(var0); },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.option(
                        listPrepend(
                          $attr.value("1"),
                          listPrepend(
                            $attr.selected(model.kaleidoscope === 1),
                            $List$Empty$const,
                          ),
                        ),
                        "Off",
                      ),
                      listPrepend(
                        $html.option(
                          listPrepend(
                            $attr.value("2"),
                            listPrepend(
                              $attr.selected(model.kaleidoscope === 2),
                              $List$Empty$const,
                            ),
                          ),
                          "2",
                        ),
                        listPrepend(
                          $html.option(
                            listPrepend(
                              $attr.value("4"),
                              listPrepend(
                                $attr.selected(model.kaleidoscope === 4),
                                $List$Empty$const,
                              ),
                            ),
                            "4",
                          ),
                          listPrepend(
                            $html.option(
                              listPrepend(
                                $attr.value("6"),
                                listPrepend(
                                  $attr.selected(model.kaleidoscope === 6),
                                  $List$Empty$const,
                                ),
                              ),
                              "6",
                            ),
                            listPrepend(
                              $html.option(
                                listPrepend(
                                  $attr.value("8"),
                                  listPrepend(
                                    $attr.selected(model.kaleidoscope === 8),
                                    $List$Empty$const,
                                  ),
                                ),
                                "8",
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
            listPrepend(
              $html.label(
                listPrepend($attr.class$("control"), $List$Empty$const),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("control-label"),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text("Echoes"), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.input(
                      listPrepend(
                        $attr.type_("range"),
                        listPrepend(
                          $attr.min("0"),
                          listPrepend(
                            $attr.max("5"),
                            listPrepend(
                              $attr.step("1"),
                              listPrepend(
                                $attr.value($int.to_string(model.echoes)),
                                listPrepend(
                                  $attr.attribute(
                                    "data-test-id",
                                    "echoes-slider",
                                  ),
                                  listPrepend(
                                    $attr.attribute(
                                      "aria-label",
                                      "Echo delay count",
                                    ),
                                    listPrepend(
                                      $event.on_input(
                                        (var0) => { return new SetEchoes(var0); },
                                      ),
                                      listPrepend(
                                        $event.on_change(
                                          (var0) => {
                                            return new SetEchoes(var0);
                                          },
                                        ),
                                        $List$Empty$const,
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.span(
                        listPrepend(
                          $attr.class$("control-value"),
                          $List$Empty$const,
                        ),
                        listPrepend(
                          $html.text($int.to_string(model.echoes)),
                          $List$Empty$const,
                        ),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              listPrepend(
                $html.label(
                  listPrepend($attr.class$("control"), $List$Empty$const),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("control-label"),
                        $List$Empty$const,
                      ),
                      listPrepend($html.text("Warp"), $List$Empty$const),
                    ),
                    listPrepend(
                      $html.input(
                        listPrepend(
                          $attr.type_("range"),
                          listPrepend(
                            $attr.min("0"),
                            listPrepend(
                              $attr.max("100"),
                              listPrepend(
                                $attr.step("1"),
                                listPrepend(
                                  $attr.value($int.to_string(model.polar_warp)),
                                  listPrepend(
                                    $attr.attribute(
                                      "data-test-id",
                                      "polar-warp-slider",
                                    ),
                                    listPrepend(
                                      $attr.attribute(
                                        "aria-label",
                                        "Polar warp strength",
                                      ),
                                      listPrepend(
                                        $event.on_input(
                                          (var0) => {
                                            return new SetPolarWarp(var0);
                                          },
                                        ),
                                        listPrepend(
                                          $event.on_change(
                                            (var0) => {
                                              return new SetPolarWarp(var0);
                                            },
                                          ),
                                          $List$Empty$const,
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                      listPrepend(
                        $html.span(
                          listPrepend(
                            $attr.class$("control-value"),
                            $List$Empty$const,
                          ),
                          listPrepend(
                            $html.text($int.to_string(model.polar_warp)),
                            $List$Empty$const,
                          ),
                        ),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
                listPrepend(
                  $html.button(
                    listPrepend(
                      $attr.type_("button"),
                      listPrepend(
                        $attr.class$(
                          (() => {
                            let $ = model.light_paint;
                            if ($) {
                              return "icon-btn active-toggle";
                            } else {
                              return "icon-btn";
                            }
                          })(),
                        ),
                        listPrepend(
                          $attr.attribute("data-test-id", "light-paint-toggle"),
                          listPrepend(
                            $attr.attribute(
                              "title",
                              "Light painting / long exposure",
                            ),
                            listPrepend(
                              $event.on_click(Msg$ToggleLightPaint$const),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.text(
                        (() => {
                          let $ = model.light_paint;
                          if ($) {
                            return "Paint On";
                          } else {
                            return "Paint Off";
                          }
                        })(),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                  listPrepend(view_playback(model), $List$Empty$const),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("stage"), $List$Empty$const),
          listPrepend(
            view_toolbar(model),
            listPrepend(view_anim(model), $List$Empty$const),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      685,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 20796,
        end: 20845,
        pattern_start: 20807,
        pattern_end: 20812
      }
    )
  }
  return undefined;
}
