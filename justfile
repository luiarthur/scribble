port := if arch() == 'aarch64' { '8300' } else { '8200' }

@help:
    just -l -u -f {{ source_file() }}

serve port=port:
    uv run -m http.server {{ port }} -d .
