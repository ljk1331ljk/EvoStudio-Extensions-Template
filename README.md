# My EvoIDE extensions

Extensions add your own blocks, and the Python they write, to the Pybricks block palettes in
[EvoIDE](https://evo-studio-browser-ide.replit.app/). Anyone can add this repo from the **🧩 Extensions** button above
the blocks by typing its name (`owner/repo`) or pasting its link.

An extension is a data file, not a program: EvoIDE never runs anything from this repo. It reads each block's words
and Python template and fills the template in. [FORMAT.md](FORMAT.md) describes the file in full.

## Make your own

1. On GitHub, press **Use this template › Create a new repository**. Keep it **public**: EvoIDE reads it without
   signing in.
2. Change `name`, `about` and `author` at the top of `evostudio.json`.
3. Edit `extensions/example.extension.json` (a gripper kit), or add your own `something.extension.json` anywhere in the
   repo. Try a file before you upload it: in EvoIDE, **Extensions › Add from a file…**, then build a program and look
   at **View generated code**.
4. Under **Settings › Actions › General › Workflow permissions**, choose **Read and write permissions**, so the
   workflow can keep `evostudio.json` up to date after each upload.

Changes reach everyone who added the repo within about 5 minutes, when they press **Update** in Extensions.

## Rules the file must follow

`evostudioExtension` is `1`; `id` is lower-case letters, digits and `-`; every block has an `id`, a `shape`, a
`message`, its `args` and a `python` template. EvoIDE checks the file when someone adds it and names the block and the
field that is wrong. Keep an extension's `id` the same in every version, and raise `info.version` when you change it.
