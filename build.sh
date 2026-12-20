#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
r="${RATTLE_HOME:-$PWD/../rattle/rattle}"
if [[ ! -x "$r/build/rattle" ]]; then echo "Set RATTLE_HOME to the Rattle directory containing build/rattle and library/." >&2; exit 1;fi
lib="$r/library"
mkdir -p bin
opt=()
if [[ ${1:-} == release ]]; then opt=(-O3 --whole-program);fi
"$r/build/rattle" build --unproved --threads 4 "${opt[@]}" --crate-name aino --output bin/aino \
 --library-crates core,os,access,heap,global,alloc,std \
 "core=$lib/core/src/lib.rt" "os=$lib/os/src/lib.rt,core" \
 "access=$lib/access/src/lib.rt,core,os" "heap=$lib/heap/src/lib.rt,core,access,os" \
 "global=$lib/global/src/lib.rt,core" "alloc=$lib/alloc/src/lib.rt,core,global" \
 "std=$lib/std/src/lib.rt,core,access,alloc,global,heap,os" "aino=src/main.rt,core,std"
chmod +x bin/aino
if [[ ${1:-} == release ]] && command -v strip >/dev/null; then strip -s bin/aino; fi
wc -c bin/aino
