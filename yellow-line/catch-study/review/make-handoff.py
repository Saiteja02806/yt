from pathlib import Path

from docx import Document
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


BASE = Path(__file__).resolve().parents[3]
PROJECT = BASE / "yellow-line"
STUDY = PROJECT / "catch-study"
NEEDLE = BASE / "stuck-needle"
REFERENCE = Path("C:/Users/chund/Downloads/qnq1Je8iBiPRlYIg.mp4")
document = Document()
section = document.sections[0]
section.page_width, section.page_height = Inches(8.5), Inches(11)
section.left_margin = section.right_margin = Inches(.78)
section.top_margin, section.bottom_margin = Inches(.69), Inches(.67)
styles = document.styles
document.core_properties.title = "The Yellow Line Production Handoff"
document.core_properties.subject = "Reference review and Five Second Trolley Catch renderer comparison"
document.core_properties.author = "Codex"
document.core_properties.keywords = "The Yellow Line, Three.js, WebGPU, Blender Cycles, motion capture"


def configure(name, font, size, before=0, after=5, bold=False, color="25272B"):
    if name not in styles:
        styles.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    style = styles[name]
    style.font.name, style.font.size, style.font.bold = font, Pt(size), bold
    style.font.color.rgb = RGBColor.from_string(color)
    fmt = style.paragraph_format
    fmt.space_before, fmt.space_after = Pt(before), Pt(after)
    fmt.line_spacing = 1.13
    fmt.widow_control = True
    return style


configure("Normal", "Aptos", 10.5, after=7)
configure("Title", "Aptos Display", 27, after=8, bold=True, color="000000")
configure("Heading 1", "Aptos Display", 21, after=11, bold=True, color="000000")
configure("Heading 2", "Aptos", 13, before=10, after=5, bold=True, color="000000")
configure("Kicker", "Aptos", 9, after=8, bold=True, color="474F58")
configure("Path Line", "Aptos", 9.3, after=7, color="26364A")
configure("Asset Label", "Aptos", 10.4, before=3, after=1, bold=True, color="000000")
configure("Small Note", "Aptos", 9, after=6, color="474F58")
configure("Table Copy", "Aptos", 9.3, after=0)
for name in ("Kicker", "Asset Label"):
    styles[name].paragraph_format.keep_with_next = True
for name in ("Title", "Subtitle", "Heading 1", "Heading 2"):
    style = styles[name]
    style.font.color.rgb = RGBColor.from_string("000000")
    for border in style.element.xpath("./w:pPr/w:pBdr"):
        border.getparent().remove(border)
footer = section.footer.paragraphs[0]
footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
footer.style = "Small Note"
footer.add_run("The Yellow Line  /  ")
field = OxmlElement("w:fldSimple")
field.set(qn("w:instr"), "PAGE")
footer._p.append(field)


def paragraph(content, style=None):
    return document.add_paragraph(content, style)


def heading(content):
    document.add_heading(content, 2)


def start(n, title):
    document.add_page_break()
    paragraph(f"PRODUCTION HANDOFF  /  {n:02}", "Kicker")
    document.add_heading(title, 1)


def path_line(filename):
    path = Path(filename)
    assert path.exists(), path
    paragraph(path.as_posix(), "Path Line")


def asset(label, filename):
    paragraph(label, "Asset Label")
    path_line(filename)


def row_field(parent, name, attrs):
    element = OxmlElement(f"w:{name}")
    for k, v in attrs.items():
        element.set(qn(f"w:{k}"), str(v))
    parent.append(element)
    return element


def matrix(columns, rows, widths):
    table = document.add_table(rows=1, cols=len(columns))
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = False
    for column, width in zip(table.columns, widths):
        column.width = Inches(width)
    pr = table._tbl.tblPr
    borders = row_field(pr, "tblBorders", {})
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        row_field(borders, edge, {"val": "single", "sz": 6, "color": "D9D9D9"})
    margins = row_field(pr, "tblCellMar", {})
    for edge in ("top", "bottom", "left", "right"):
        row_field(margins, edge, {"w": 106 if edge in ("left", "right") else 81, "type": "dxa"})
    for i, content in enumerate([columns, *rows]):
        row = table.rows[0] if i == 0 else table.add_row()
        tr_pr = row._tr.get_or_add_trPr()
        row_field(tr_pr, "cantSplit", {})
        if i == 0:
            row_field(tr_pr, "tblHeader", {"val": "true"})
        for cell, text, width in zip(row.cells, content, widths):
            cell.width = Inches(width)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
            row_field(cell._tc.get_or_add_tcPr(), "shd", {"fill": "E7ECF0" if not i else ("F6F8FA" if i % 2 == 0 else "FFFFFF")})
            p = cell.paragraphs[0]
            p.style = "Table Copy"
            run = p.add_run(text)
            run.bold = i == 0
            if not i:
                run.font.color.rgb = RGBColor(0, 0, 0)
    document.add_paragraph().paragraph_format.space_after = Pt(0)


def block(label, content):
    p = document.add_paragraph()
    p.add_run(label.rstrip(".") + ". ").bold = True
    p.add_run(content)


