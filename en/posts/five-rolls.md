---
layout: post
lang: en
english_post: true
slug: five-rolls
permalink: /en/posts/five-rolls/
date: 2026-12-14 16:13:32 +0800
field_notes: true
title: "Five Rolls of Pale Blue Cotton"
description: "If two matches are possible, do we need to identify every row to know the weight?"
---

Swap two rows on a packing list and five rolls of pale blue cotton gain four kilograms.

That’s a puzzle I like to give Customs Coach when I want to know whether the program can tell one product from another.

Imagine an export shipment of ten rolls of cotton, five pale blue and five navy. Two item numbers, two lines on the draft. The invoice lists pale blue first, then navy. Roll counts sit beside the descriptions. Prices are per meter.

Meters times unit price gives the right amount on both lines. We also have to check a quantity in kilograms for each item. Where do we get those figures?

I’ve deliberately left the packing list sparse. Roll count and net weight only. No lengths, item numbers or roll IDs. A note says “one color per line.” Someone forgot to fill in the colors.

Line one, five rolls, 48 kg net.<br>
Line two, five rolls, 52 kg net.

We can give the net weight of the entire shipment already. What do we put down for pale blue?

Copy in invoice order and pale blue gets 48 kg, navy 52. Check each row and the roll counts agree. Check the total and we have exactly 100 kg.

Now swap the packing list rows, leave the invoice alone and run it again.

If the program still copies in order, the pale blue cotton gains four kilograms without a single roll moving in the warehouse. Both totals pass.

I like testing this way. Even when I don’t know the right answer, I can catch a wrong one. Unless the documents explicitly agree to match line by line, a change in layout should leave the weight of the goods alone.

This is [metamorphic testing](https://arxiv.org/abs/2002.12543). What makes it interesting here is that we have to check both what stays put and what moves. Look up an item by number and its weight and review status should stay the same. Click the source for 48 kg and the highlight should move from the first packing list row to the second.

Of course, getting 48 twice proves very little on its own. Perhaps the program always assigns the lighter load to pale blue.

Even if AI reads 48 perfectly, there’s still a diagram between that number and the question of whose weight it is.

Put the invoice on the left and the packing list on the right. Each row gets a dot. Join each plausible pair. We can draw four lines. Pick two so that every dot is used exactly once. Graph theorists call this a **perfect matching in a bipartite graph**.

“Perfect” sounds reassuring. It only promises that every row has a partner. Connect straight across, or cross the lines. Both are perfect.

{% include diagrams/cloth.html %}

What I want to know is whether I can find a second weight for pale blue.

Match once and get 48 kg. Now cross out the lines from pale blue to **every row weighing 48 kg**. Try to match everything again. If we can, we have a counterexample right in front of us. Pale blue could weigh 52 kg.

Even with a hundred lines, under that one-to-one assumption we can check a field without listing every possible matching. Find a complete matching once. Then look specifically for one that disproves the value. If even the first attempt fails, I’d check whether a row went missing or several items were packed together.

We could allocate by length, you might say. Before we know the width and weight per square meter, why assume a meter of each fabric weighs the same? Even with specifications in hand, I’d keep calculated weights separate from the actual packing weights.

For this shipment I’d keep the 100 kg and leave both item weights open. I’d ask the shipper just one question. Which invoice item number goes with the 48 kg line?

Let’s change the puzzle a little.

What if both rows weigh 50 kg?

I still can’t tell which row is pale blue. But this time there are two lines to cross out. Remove them and the pale blue dot sits alone on the page. Every possible matching gave it 50 kg. We can fill both fields after all.

Now erase “one color per line.”

The first row might contain three pale blue rolls and two navy ones. The rest go in the second row. Both rows weigh 50 kg, but the five pale blue rolls are spread across them. We’d have to redraw the graph itself.

Of everything on that packing list, the words I’d worry most about missing don’t contain a single digit.
