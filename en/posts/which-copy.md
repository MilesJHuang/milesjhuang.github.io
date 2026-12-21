---
layout: post
lang: en
english_post: true
slug: which-copy
permalink: /en/posts/which-copy/
date: 2026-12-14 16:13:30 +0800
field_notes: true
title: "Which Copy Did I Check?"
description: "Another packing list arrived this afternoon. It also says twelve cartons. Does this morning’s check mark still count?"
---

“I already confirmed those twelve cartons this morning.”

If Customs Coach put the same question in front of me again this afternoon, I’d be a little annoyed.

Imagine a shipment. Two attachments arrived this morning, a dispatch sheet and a factory packing list. Call them A and B. The same order number appears at the top of each. At the bottom, A totals twelve cartons and B totals fifteen. Both use cardboard cartons. After checking with the shipper how many are going out this time, I chose twelve on the draft.

That afternoon, worried the email hadn’t reached me, the shipper sent both attachments again in reverse order. Asking me to confirm all over again would feel unfair.

A few lines of code seem enough to spare me the interruption. Extract the carton counts, remove duplicates, sort, then compare with what I saw when I confirmed.

Morning, twelve and fifteen. Afternoon, twelve and fifteen. No change.

Now replace the afternoon email. This time the shipper adds a new packing list. It also says twelve cartons.

The program still gets twelve and fifteen. But when I open the attachment and look one line above the twelve, I see “first batch.”

I’d want the carton IDs for this warehouse intake so I could tick them off against B. If B lists all fifteen cartons on the order and A lists just the twelve received this time, both figures could be right. Subtracting twelve from fifteen won’t tell me whether the remaining three will ship later.

When Customs Coach lays documents out for comparison, it needs to give me a way back to the original table. What I want is often a note about split deliveries several lines above the figure, or a header cut off at the foot of the previous page.

{% include diagrams/sources.html %}

I’m happy for the screen to group identical numbers together. When I open that twelve, though, every sheet of paper that contributed to it should still be there.

SQL has a handy expression for this, <code>SELECT DISTINCT cartons FROM documents</code>. Perfect for a dropdown. But keep only those two rows and no amount of sorting or hashing will distinguish the two emails. By the time we compute the hash, the distinction is gone.

So where should I put this morning’s check mark?

Store it beside “cartons” and it survives every email that follows. Tie it to the revision of the entire declaration and changing a contact name makes me think about those twelve cartons all over again.

Signing on paper, I’d staple together the two attachments I saw that morning, circle twelve where the figures disagree and sign my name. The sheet that arrived later wouldn’t be under that staple.

To represent that staple in software, I’d use a triple. Which field on which shipment? What did I choose? Which [sources and surrounding text](https://www.w3.org/TR/prov-primer/) did I see when I chose it?

Describe each excerpt by its source document, field and original wording including the header. Treat the excerpts as a set. Reverse the attachments and the set stays the same. Add C and the set gains an entry. Even if we still have only A and B, changing “total” on A to “first batch” replaces an excerpt without changing a digit.

Subtract the morning set from the afternoon set to find additions. Reverse the subtraction to catch removals. Skip that second step and someone can take a sheet away without the program noticing. Every remaining sheet is familiar. Change a contact name, on the other hand, and the evidence for the carton count hasn’t changed. I can get on with my work.

So if you do ask me again in the afternoon, put the new sheet in front of me and point to the two words that arrived with it. “First batch.”
