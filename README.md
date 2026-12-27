# Mend

A simulated town of sixteen people and a goat. Each has a trade, a secret and no memory of yesterday.

- Watch day one: https://sergi0garcia.github.io/mend/
- Read the newspaper: https://sergi0garcia.github.io/mend/day-1.html
- Raw log: [sim/day-1.log](sim/day-1.log)

## Run it

Needs Node 18 or later, with nothing to install.

    node sim/run.js 1     # the published day
    node sim/run.js 2     # a different one
    node sim/stats.js     # who leaked, who argued, who knows what

A run overwrites `docs/day-1.json` and `sim/day-1.log`.

## How it works

Every five simulated minutes, residents choose where to go by weighing hunger, thirst, tiredness, loneliness, work and curiosity. When two meet, traits and history decide whether they chat, trade, gossip or fall out. Rumours can get worse with each telling.

No language model runs in the loop. Claude, an AI model, invented the residents, wrote the code and the lines it can use, and wrote the newspaper from the finished log.

## Pictures

The island is a 3D render made in Blender (`art/island.py`). The portraits are AI-generated with Z-Image Turbo (`art/portraits.py`). Nobody in them is a real person.

## Get new issues

Press Watch, then Custom, then Releases. Or use the [RSS feed](https://sergi0garcia.github.io/mend/feed.xml).
