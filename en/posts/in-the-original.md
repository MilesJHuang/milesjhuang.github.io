---
layout: post
lang: en
english_post: true
slug: in-the-original
permalink: /en/posts/in-the-original/
date: 2026-12-28 16:19:00 +0800
field_notes: true
title: "I Found It in the Original File"
description: "Six items on the invoice, seventy-four on the draft. I followed the commodity code for item seven all the way back to cell E10 in the customer’s workbook."
---

The other day, Customs Coach took a shipment of six items and put seventy-four on the draft import declaration.

What makes me laugh is how long it took me to notice. An AI assistant and I spent a good while looking into the case, and what we were trying to work out was whether one of the parts was new or used.

It started with a screenshot.

Customs Coach is a tool we built to help customs brokers draft declarations. When I’m writing software, I often ask an AI assistant to give me a hand reading code or looking things up in the database. That day, a message in Customs Coach said “Review stopped.” I sent the assistant a screenshot and asked what had happened.

It found several auto parts whose commodity codes had brought up a check for used machinery and electrical equipment. Perhaps, the assistant suggested, we’d overlooked something when we wrote the code. As soon as the program saw one of those numbers, it stopped the broker in their tracks without asking whether the parts were used.

The assistant suggested checking with the broker first. If the parts were all new, we’d have some code to fix.

I looked down the list of parts it had sent me and asked a question.

“Where did this commodity code come from?”

I’ve mentioned a little feature of Customs Coach in earlier entries. Next to a number on the draft, there’s a small exclamation mark. Click it and you can see the spot in the customer’s original document where the number was copied from.

Those records made the lookup easy. The assistant soon had a little table for me. Here’s one row, with the commodity code left out.

| Draft item | Description | Excel cell |
|---|---|---|
| 7 | Outer tube for a car shock absorber | E10 |

I opened the customer’s workbook, looked it over a couple of times and wrote back.

“I’ve got the original file open. I can’t see this part anywhere.”

Two sheets in that workbook are of particular interest. Their names translate as “Review” and “Summary.”

Let’s start with Review.

The title and column headings take up the first three rows. Starting at row four, we have an exhaust pipe mount, a steel ball, a spring, a shock absorber spacer, a bolt and a sheet of vulcanized rubber. For each one, the customer has set out the quantity, the unit price and the amount.

Six items take us to row nine.

Row ten is for totals. Add up the quantities, add up the amounts. There’s little point in adding up commodity codes, so cell E10 is blank.

Now click over to Summary.

Same cell, E10. This time there’s a ten-digit commodity code in it. On the same row, the description reads “Outer tube for a car shock absorber.”

I found it in the original file.

{% include diagrams/two-cells.html %}

## A handy little sheet the customer made

If you’ve ever used Excel to fill out forms, you probably know this function.

<code>VLOOKUP</code>

Imagine a factory that regularly imports hundreds of different parts, each with its own part number. A batch of springs today, some bolts tomorrow, something else a few days later. Typing out the name, commodity code, material and use of each part every time you prepare the paperwork takes a while. It’s easy to make a mistake, too.

You might as well spend an afternoon putting all the parts you use on a single sheet. From then on, you can type in a part number and let Excel look up the rest.

That’s what the customer used Summary for.

Take the spring in this shipment. Click its commodity code on the Review sheet and look up at the formula bar. Read aloud, that little formula goes something like this. Take the part number on this row, go and find it on Summary, then bring back the commodity code from the row where you found it.

I like looking at spreadsheets people have made for their own use. Sometimes, if you want to know how someone goes about their day, you can learn quite a bit by following a few of their formulas.

All that trouble the customer had gone to was lost on Customs Coach.

One by one, it added the parts the customer kept on hand for future reference to the draft for this shipment.

We went back to the invoice and the packing list. Six items on each. The part numbers matched those on Review, one for one.

The customer hadn’t bought any shock absorber tubes this time.

## Where did item seven come from?

Later, I went back and read my conversation with the assistant from the beginning.

Something caught my eye. When the assistant told me the commodity code was in E10, it hadn’t yet opened the customer’s workbook. It had looked up the record Customs Coach kept of where it had copied each entry from.

The record was quite clear about where the code had come from. And now that we had the original open, we could check it ourselves. All ten digits were right.

No wonder the assistant had followed up its answer with another suggestion that I fix the code for telling new parts from used ones.

I tried to imagine how things might have gone if I’d taken its advice.

We might soon have got rid of that “Review stopped” message. We could have tried a few new parts and a few used ones, and the program might have shown exactly the right message for each.

We’d still have had seventy-four items on the draft.

Ever since we started building Customs Coach, I’ve worried about AI making up a number that’s nowhere in the original. We’ve put a fair bit of work into getting it to show its sources. Which file did it read? Which page? Which line? Better still, could it draw a box around the number for me?

This time I had it down to the very cell.

I’d asked where the commodity code for item seven came from.

There was one more question I’d forgotten to ask. Where did item seven come from?

## Two little tests for Customs Coach

I’d like to try a couple of things with a copy of the customer’s workbook.

First, suppose the factory plans to import a new kind of nut next month. You’ve got a moment to spare today, so you neatly enter its part number, name, commodity code, material and use at the foot of Summary.

Now run today’s declaration through Customs Coach again.

There should still be six items. Not a word should have changed.

For the second test, take out the nut you’ve just added and find the spring on Summary. Suppose the customer would like a more specific description. Add one word in front of “spring” to make it “coil spring.”

This time, the description on the draft should change too.

{% include diagrams/lookup-trials.html %}

Both times, I’ve edited Summary. I haven’t touched Review. I can add a whole row and Customs Coach ought to pay no attention to it. Add a single word and it ought to take notice.

So the program still has to read Summary. To know when to pick up its pen, it has to look back at the part numbers on Review.

Once we’d fixed the code, we ran the customer’s original workbook and PDF through Customs Coach again in our test environment. Six items. We checked the commodity codes, quantities, unit prices and amounts line by line. They all matched. A few other fields still needed a look.

As for the shock absorber tubes, to this day I couldn’t tell you whether they were new or used.

I’ve just typed out the message I might have sent the broker that day.

“Could you check whether the shock absorber tubes in this shipment are new or used?”

It occurred to me to ask someone to check the words “new or used.”

I wrote “in this shipment” without a second thought.
