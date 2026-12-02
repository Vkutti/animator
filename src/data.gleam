//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.
////
//// The whole library lives under one localStorage key. Each drawing's source is
//// stored unchanged — including newlines — so the text the user typed can be
//// found in localStorage. A length prefix keeps one drawing's source from being
//// read as the next drawing's name.

import demos
import examples
import gleam/int
import gleam/list
import gleam/result
import gleam/string

const storage_key = "animator-library"

const format_version = "animator-library-v1"

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── The library ───────────────────────────────────────────────────────────────

/// The saved drawings, and the name of the one that should be open.
pub type Library {
  Library(current: String, drawings: List(#(String, String)))
}

/// The library last saved in this browser, or the built-in examples when nothing
/// usable is stored. `current` is always the name of one of `drawings`.
/// Built-in examples and demo drawings are merged in when missing, then written
/// back to localStorage so an older saved library still shows the showcase.
pub fn load_library() -> Library {
  case storage_get(storage_key) {
    Error(_) -> starter_library()
    Ok(raw) ->
      case decode_library(raw) {
        Ok(library) -> persist_if_grown(library, ensure_builtins(library))
        Error(_) -> starter_library()
      }
  }
}

/// Replace the saved library. The source of each drawing is written unchanged.
pub fn save_library(library: Library) -> Nil {
  storage_set(storage_key, encode_library(library))
}

/// The source saved for `name`, if the library has a drawing by that name.
pub fn drawing_source(library: Library, name: String) -> Result(String, Nil) {
  list.key_find(library.drawings, name)
}

fn starter_library() -> Library {
  let drawings = list.append(examples.all, demos.all)
  case drawings {
    [#(name, _), ..] -> Library(current: name, drawings: drawings)
    [] -> Library(current: "", drawings: [])
  }
}

fn ensure_builtins(library: Library) -> Library {
  let builtins = list.append(examples.all, demos.all)
  let drawings =
    list.fold(builtins, library.drawings, fn(acc, drawing) {
      let #(name, source) = drawing
      case list.key_find(acc, name) {
        Ok(_) -> acc
        Error(_) -> list.append(acc, [#(name, source)])
      }
    })
  Library(..library, drawings: drawings)
}

fn persist_if_grown(before: Library, after: Library) -> Library {
  case list.length(after.drawings) > list.length(before.drawings) {
    True -> {
      save_library(after)
      after
    }
    False -> after
  }
}

fn encode_library(library: Library) -> String {
  list.fold(
    library.drawings,
    format_version <> "\n" <> library.current <> "\n",
    fn(acc, drawing) {
      let #(name, source) = drawing
      acc
      <> name
      <> "\n"
      <> int.to_string(string.length(source))
      <> "\n"
      <> source
      <> "\n"
    },
  )
}

fn decode_library(raw: String) -> Result(Library, Nil) {
  use #(version, rest) <- result.try(read_line(raw))
  case version == format_version {
    False -> Error(Nil)
    True -> {
      use #(current, rest) <- result.try(read_line(rest))
      use drawings <- result.try(read_drawings(rest, []))
      case drawings {
        [] -> Error(Nil)
        [#(first, _), ..] -> {
          let current = case list.key_find(drawings, current) {
            Ok(_) -> current
            Error(_) -> first
          }
          Ok(Library(current: current, drawings: drawings))
        }
      }
    }
  }
}

fn read_line(raw: String) -> Result(#(String, String), Nil) {
  string.split_once(raw, "\n")
}

fn read_drawings(
  raw: String,
  acc: List(#(String, String)),
) -> Result(List(#(String, String)), Nil) {
  case raw {
    "" -> Ok(list.reverse(acc))
    _ -> {
      use #(name, rest) <- result.try(read_line(raw))
      use #(len_text, rest) <- result.try(read_line(rest))
      use len <- result.try(int.parse(len_text))
      case len < 0 {
        True -> Error(Nil)
        False -> {
          let source = string.slice(rest, 0, len)
          case string.length(source) == len {
            False -> Error(Nil)
            True -> {
              // slice, not drop_start: on JavaScript drop_start counts UTF-8
              // bytes, so a non-ASCII source would swallow the separator.
              let rest = string.slice(rest, len, string.length(rest) - len)
              case string.starts_with(rest, "\n") {
                False -> Error(Nil)
                True ->
                  read_drawings(string.slice(rest, 1, string.length(rest) - 1), [
                    #(name, source),
                    ..acc
                  ])
              }
            }
          }
        }
      }
    }
  }
}
