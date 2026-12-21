---
layout: post
lang: en
english_post: true
slug: one-character
permalink: /en/posts/one-character/
date: 2026-12-21 15:14:00 +0800
field_notes: true
title: "How Much Code Does One Character Need?"
description: "Three company names were read correctly. All three fields came back empty. One Chinese character led us to a debate about a second AI."
---

The character 司 slipped onto the next line.

The box for a company name on a customs declaration is a little narrow. The first line ends in 有限公 and the last character of 有限公司, roughly “Co., Ltd.,” sits by itself below. A reader’s eye drops down without missing a beat.

Customs Coach read it correctly too.

Customs Coach is the tool we use to help brokers draft declarations. When a customer sends documents, AI reads each company’s full name and identifies the passages it came from. Our program retrieves those passages by ID, joins them and checks that they support the name before filling the draft.

This time the answer contained 有限公司. The citation stopped at 有限公.

The same PDF had worked before. On a second run, three fields came back empty, for the domestic party, overseas party and producer or seller. The logs showed the same file and even the same positions for every piece of text. Both Chinese names were missing the citation for 司. The English name was missing the citation for “CO.,LTD” on the next line.

There was a simple way to find out what caused the blanks. Take the saved response, leave all three names untouched, add only the missing passage IDs and run the original check again.

All three passed. Then I deliberately misspelled one name. Only that field failed.

I like those two little experiments. They showed me how much the program already had to work with. It had every word on the page. Yet **when it checked a name, it looked only where AI pointed.**

## How much judgment belongs in code?

We sketched three layers for Customs Coach. Take the transaction quantity and unit. A document might list cartons, individual pieces and kilograms side by side. Resist the urge to pick one straight away.

{% include diagrams/layers.html %}

In the first layer, AI brings back several numbers together with units, headings and sources. In the second, code checks which number times the unit price gives the stated amount, which is labeled “net weight,” and whether each refers to this item or the entire shipment. In the third, the broker sees the remaining disagreements and can open the original with one click.

Then I got stuck on a sentence. Suppose a customer writes, “For items 1 through 4, use the product names in the table below. The rest as above.” Which rows does the instruction cover? What does “as above” refer to?

Teaching code to recognize every phrasing would keep us busy each time a new one arrived. It’s tempting to let AI read the note and tell the program which rows it covers. What if it marks only the first three?

There’s that missing 司 again.

## Two fewer items or five more?

We piloted the three layers on transaction quantities and units. After a round of tuning, the number of items needing confirmation fell from fourteen to twelve. I asked how that compared with the existing Customs Coach code.

The original needed seven.

We found 55 shipments with saved model responses from both approaches, 111 items in all, and replayed them offline against the same reference answers. To score both alike, we left the unit open for review whenever PCS alone couldn’t establish the Chinese unit. In one branch the original code would fill in 个, a generic counting word. Run unchanged, it would actually have flagged only six items.

Under the common rule, both approaches got quantity and unit right together on 109 items, or 98.20%. We found no unflagged errors in either run. The pilot got one more quantity right and one fewer unit right.

The gain and loss came from very different shipments.

For a shipment of hanging baskets, the original had left the quantity empty. The pilot compared the invoice, contract and draft and recovered the quantity sold by weight. For a shipment of books, the customer’s draft said 本, the counting word for volumes, while the invoice said PCS. AI put 本 under the statutory unit. The program hesitated to use it as the transaction unit. A field the original had filled correctly was now blank.

Count shipments instead. Originally, brokers had to check these two fields on 5 of the 55 shipments. In the pilot they had to check 10. If I heard that the new version had saved me two items, then opened my queue to find five extra shipments, I’d wonder whose time we’d saved.

We were missing a stopwatch. A glance at the unit for books might take far less time than searching three attachments for the quantity of baskets. The replay counted cases. It couldn’t tell us how long someone would spend at the screen. Based on what we knew, I’d keep the existing workflow.

## What if we ask a second AI?

We also considered letting one AI complete the draft and a second check it against the originals. Let the reviewer correct what it’s sure of and ask a person about the rest.

{% include diagrams/dual.html %}

The first case I’d give the reviewer is the books we already got right. It sees PCS on the invoice and proposes replacing 本 with 个. What gives it the right to pick up the pen?

If it can point to a page, item and field where the customer’s draft explicitly gives a different transaction unit, the program can check. If all it offers is a confident explanation of how PCS is usually translated, I’ll hear it out and keep the pen in my hand.

Here’s another appealing idea. Last time the broker changed 个 to 本. Could Customs Coach remember that for the next document like it?

First, did a person actually edit the field? Comparing the first and final drafts reveals two different characters. It can’t separate automatic changes along the way from a broker’s own edits. Even if a person made the change, did it apply to this form or this shipment of books? What happens when the same form carries bookshelves next month?

Those 55 shipments tested the three layers. They tell us nothing about how many errors a second AI would catch, how many correct fields it would spoil, or whether yesterday’s correction belongs on tomorrow’s declaration.

## Back to the next line

After all that, I went back to the current code and found a small regression test worth reading from start to finish.

The test plants several copies of 司. One is in the field to the right, another in the producer or seller field below. AI gives the full name 示例制造有限公司 but cites only through 有限公. Neither neighboring character is available to borrow. The name must stay blank.

Next, place a 司 at the start of the following line inside the same field. Now the program should join it to the name and complete the citation. Put a second plausible 司 beside it and the field must stay open again.

Those few lines of code answer the opening question. Here, at least, AI can point to one line too few and the program can look one line further. The test alone can’t tell me how many blanks in the version brokers use today arise this way.

I nearly forgot what we originally wanted to know. Why would running the same documents twice produce different drafts? We got so busy comparing accuracy that the replay of 55 shipments never measured that very thing.

Next I’d like to ask a broker one question.

“The last time Customs Coach filled in the same documents differently, which shipment was it? Did you check just that field, or did you go back through the whole declaration?”
