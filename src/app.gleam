//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://Vkutti.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = True

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = "https://drive.google.com/file/d/1levIDu6YaOZdKla4CqItaH2c1touhRSd/view?usp=sharing"

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const starter_code =
  "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

const stroke = "#f3e6c8"

// The select option that asks for a new drawing, rather than opening one.
// Drawing option values are prefixed so a drawing cannot be named this.
const new_drawing = "new"

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // A parse or evaluation error for the current code, or "" when it draws.
    error_text: String,
    // The Int passed to draw. The shape slider covers 0 to 100.
    shape_slider: Int,
    // The speed slider's current text, so the control stays where the user put it.
    speed_input: String,
    // When True, the animation is held still even if the speed slider isn't 0.
    paused: Bool,
    // Kaleidoscope sectors: 1 is off; 2/4/6/8 mirror around the origin.
    kaleidoscope: Int,
    // How many delayed colour-shifted replays to layer (0 = off).
    echoes: Int,
    // Polar swirl strength 0..100.
    polar_warp: Int,
    // Long-exposure additive light painting.
    light_paint: Bool,
    drawings: List(#(String, String)),
    current: String,
  )
}

pub type Msg {
  SetCode(String)
  ToggleCode
  SetShape(String)
  SetSpeed(String)
  SetKaleidoscope(String)
  SetEchoes(String)
  SetPolarWarp(String)
  ToggleLightPaint
  SelectDrawing(String)
  CreateDrawing(String)
  TogglePause
  ResetClock
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = data.load_library()
  let source = case data.drawing_source(library, library.current) {
    Ok(source) -> source
    Error(_) -> starter_code
  }
  #(
    Model(
      source: source,
      code_open: True,
      error_text: "",
      shape_slider: 0,
      speed_input: "1",
      paused: False,
      kaleidoscope: 1,
      echoes: 0,
      polar_warp: 0,
      light_paint: False,
      drawings: library.drawings,
      current: library.current,
    ),
    // The editor reports edits through SetCode, which also draws this source.
    // The clock starts at 0 and the speed at 1, including after a hot reload
    // that kept the previous canvas state.
    effect.batch([
      effect.from(fn(_) {
        render.set_speed(1.0)
        render.set_light_paint(False)
        render.reset_clock()
      }),
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

fn render_paths(model: Model, paths: List(Path)) -> List(render.RenderPath) {
  let base = list.map(paths, fn(path) { render.render_path(path, stroke) })
  let echoed = apply_echoes(base, model.echoes)
  let mirrored = case model.kaleidoscope <= 1 {
    True -> echoed
    False -> mirror_sectors(echoed, model.kaleidoscope)
  }
  list.map(mirrored, fn(path) { render.polar_warp_path(path, model.polar_warp) })
}

fn apply_echoes(
  paths: List(render.RenderPath),
  echoes: Int,
) -> List(render.RenderPath) {
  case echoes <= 0 {
    True -> paths
    False ->
      list.flat_map(echo_indexes(echoes), fn(i) {
        let shift = int.to_float(i) *. 6.0
        let hue = i * 28
        list.map(paths, fn(path) { render.echo_path(path, shift, hue) })
      })
  }
}

fn echo_indexes(echoes: Int) -> List(Int) {
  sector_indexes_loop(0, echoes + 1, [])
}

fn mirror_sectors(
  paths: List(render.RenderPath),
  sectors: Int,
) -> List(render.RenderPath) {
  list.flat_map(sector_indexes(sectors), fn(i) {
    let degrees = 360.0 *. int.to_float(i) /. int.to_float(sectors)
    let hue_shift = 360 * i / sectors
    list.map(paths, fn(path) { render.rotate_path(path, degrees, hue_shift) })
  })
}

fn sector_indexes(sectors: Int) -> List(Int) {
  sector_indexes_loop(0, sectors, [])
}

fn sector_indexes_loop(i: Int, sectors: Int, acc: List(Int)) -> List(Int) {
  case i >= sectors {
    True -> list.reverse(acc)
    False -> sector_indexes_loop(i + 1, sectors, [i, ..acc])
  }
}

fn snap_kaleidoscope(n: Int) -> Int {
  case n {
    2 -> 2
    4 -> 4
    6 -> 6
    8 -> 8
    _ -> 1
  }
}

// Keystrokes leave the clock alone, so a finished drawing stays finished while
// it is edited. A drawing that just started working again, or a different
// drawing, restarts from an empty canvas. The shape slider never restarts it:
// a finished drawing shows the new shape complete.
fn show_drawing(model: Model, paths: List(Path), restart: Bool) -> Effect(Msg) {
  effect.from(fn(_) {
    case restart {
      True -> render.reset_clock()
      False -> Nil
    }
    render.set_drawing(render_paths(model, paths))
  })
}

fn clear_drawing(restart: Bool) -> Effect(Msg) {
  effect.from(fn(_) {
    case restart {
      True -> render.reset_clock()
      False -> Nil
    }
    render.set_drawing([])
  })
}

fn apply_program(model: Model, restart: Bool) -> #(Model, Effect(Msg)) {
  let restart = restart || model.error_text != ""
  case run_source(model.shape_slider, model.source) {
    Ok(paths) -> {
      let model = Model(..model, error_text: "")
      #(model, show_drawing(model, paths, restart))
    }
    Error(message) -> #(
      Model(..model, error_text: message),
      clear_drawing(restart),
    )
  }
}

fn remember(model: Model, source: String) -> Model {
  let drawings = case list.key_find(model.drawings, model.current) {
    Error(_) -> list.append(model.drawings, [#(model.current, source)])
    Ok(_) ->
      list.map(model.drawings, fn(drawing) {
        let #(name, saved) = drawing
        case name == model.current {
          True -> #(name, source)
          False -> #(name, saved)
        }
      })
  }
  data.save_library(data.Library(current: model.current, drawings: drawings))
  Model(..model, source: source, drawings: drawings)
}

fn open_named(model: Model, name: String) -> #(Model, Effect(Msg)) {
  case name == model.current {
    True -> #(model, effect.none())
    False ->
      case list.key_find(model.drawings, name) {
        Error(_) -> #(model, effect.none())
        Ok(source) -> {
          let model = Model(..model, current: name, source: source)
          data.save_library(data.Library(
            current: name,
            drawings: model.drawings,
          ))
          let #(model, draw) = apply_program(model, True)
          #(model, effect.batch([editor.mount(source, SetCode), draw]))
        }
      }
  }
}

fn sanitize_name(raw: String) -> String {
  raw
  |> string.replace("\r\n", " ")
  |> string.replace("\n", " ")
  |> string.replace("\r", " ")
  |> string.trim
}

// A range input reports a whole number without a decimal point ("1", "-2").
// gleam's float.parse only accepts a point, so those fall through to int.parse.
fn parse_rate(raw: String) -> Result(Float, Nil) {
  case float.parse(raw) {
    Ok(rate) -> Ok(rate)
    Error(_) ->
      case int.parse(raw) {
        Ok(n) -> Ok(int.to_float(n))
        Error(_) -> Error(Nil)
      }
  }
}

fn speed_rate(model: Model) -> Float {
  case parse_rate(model.speed_input) {
    Ok(rate) -> rate
    Error(_) -> 1.0
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke in the editor, save the code and draw it again.
    SetCode(text) -> apply_program(remember(model, text), False)

    SetShape(raw) ->
      case int.parse(raw) {
        Error(_) -> #(model, effect.none())
        Ok(n) ->
          apply_program(
            Model(..model, shape_slider: int.clamp(n, min: 0, max: 100)),
            False,
          )
      }

    SetSpeed(raw) ->
      case parse_rate(raw) {
        Error(_) -> #(model, effect.none())
        Ok(rate) -> #(
          Model(..model, speed_input: raw, paused: False),
          effect.from(fn(_) { render.set_speed(rate) }),
        )
      }

    SetKaleidoscope(raw) ->
      case int.parse(raw) {
        Error(_) -> #(model, effect.none())
        Ok(n) ->
          apply_program(
            Model(..model, kaleidoscope: snap_kaleidoscope(n)),
            False,
          )
      }

    SetEchoes(raw) ->
      case int.parse(raw) {
        Error(_) -> #(model, effect.none())
        Ok(n) ->
          apply_program(
            Model(..model, echoes: int.clamp(n, min: 0, max: 5)),
            False,
          )
      }

    SetPolarWarp(raw) ->
      case int.parse(raw) {
        Error(_) -> #(model, effect.none())
        Ok(n) ->
          apply_program(
            Model(..model, polar_warp: int.clamp(n, min: 0, max: 100)),
            False,
          )
      }

    ToggleLightPaint -> {
      let on = !model.light_paint
      let model = Model(..model, light_paint: on)
      #(
        model,
        effect.batch([
          effect.from(fn(_) { render.set_light_paint(on) }),
          case run_source(model.shape_slider, model.source) {
            Ok(paths) -> show_drawing(model, paths, False)
            Error(_) -> effect.none()
          },
        ]),
      )
    }

    SelectDrawing(choice) ->
      case choice == new_drawing {
        True -> #(
          model,
          effect.from(fn(dispatch) {
            dispatch(CreateDrawing(data.prompt_drawing_name()))
          }),
        )
        False ->
          case string.split_once(choice, "drawing:") {
            Ok(#("", name)) -> open_named(model, name)
            _ -> #(model, effect.none())
          }
      }

    CreateDrawing(raw) -> {
      let name = sanitize_name(raw)
      case name == "" {
        True -> #(model, effect.none())
        False ->
          case list.key_find(model.drawings, name) {
            Ok(_) -> open_named(model, name)
            Error(_) ->
              open_named(
                Model(
                  ..model,
                  drawings: list.append(model.drawings, [
                    #(name, starter_code),
                  ]),
                ),
                name,
              )
          }
      }
    }

    TogglePause ->
      case model.paused {
        True -> #(
          Model(..model, paused: False),
          effect.from(fn(_) { render.set_speed(speed_rate(model)) }),
        )
        False -> #(
          Model(..model, paused: True),
          effect.from(fn(_) { render.set_speed(0.0) }),
        )
      }

    ResetClock -> #(model, effect.from(fn(_) { render.reset_clock() }))
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    html.div([attr.class("stage")], [
      view_toolbar(model),
      view_anim(model),
    ]),
  ])
}

