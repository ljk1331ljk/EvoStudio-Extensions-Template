# Extensions: your own blocks for Pybricks

An extension adds blocks to the Pybricks block palette (SPIKE Prime and EV3 with Pybricks). Each block says how it
looks and which Python it writes. Extensions are hosted in a GitHub repo, the same way robots and playfields are, and
added from the **🧩 Extensions** button above the blocks.

An extension is **data, not a program**. The app never runs the file as JavaScript. It checks the file, draws the
blocks, and fills the Python templates with what the user typed into the block. What the blocks write is plain Python
in the user's program, which they can read with *View generated code*.

## Hosting one

1. Put a file named `something.extension.json` anywhere in a public GitHub repo. This template works, and so does any other public repo.
2. Optionally list it in the repo's `evostudio.json` (`{ "path": "arm/gripper-kit.extension.json" }`);
   without it, the app finds the file from the repo's file list.
3. A user opens **Extensions**, types `owner/repo` (or pastes the github.com link) and presses **Add**. The
   extension's file is kept in their browser. **Update** fetches the newest version. Files can also be added straight
   from a computer with *Add from a file…*, which is the quickest way to try one while writing it.

A program that uses an extension carries a copy of it, so the program opens on any computer, even where the
extension was never added.

## The file

```json
{
  "evostudioExtension": 1,
  "id": "gripper-kit",
  "info": { "name": "Gripper kit", "about": "…", "author": "…", "version": "1.0.0", "colour": "#C2185B" },
  "targets": ["spike-pb", "ev3-pb"],
  "imports": ["from pybricks.iodevices import PUPDevice"],
  "setup": "def clamp(value, low, high):\n    return max(low, min(high, value))\n",
  "blocks": [
    {
      "id": "close_gripper",
      "shape": "stack",
      "message": "%MOTOR close gripper at %SPEED deg/s, push at most %POWER %",
      "args": {
        "MOTOR": { "type": "object", "class": "Motor" },
        "SPEED": { "type": "number", "default": 200 },
        "POWER": { "type": "number", "default": 40 }
      },
      "python": "{await}{MOTOR}.run_until_stalled(-{SPEED}, then=Stop.HOLD, duty_limit={POWER})\n"
    }
  ]
}
```

A complete example is in [`extensions/example.extension.json`](extensions/example.extension.json).

| Field | Meaning |
| --- | --- |
| `id` | Lower-case letters, digits and `-`. Names the extension; keep it the same in every version. |
| `info` | `name` (the toolbox category), `about`, `author`, `version`, `colour` (`#RRGGBB`, the blocks' colour). |
| `targets` | `spike-pb`, `ev3-pb`. Default: both. A block can narrow it with its own `only`. |
| `imports` | Plain `import x` / `from x import y` lines put at the top of any program that uses the extension. `Port`, `Stop`, `Color` and the other `pybricks.parameters` names are imported automatically when the code uses them. |
| `setup` | Python placed once before the program (helper functions, constants), only when a block of the extension is used. |
| `blocks` | Up to 60. |

### Blocks

`id` (lower-case letters, digits and `_`), `shape`, `message`, `args`, `python`, optional `tooltip`.

**shape** is `stack` (a step), `reporter` (a value), `boolean` (true or false), `c` (a step with blocks inside; it needs
one `statement` argument) or `cap` (a last step).

**message** is the words on the block. `%NAME` puts the argument `NAME` there. Every argument except a `statement`
must be in the message, and every `%NAME` must be an argument.

**python** is the template. `{NAME}` is the code of the argument. `{await}` becomes `await ` when the program runs
several tasks at once (`multitask` or more than one "when program starts" stack) and nothing otherwise; put it before
`wait(...)` and motor calls that can wait. `{{` and `}}` write a plain `{` and `}`. A step's Python is lines ending
with a newline; a reporter's is one expression. For a `c` block, put `{DO}` where the blocks inside go; they arrive
already indented one level, so the lines of the loop body that you add yourself start with four spaces:

```
for _ in range({TIMES}):
{DO}    {await}wait({PAUSE})
```

### Arguments

| `type` | On the block | `{NAME}` is |
| --- | --- | --- |
| `number` (`default`) | a number oval | the number or the block in it |
| `text` (`default`) | a text oval | the text, quoted |
| `value` (`default`) | an oval for a number or text | the value |
| `boolean` | a true/false slot | the condition |
| `checkbox` (`default`) | a tick box | `True` or `False` |
| `dropdown` (`options`) | a menu; options are `"value"` or `["label", "value"]` | the chosen value, as written |
| `port` (`kind`: `motor`, `sensor`, `any`) | a port menu | `Port.A` … |
| `color` (`default`, like `"RED"`) | a colour picker | `Color.RED` … |
| `object` (`class`) | the objects of a Pybricks class the program made (`Motor`, `ColorSensor`, `DriveBase` …) | the object's name |
| `statement` | the opening of a `c` block | the blocks inside |

## Trying it

In EvoIDE, open **Extensions › Add from a file…**, build a program with the blocks and look at *View generated code*.
The checker names the block and the field that is wrong ("block 2 "open": the argument SPEED is never used in "python"").

## Controller (needs an EvoIDE version that has the Controller window)

`"controller": true` at the top of the file adds a 🎮 Controller button where students build a controller (buttons,
joysticks, sliders, displays). An argument `{ "type": "control", "kind": "button" }` (kind: `button`, `stick`,
`slider`, `display` or `any`) is a menu of the controls they built; `{NAME}` is the control's name as a Python text.
The app sends `name=value` lines to the running program's input (`stdin`); see `extensions/controller.extension.json`
for the Python that reads them. Not tested on a real hub yet.

## Camera (needs an EvoIDE version that has the Camera window)

`"camera": true` at the top of the file adds a 📷 Camera button where students pick what the device's camera looks for
(colours, a body, an object). An argument `{ "type": "camera", "kind": "colour" }` (kind: `colour`, `person`, `object` or
`any`) is a menu of the trackers they made; `{NAME}` is the tracker's name as a Python text. The app sends
`name=found,x,y,width[,left hand,right hand]` lines to the running program's input (`stdin`); see
`extensions/camera.extension.json` for the Python that reads them. The pictures stay on the device. Not tested on a real hub yet.
