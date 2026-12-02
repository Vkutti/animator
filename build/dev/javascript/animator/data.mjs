//# sourceMappingURL=data.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import {
  storageGet as storage_get,
  storageSet as storage_set,
  promptDrawingName as prompt_drawing_name,
} from "./data_ffi.mjs";
import * as $demos from "./demos.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export { prompt_drawing_name, storage_get, storage_set };

export class Library extends $CustomType {
  constructor(current, drawings) {
    super();
    this.current = current;
    this.drawings = drawings;
  }
}
export const Library$Library = (current, drawings) =>
  new Library(current, drawings);
export const Library$isLibrary = (value) => value instanceof Library;
export const Library$Library$current = (value) => value.current;
export const Library$Library$0 = (value) => value.current;
export const Library$Library$drawings = (value) => value.drawings;
export const Library$Library$1 = (value) => value.drawings;

const format_version = "animator-library-v1";

const storage_key = "animator-library";

function starter_library() {
  let drawings = $list.append($examples.all, $demos.all);
  if (drawings instanceof $Empty) {
    return new Library("", $List$Empty$const);
  } else {
    let name = drawings.head[0];
    return new Library(name, drawings);
  }
}

function ensure_demos(library) {
  let drawings = $list.fold(
    $demos.all,
    library.drawings,
    (acc, demo) => {
      let name = demo[0];
      let source = demo[1];
      let $ = $list.key_find(acc, name);
      if ($ instanceof Ok) {
        return acc;
      } else {
        return $list.append(acc, listPrepend([name, source], $List$Empty$const));
      }
    },
  );
  return new Library(library.current, drawings);
}

function read_line(raw) {
  return $string.split_once(raw, "\n");
}

function read_drawings(raw, acc) {
  if (raw === "") {
    return new Ok($list.reverse(acc));
  } else {
    return $result.try$(
      read_line(raw),
      (_use0) => {
        let name = _use0[0];
        let rest = _use0[1];
        return $result.try$(
          read_line(rest),
          (_use0) => {
            let len_text = _use0[0];
            let rest$1 = _use0[1];
            return $result.try$(
              $int.parse(len_text),
              (len) => {
                let $ = len < 0;
                if ($) {
                  return new Error(undefined);
                } else {
                  let source = $string.slice(rest$1, 0, len);
                  let $1 = $string.length(source) === len;
                  if ($1) {
                    let rest$2 = $string.slice(
                      rest$1,
                      len,
                      $string.length(rest$1) - len,
                    );
                    let $2 = $string.starts_with(rest$2, "\n");
                    if ($2) {
                      return read_drawings(
                        $string.slice(rest$2, 1, $string.length(rest$2) - 1),
                        listPrepend([name, source], acc),
                      );
                    } else {
                      return new Error(undefined);
                    }
                  } else {
                    return new Error(undefined);
                  }
                }
              },
            );
          },
        );
      },
    );
  }
}

function decode_library(raw) {
  return $result.try$(
    read_line(raw),
    (_use0) => {
      let version = _use0[0];
      let rest = _use0[1];
      let $ = version === format_version;
      if ($) {
        return $result.try$(
          read_line(rest),
          (_use0) => {
            let current = _use0[0];
            let rest$1 = _use0[1];
            return $result.try$(
              read_drawings(rest$1, $List$Empty$const),
              (drawings) => {
                if (drawings instanceof $Empty) {
                  return new Error(undefined);
                } else {
                  let first = drawings.head[0];
                  let _block;
                  let $1 = $list.key_find(drawings, current);
                  if ($1 instanceof Ok) {
                    _block = current;
                  } else {
                    _block = first;
                  }
                  let current$1 = _block;
                  return new Ok(new Library(current$1, drawings));
                }
              },
            );
          },
        );
      } else {
        return new Error(undefined);
      }
    },
  );
}

/**
 * The library last saved in this browser, or the built-in examples when nothing
 * usable is stored. `current` is always the name of one of `drawings`.
 * Demo drawings from demos.gleam are merged in when missing, so the video
 * showcase stays available even after an older library was saved.
 */
export function load_library() {
  let $ = storage_get(storage_key);
  if ($ instanceof Ok) {
    let raw = $[0];
    let $1 = decode_library(raw);
    if ($1 instanceof Ok) {
      let library = $1[0];
      return ensure_demos(library);
    } else {
      return starter_library();
    }
  } else {
    return starter_library();
  }
}

function encode_library(library) {
  return $list.fold(
    library.drawings,
    ((format_version + "\n") + library.current) + "\n",
    (acc, drawing) => {
      let name = drawing[0];
      let source = drawing[1];
      return (((((acc + name) + "\n") + $int.to_string($string.length(source))) + "\n") + source) + "\n";
    },
  );
}

/**
 * Replace the saved library. The source of each drawing is written unchanged.
 */
export function save_library(library) {
  return storage_set(storage_key, encode_library(library));
}

/**
 * The source saved for `name`, if the library has a drawing by that name.
 */
export function drawing_source(library, name) {
  return $list.key_find(library.drawings, name);
}
