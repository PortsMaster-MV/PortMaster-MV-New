# Sourced by the PortMaster launcher before the game can create its own saves.
migrate_sanctuary_saves() (
    local target="$D2_SAVE_DIR" old tmp
    shopt -s nullglob dotglob
    local files=("$target"/*)
    if (( ${#files[@]} )); then
        return 0
    fi
    [ ! -e "$GAMEDIR/.saves-imported" ] || return 0
    for old in "$GAMEDIR/../sanctuary_unbound/save" "$GAMEDIR/../diablo-ii/save"; do
        [ -d "$old" ] || continue
        [ -r "$old" ] && [ -x "$old" ] || return 1
        files=("$old"/*)
        (( ${#files[@]} )) || continue
        echo "Importing saves from $old"
        tmp=$(mktemp -d "$GAMEDIR/.save-import.XXXXXX") || return 1
        # Stage a complete copy on the same filesystem. Never merge slot files.
        cp -R "$old/." "$tmp/" || return 1
        if [ -d "$target" ]; then
            rmdir "$target" || return 1
        fi
        mv -T "$tmp" "$target" || return 1
        printf '%s\n' "$old" > "$GAMEDIR/.saves-imported" || return 1
        echo "Save import complete"
        return 0
    done
    return 0
)
if ! migrate_sanctuary_saves; then
    pm_message "Save import failed. Keep the old folder. Check free space and log.txt."
    pm_finish
    exit 1
fi
