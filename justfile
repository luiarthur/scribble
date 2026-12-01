@help:
    just -l -u -f {{ source_file() }}

serve port:
    uv run -m http.server {{ port }} -d .
