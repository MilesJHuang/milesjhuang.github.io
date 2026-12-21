---
layout: post
lang: en
english_post: true
slug: backspace
permalink: /en/posts/backspace/
date: 2026-12-14 16:13:31 +0800
field_notes: true
title: "One Tap of the Backspace Key"
description: "Some fields in a draft are still empty. Others I emptied myself."
---

One good thing about paper forms is that you can write in the margins.

Say the first item on a packing list weighs 36 kg net and the second weighs 64. As I check the subtotal, the shipper sends word that the first item needs weighing again, this time without the pallet. They’ll have the figure this afternoon. I circle 36 in pencil, write “pending” beside it, and get on with my day.

On the computer, I select 36 in the draft declaration, tap Backspace and save.

The net weight field looks exactly as it did when I first opened the draft. Empty.

Those two empty fields pose a small puzzle for Customs Coach, our drafting tool. The first time, I’d love some help filling it in. This time, if the tool fills it in, I’ll have to delete it again.

The distinction can disappear the moment I save. A declaration has dozens of fields. If I edit two, it makes sense to send just those two to the server. What if we filter out empty values while we’re at it?

As it happens, I’ve edited just one field. I cleared it.

After filtering, the server gets exactly what it would have received if I’d opened the draft, touched nothing and clicked Save. It keeps 36. AI hasn’t even entered the picture yet.

I’d give the save API three distinct operations. Leave alone, set, or clear. The first can simply omit the field. The last needs an explicit instruction. Storing a null alone won’t tell the next reader that someone meant to leave the field empty.

Even if that keystroke reaches the server, we still have a timing problem.

At 9:00 the draft already says 36. I ask Customs Coach to read the packing list again. At 9:01 the shipper’s message arrives and I clear the weight. At 9:02 the result comes back. The original plainly says 36.

By the clock, AI had the last word. But it read the paper I handed it at nine. Before writing the result back, I need to know whether anyone touched this field while the job was away.

Let’s shrink the whole declaration down to one field and give it a revision number. At nine it’s revision 7. The job takes that seven along. When I press Backspace I increment the revision and switch the field from automatic to pending review.

{% include diagrams/revision.html %}

Here’s roughly how I’d write the update. <code>:reading</code> is the value the job brings back. <code>:seen</code> is the revision it saw when it left.

<pre class="example-sql"><code><b>UPDATE</b> cell
   <b>SET</b> kg = :reading, rev = rev + 1
 <b>WHERE</b> rev = :seen
   <b>AND</b> mode = 'auto'</code></pre>

The first thing I look for is where the revision check happens.

If the program reads the revision, sees seven and then issues an unconditional update, there’s still room between the two statements for me to press Backspace. Put the condition and the write in [one update](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED) and a job carrying seven will update zero rows when it meets eight. That’s optimistic concurrency control.

So what’s the last line for?

Suppose someone runs recognition again at 9:03. This job starts with eight. When it returns, the revision matches perfectly. We’re still waiting to hear from the warehouse, though. A revision tells us what changed after the job left. It can’t tell us why I cleared the field before it left. That penciled note needs a place of its own.

I’d run those few minutes twice in a test. Once the result arrives early and I delete it afterward. Once it arrives late and I delete the value first. Same document, same edit. All that varies is the network delay.

But a test that watches only the 36 misses something else.

Where did the 100 kg in the header come from?

If the program added 36 and 64, the total needs to wait too. If the source separately states a total net weight of 100 kg, keep that line so we can check it against the weigh slip this afternoon.

There’s a little trap here. Set the 36 to <code>NULL</code> and [<code>SUM(kg)</code>](https://www.postgresql.org/docs/current/functions-aggregate.html) returns 64. It adds only the values it has.

So I’d count as well. We expect two item numbers. Both appear exactly once. Only one has a weight. The 64 kg is a subtotal of what we know. Skip that check and the header quietly sheds 36 kg.

When I get back from lunch, I want both runs to leave me the same draft. The first field is empty. The second is untouched. And when I open the original, the 36 is still there.
