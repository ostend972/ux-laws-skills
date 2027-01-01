# Squint and notan views

Two filtered copies of a screenshot that show its visual weight. **Squint** blurs it: what stands out first. **Notan** reduces it to black, grey and white: what rests on light and dark, and what rests on hue alone.

They are instruments, with no verdict of their own. What you see in them is a **sign**: it becomes a failure once a law's test fails on it or a measurement confirms it.

The measuring script makes them: each `<step>-<width>-views-<n>.png` in `evidence/` shows one stretch of the page three times, real, squint and notan from left to right. Purple bands separate them.

## Read them

Open every sheet at phone width, and the desktop sheets where the layout differs. Answer, per screen:

1. **Squint**: which element stands out first? Compare it with the one `von-restorff` says to choose.
2. **Notan, weight**: is that element still a strong mass, or did only its hue carry it?
3. **Notan, losses**: which text, control or border disappeared? Measure its contrast on the real page: the filter drops pale decoration too, and on a dark theme it can drop text that passes.
4. **Notan, twins**: which two things that differ on the real screen became the same (error and normal, selected and not, two chart series)? Their difference is hue alone, unless a word, icon or shape also carries it.
5. **Notan, groups**: do the blocks still separate as `grouping` wants?

Write a **Views** section in `layout.md`: per screen, one sentence on what the views show, and the failures it led to. A screen with no sign gets its sentence too.

Done when every screen has its sentence, and every sign is confirmed as a failure or set aside with its measurement.

## Source

Maureen Stone, [Choosing Colors for Data Visualization](https://www.perceptualedge.com/articles/b-eye/choosing_colors.pdf) (2006): legibility comes from the difference in lightness, and hue adds none, so a design should work in greys first. This is expert guidance, written for charts. The cut points of the notan filter are a convention, and no study sets a pass mark.
