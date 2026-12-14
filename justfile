alias m := mp3

@help:
    just -l -u -f {{ source_file() }}

serve port:
    uv run -m http.server {{ port }} -d .

# Get mp3 from youtube url
mp3 url:
    uvx yt-dlp -x --audio-format mp3 -P mp3 '{{ url }}'