fn view_toolbar(model: Model) -> Element(Msg) {
  html.div([attr.class("toolbar")], [
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Drawing")]),
      html.select(
        [
          attr.class("drawing-select"),
          attr.attribute("data-test-id", "drawing-select"),
          attr.value("drawing:" <> model.current),
          event.on_change(SelectDrawing),
        ],
        drawing_options(model.drawings, model.current),
      ),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Shape")]),
      html.input([
        attr.type_("range"),
        attr.min("0"),
        attr.max("100"),
        attr.step("1"),
        attr.value(int.to_string(model.shape_slider)),
        attr.attribute("data-test-id", "shape-slider"),
        attr.attribute("aria-label", "Shape slider"),
        event.on_input(SetShape),
        event.on_change(SetShape),
      ]),
      html.span([attr.class("control-value")], [
        html.text(int.to_string(model.shape_slider)),
      ]),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Speed")]),
      html.input([
        attr.type_("range"),
        attr.min("-3"),
        attr.max("3"),
        attr.step("0.1"),
        attr.value(model.speed_input),
        attr.attribute("data-test-id", "speed-slider"),
        attr.attribute("aria-label", "Animation speed"),
        event.on_input(SetSpeed),
        event.on_change(SetSpeed),
      ]),
      html.span([attr.class("control-value")], [
        html.text(speed_readout(model)),
      ]),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Kaleido")]),
      html.select(
        [
          attr.class("drawing-select"),
          attr.attribute("data-test-id", "kaleidoscope-slider"),
          attr.attribute("aria-label", "Kaleidoscope sectors"),
          attr.value(int.to_string(model.kaleidoscope)),
          event.on_change(SetKaleidoscope),
        ],
        [
          html.option(
            [attr.value("1"), attr.selected(model.kaleidoscope == 1)],
            "Off",
          ),
          html.option(
            [attr.value("2"), attr.selected(model.kaleidoscope == 2)],
            "2",
          ),
          html.option(
            [attr.value("4"), attr.selected(model.kaleidoscope == 4)],
            "4",
          ),
          html.option(
            [attr.value("6"), attr.selected(model.kaleidoscope == 6)],
            "6",
          ),
          html.option(
            [attr.value("8"), attr.selected(model.kaleidoscope == 8)],
            "8",
          ),
        ],
      ),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Echoes")]),
      html.input([
        attr.type_("range"),
        attr.min("0"),
        attr.max("5"),
        attr.step("1"),
        attr.value(int.to_string(model.echoes)),
        attr.attribute("data-test-id", "echoes-slider"),
        attr.attribute("aria-label", "Echo delay count"),
        event.on_input(SetEchoes),
        event.on_change(SetEchoes),
      ]),
      html.span([attr.class("control-value")], [
        html.text(int.to_string(model.echoes)),
      ]),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("Warp")]),
      html.input([
        attr.type_("range"),
        attr.min("0"),
        attr.max("100"),
        attr.step("1"),
        attr.value(int.to_string(model.polar_warp)),
        attr.attribute("data-test-id", "polar-warp-slider"),
        attr.attribute("aria-label", "Polar warp strength"),
        event.on_input(SetPolarWarp),
        event.on_change(SetPolarWarp),
      ]),
      html.span([attr.class("control-value")], [
        html.text(int.to_string(model.polar_warp)),
      ]),
    ]),
    html.button(
      [
        attr.type_("button"),
        attr.class(case model.light_paint {
          True -> "icon-btn active-toggle"
          False -> "icon-btn"
        }),
        attr.attribute("data-test-id", "light-paint-toggle"),
        attr.attribute("title", "Light painting / long exposure"),
        event.on_click(ToggleLightPaint),
      ],
      [
        html.text(case model.light_paint {
          True -> "Paint On"
          False -> "Paint Off"
        }),
      ],
    ),
    view_playback(model),
  ])
}

