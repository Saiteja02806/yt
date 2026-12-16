# Native frame archive

Every decoded source frame appears in a labelled JPEG contact-sheet cell with a matching CSV record. The contact sheets use 90 × 160 thumbnails and preserve source frame order. The overview sheets sample at approximately two frames per second across each complete clip and include the last encoded image. Source MP4 paths and SHA-256 hashes are in the per-clip manifests.

| Reference ID | Local source name | Time | Native rate | Frames | Navigate |
| --- | --- | ---: | ---: | ---: | --- |
| `arena` | He Broke Out To Fight Lions | 114.948 s | 24000/1001 | 2,756 | [Frames](arena/frames.csv) · [Overview start](arena/overview/overview-01.jpg) · [Source](arena/source.json) |
| `spy` | How a Chinese Spy Destroyed An Empire | 104.771 s | 24000/1001 | 2,512 | [Frames](spy/frames.csv) · [Overview start](spy/overview/overview-01.jpg) · [Source](spy/source.json) |
| `gold` | How He Became California’s First Millionaire | 100.167 s | 24 | 2,404 | [Frames](gold/frames.csv) · [Overview start](gold/overview/overview-01.jpg) · [Source](gold/source.json) |
| `garage` | How He Escaped The Real-Life Dexter Killer | 107.149 s | 24000/1001 | 2,569 | [Frames](garage/frames.csv) · [Overview start](garage/overview/overview-01.jpg) · [Source](garage/source.json) |
| `western` | Why Millions Cheer A Real Killer | 105.542 s | 24 | 2,533 | [Frames](western/frames.csv) · [Overview start](western/overview/overview-01.jpg) · [Source](western/source.json) |
| `palace` | notmad42-2131024150592729533-01 | 10.042 s | 24 | 241 | [Frames](palace/frames.csv) · [Overview](palace/overview/overview-01.jpg) · [Source](palace/source.json) |
| **Total** | **Six video files** | **532.618 s** | | **13,015** | [Visual observations](../observations.md) · [Curated frame bookmarks](../bookmarks.csv) |

## Look up a frame

1. Open the clip's `frames.csv` and find the desired `pts_seconds` or zero-based `frame`.
2. Open the listed `native/frames-###.jpg`. Use its one-based `row` and `column`. The label above the thumbnail lists frame index and a rounded time. Use the CSV PTS for exact edit decisions.
3. For full resolution, use the original source path from `source.json` and substitute the frame index in this command. This decodes the source as supplied.

```powershell
ffmpeg -i 'C:/path/to/source.mp4' -vf 'select=eq(n\,75)' -frames:v 1 'frame-00075.png'
```

`rgb_delta` and `hist_distance` compare the current and previous thumbnails. Direction and magnitude are optical flow in analysis-resolution pixels. They can include actor motion, effects, title or caption changes, and cuts. They do not establish camera movement, and `transition-candidates.csv` is a triage list. `picture_type` is an encoder frame type. Keep these machine fields separate from visual notes and provider provenance.

Regenerate an archive with `python scripts/index_reference.py <local-source-file> <new-archive-directory>` from the system folder. It uses FFmpeg/ffprobe, Python, OpenCV, NumPy, and Pillow. It writes thumbnails and metadata locally. For portability, move the source files separately and update their path mapping while preserving source hashes.
