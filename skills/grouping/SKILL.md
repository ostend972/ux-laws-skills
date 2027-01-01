---
name: grouping
description: "Gestalt grouping: show what belongs together. Use when laying out a screen, or when users link a label, button or value to the wrong thing."
---

# Grouping

The eye groups before the user reads. Make the visual **groups** match the real ones.

1. List the real groups: label and field, heading and text, object and its actions.
2. Build each with the lightest cue that works, in this order:
   1. **Proximity**: the gap inside a group is visibly smaller than the gap around it.
   2. **Similarity**: same role, same look, including across distance. Clearly different colours usually group better than different shapes.
   3. **Common region**: a border or background, when content is mixed or spacing cannot do it.
   4. **Connectedness**: a line or arrow, for a relation or a sequence.
3. Reserve the interactive colour for interactive things, icons included. Give look-alike badges with different meanings a second difference.
4. Say the same groups in code: headings, lists, `fieldset` and `legend`, a `label` tied to its field.

**Test**, done when it passes on every screen of the flow: at each breakpoint, with the longest and the shortest content, every label, heading and action sits closer to its own item than to any other. Remove a border: if the groups still read, leave it out.

**Traps**

- The cues can fight, and the heavier one usually wins: connection and region over proximity, proximity over similarity. A box around the wrong items beats correct spacing.
- A full-screen hero, a full-width line or band, or a large gap can look like the end of the page. Let the next content show at the cut.

**Collision** with contrast (`von-restorff`): the emphasised item stays recognisable as a member of its group.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