fn drawing_options(
  drawings: List(#(String, String)),
  current: String,
) -> List(Element(Msg)) {
  list.append(
    list.map(drawings, fn(drawing) {
      let #(name, _) = drawing
      // `selected` is set on the option itself. Setting only the <select>'s
      // value can run before its options exist, so a restored drawing that
      // isn't first would look closed while its code is open.
      html.option(
        [
          attr.value("drawing:" <> name),
          attr.selected(name == current),
        ],
        name,
      )
    }),
    [html.option([attr.value(new_drawing)], "New drawing…")],
  )
}

fn speed_readout(model: Model) -> String {
  case model.paused {
    True -> model.speed_input <> "× paused"
    False -> model.speed_input <> "×"
  }
}

fn view_playback(model: Model) -> Element(Msg) {
  let #(label, title) = case model.paused {
    True -> #("Play", "Play")
    False -> #("Pause", "Pause")
  }
  html.div([attr.class("playback")], [
    html.button(
      [
        attr.type_("button"),
        attr.class("icon-btn"),
        attr.attribute("title", title),
        event.on_click(TogglePause),
      ],
      [html.text(label)],
    ),
    html.button(
      [
        attr.type_("button"),
        attr.class("icon-btn"),
        attr.attribute("title", "Restart animation"),
        event.on_click(ResetClock),
      ],
      [html.text("Reset")],
    ),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    view_error(model),
  ])
}

fn view_error(model: Model) -> Element(Msg) {
  case model.error_text {
    "" -> element.none()
    message ->
      html.div([attr.class("error-banner"), attr.attribute("role", "alert")], [
        html.div([attr.class("error-title")], [html.text("Draw error")]),
        html.pre([attr.class("error-message")], [html.text(message)]),
      ])
  }
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.type_("button"),
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