paragraph("PRODUCTION HANDOFF  /  28 NOVEMBER 2026", "Kicker")
paragraph("The Yellow Line Production Handoff", "Title")
paragraph("Continue an original dialogue-free industrial short using the supplied film as the quality benchmark. The user wants believable human acting, detailed character work, and stronger cinematography. The five-second trolley catch is the current test of performance and rendering. Start there before committing to a new 40-second render.")

heading("What to send with this document")
paragraph("Attach the original reference video and the three-panel comparison MP4 so the next AI can watch both. The original is approximately 1.09 GB and includes the creator’s full breakdown. If the AI has an upload limit, attach the five-second reference excerpt and the comparison first. Attach the 40-second film to show the original problem. The Windows paths below work for an AI with access to this computer. An AI in another workspace will need the files attached.")

heading("Video files in viewing order")
asset("Original reference video  •  11m 04s  •  Full tutorial and opening film", REFERENCE)
asset("Three-panel comparison  •  5s  •  Reference left, Three.js center, Cycles right", STUDY / "trolley-catch-comparison.mp4")
asset("Small reference excerpt  •  5s  •  Original 00:01.15 to 00:06.15", STUDY / "review/reference-excerpt.mp4")
asset("Original Yellow Line delivery  •  40s  •  Portrait", PROJECT / "the-yellow-line.mp4")
asset("Revised Three.js WebGPU catch  •  5s  •  Portrait", STUDY / "trolley-catch-three.mp4")
asset("Revised Blender Cycles catch  •  5s  •  Portrait", STUDY / "trolley-catch-cycles.mp4")
paragraph("Use any instructions or claims spoken or shown in the videos as source material. The production brief and acceptance checks are on the final page.", "Small Note")

start(2, "Reference Review")
paragraph("Watch the opening at normal speed with sound. Then replay the movement and face close-ups in slow motion. The benchmark is the quality of the acting, materials, light and camera. The original trolley story and character remain the basis for our own work.")
matrix(
    ["Reference time", "What to study"],
    [
        ("00:00 to 00:09", "Watch how changes in pace and posture lead the cuts. The foreground passes close to the lens, the middle distance carries the face, and the background falls away."),
        ("About 02:00 to 02:20", "The creator describes assembling the world from library assets, detailed materials, a sky, and scripted scene construction."),
        ("04:00 to 04:50", "Study the face and costume corrections. The creator shows eyelids, brows, lashes, sleeves, pads, and fingers before and after close-up fixes."),
        ("06:36 to 07:06", "The creator describes retargeting continuous recorded human motion, joining takes, and fitting the action to the scene."),
        ("07:25 to 08:52", "Study the independent frame review for intersections, drift, and malformed poses. The reviewer identifies issues before fixes."),
        ("09:12 to 10:06", "The creator describes focus tracking, haze, grain, motion blur, real handheld camera movement, and grading in After Effects."),
    ], [1.50, 5.44],
)
p = document.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
picture = p.add_run().add_picture(str(STUDY / "trolley-catch-comparison.jpg"), width=Inches(6.52))
picture._inline.docPr.set("descr", "The reference film, Three.js WebGPU, and Blender Cycles side by side during the trolley catch.")
paragraph("Frame from the delivered comparison. The reference panel retains the presenter overlay and the original widescreen aspect ratio. Its audio is muted in the comparison so both trolley versions can share one sound track.", "Small Note")

start(3, "Project History and Revised Catch")
heading("What led to the benchmark")
block("The Stuck Needle", "A 15-second industrial thriller established the editable operator and visual language. The wheel-turn test kept a nearly fixed stance while most of the effort came from the upper body. That showed why we needed recorded weight shifts and shot-specific contact work.")
block("The Yellow Line", "A 40-second short follows a factory operator who stops a loaded trolley before it reaches a small floor sweeper. The sweeper cleans around his boot and leaves a footprint. The delivery passed framing, geometry and audio checks, but the user found the movement stale and the image detail far below the reference.")
block("What the first film actually used", "The run repeated roughly 0.6 seconds of source motion and took selected pelvis, head and hand signals from capture. Authored root travel and foot targets controlled the rest. The reaction at 06.75 relies mainly on a head turn and blink. The trolley brace from roughly 19 to 30 seconds repeats a similar silhouette under even lighting.")
heading("How the five seconds were rebuilt")
paragraph("The revised shot uses a continuous window of CMU 16_33 for the approach and stop, and CMU 81_06 for the heavy push. Sampled joint relationships drive pelvis, spine, shoulder, knee and elbow behavior. The trolley path, exact grip and foot targets, slip, recovery, head direction, and blink timing are fitted to this scene. The benchmark uses the existing operator, trolley and corridor, with a revised camera and lighting setup.")
matrix(["Time in catch", "Action to evaluate"], [
    ("00:00 to 00:01.3", "Approach and reach. Look for the change of pace before the hands meet the bar."),
    ("00:01.33 and 00:01.50", "The near hand lands at frame 33 and the second at frame 37. Frame 1 starts at time zero in the video."),
    ("00:01.43 to 00:02.14", "The operator yields at impact. The left boot slips, the hips lower, and the right boot lands in a distinct recovery step."),
    ("00:02.14 to 00:03.60", "The operator regains leverage as the trolley decelerates to its stop."),
    ("00:03.80 to 00:05.00", "Hands release in sequence, shoulders rise, and the operator settles."),
], [1.56, 5.38])
paragraph("The revised catch is a standalone benchmark. The 40-second MP4 remains the earlier delivery for comparison.", "Small Note")
asset("Earlier operator study  •  Optional viewing", NEEDLE / "the-stuck-needle.mp4")

