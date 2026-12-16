# Street cutaway comparison

[Matched frames](compare.jpg). Rows are the supplied itsmarinasid street excerpt, first attempt, and revised render. Columns are 0.33, 1.65, 3.20 and 4.84 seconds. These observations apply to this example. Adapt the checks to each new film.

| Time | Source | First attempt | Revision and remaining checks |
|---|---|---|---|
| 0.33 | Taxi from the front quarter, perspective down a city street. | Rounded broadside car fills the width. Flat facades and clustered foliage. | Reoriented camera down the road. Sedan, lights, plates, brick, street furniture and cast shadows. Facades remain simpler. |
| 1.65 | A recognizable taxi recedes above a partial opening. | Vehicle almost gone. Full pipe already visible. | Continuous retreat, same taxi and crosswalk, cavity uncovers from the left. The reference exposes a smaller portion at this instant. |
| 3.20 | Solid housing, fittings and road still visible. | Whole body replaced with stripes. | Delayed section reveal. Shell, fixing rings and readable needle remain visible. Compare pipe width to the available margins. |
| 4.84 | Close view of flow with valve prominent and taxi barely visible. | Return to wide with a different vehicle. | Push toward the water and retain the taxi. The revision shows more of the gauge and less valve detail. Flow is shader-driven. |

## Repeatable failure checks

- Start at frame zero. During revision a second car occupied the camera even though the taxi projected in bounds. Test a near-camera blocker and inspect first-frame pixels after moving it.
- A malformed building shader logged an error without failing the process. Reject errors before any encoded file is accepted. Confirm the brick pattern actually appears.
- A clip can pass decode, loudness and timing checks while losing the reference composition. Save the comparison alongside those results. Check both movement and material detail.
- For this clip only, the first five seconds use traffic, impacts, mechanism ticks and water without speech. Do not transfer these audio cues to an unrelated film.