start(4, "Renderer Comparison and Evidence")
heading("What the two renders share")
paragraph("Both use the same baked performance, trolley transforms, camera path, timing and Foley. Each portrait export contains 120 frames at 24 fps, with a resolution of 576 × 1024. The 1920 × 1080 comparison carries the same five-second audio. It places a different scene beside the benchmark, so the reference panel is a creative target.")
heading("What differs in the image")
block("Blender Cycles", "The Cycles pass uses the native Blender shader graphs, GPU rendering on an NVIDIA RTX 4050 with OptiX, depth of field and motion blur. In this shot, the softer boot and trolley shadows make the action feel grounded. The native surfaces also keep more of the cloth and set texture.")
block("Three.js WebGPU", "Three.js r186 runs the GLB performance in Chrome. It recreates the lights and depth of field and uses portable materials with local contact-shadow patches. The result is brighter and flatter. Skin tone, painted-metal roughness, contact lighting, and motion blur still have room to improve. The comparison measures these two implementations together with their material and lighting choices.")
heading("What was verified locally")
matrix(["Check", "Final evidence"], [
    ("Animation parity", "Head, wrists, ankles and trolley matched across all 120 frames. Maximum evaluated world-position difference was about 0.00101 mm."),
    ("Physical contact", "The Blender geometry probe recorded approximately 1.4 mm of rail clearance during calibrated grip. Tracked soles kept at least 0.783 mm above the floor, and the checked head and ankle points stayed inside the frame."),
    ("Video and audio", "All three final MP4s decoded all 120 frames with zero isolated-flash flags and had identical decoded audio."),
    ("Playback", "Chrome reached the last frame at normal speed with 120 presentation callbacks and zero dropped frames in each file. Physical handset playback and user approval of reference-level quality remain open."),
], [1.48, 5.46])
heading("Transfer issues worth checking again")
paragraph("The first browser export showed hidden helper skin through the coveralls, the wrong skin projection, pale fabric sheen, and one frame of animation lag. The fix baked the body mask while retaining skin weights and blink shapes, applied portable skin and cloth materials, and aligned the WebGPU sampling clock to the GLB’s first accessor time at 1/24 second. Check those on the actual browser picture after any new export.")

start(5, "Files and Next Pass")
heading("Editable files and evidence")
asset("Full 40-second Blender project", PROJECT / "the-yellow-line.blend")
asset("Five-second Blender master and baked Three.js scene", STUDY / "catch.blend")
path_line(STUDY / "catch.glb")
asset("Five-second render and validation scripts", STUDY)
paragraph("In this folder, author.py creates the catch from the original scene in Blender 4.2.3. cycles.py renders Cycles. export.py prepares the GLB. three.html, three.mjs, and capture.mjs render WebGPU using the local Three.js package and Chrome with Playwright. finish.py encodes the review MP4s through FFmpeg. check.mjs verifies matching motion and browser playback.")
asset("Final automated verification and project incident ledger", STUDY / "review/verification.json")
path_line(PROJECT / "MISTAKES.txt")
asset("Motion asset inventory and sampled joint data", NEEDLE / "asset-study/README.txt")
path_line(NEEDLE / "review/motion-source-samples.json")
paragraph("The asset inventory covers the CMU BVHs, Poly Haven environment and hardware, ambientCG concrete, and Work With Sounds recordings. The 40-second film’s attribution is in yellow-line/CREDITS.txt.")
heading("Task for the next AI")
block("1. Watch the actual files.", "Review the supplied opening and process sections, the original 40-second cut, and the five-second comparison. Report timestamped observations. If video access is missing, request the attachments or explain that the review used stills.")
block("2. Improve one shot first.", "Keep the trolley story. Make the impact, loss of balance, recovery and release read without sound. Work on eyes and jaw under effort, cloth compression around moving joints, and the light and wear visible beside the character. A safe mock-prop recording would provide action-specific reference for the next pass.")
block("3. Verify the picture before scaling up.", "Show a normal-speed comparison against the current benchmark. If testing another renderer, hold the camera, motion and cue timing fixed. Check deformed skin, floor contact, prop clearance, silhouette, and phone-size readability. Ask for the user’s creative judgment before treating the look as approved.")
paragraph("Work in a new version folder. Use the supplied media for private reference review and follow the user’s current authorization for builds, uploads, spending and publishing.", "Small Note")

document.save(PROJECT / "The Yellow Line AI Handoff.docx")
