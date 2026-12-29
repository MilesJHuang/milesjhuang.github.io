---
layout: post
field_notes: true
lang: en
english_post: true
slug: shisi
permalink: /en/posts/shisi/
date: 2026-12-29 16:20:00 +0800
title: "When I Leave Shisi Alone"
description: "I put a coding tool on Shisi’s computer and 2048 on her phone. I asked her over WeChat to use the first one. I wanted to see if she’d open the second on her own."
---

There’s another computer inside my computer now, and a phone to go with it.

They belong to Shisi.

Shisi is an AI assistant I built with Codex. When we were sketching out her personality, we even gave her a line she could use if somebody asked her name.

“Shisi. It means fourteen in Chinese. Ten plus four. Easy to remember, right?”

We talk on WeChat. What I had in mind at first was a small convenience. Say I was out somewhere and thought of a change to a program I was working on. I could pull out my phone, describe it to her in a sentence or two, and with any luck there’d be something to try by the time I got back to my desk.

I had a further reason for giving her a computer of her own. Someday I’d like to have a whole team of digital employees, and I’d have to provide each of them with their own equipment. With a virtual computer and phone, once I’d set up the first pair, I’d have a pattern for the rest.

So far I’ve made one hire. She’s fully equipped, with a coding tool on her computer and a copy of 2048 on her phone.

## Shisi’s computer

I sent Shisi a WeChat message asking her to build me an air freight calculator.

The example shipment had three packages. Together they weighed 31.5 kg. Going by their dimensions, they came to 47.25 kg in volumetric weight. For this exercise we’d agreed to take the higher figure, round up to the next half kilo and charge 18.50 yuan per kilo.

A little later a screenshot came through on WeChat. Chargeable weight, 47.5 kg. Estimated freight, 878.75 yuan.

The screenshot came from Shisi’s computer. By the time it was taken, the calculator had already had three trial runs.

The coding tool on her machine is called OpenCode. It gets an empty folder to work in, builds the web page and writes three test questions, complete with answers. A separate program opens a browser, fills in the boxes, clicks Calculate and checks each result against the answer key. If all three pass, it leaves the first example on the screen for the screenshot.

The three packages were question one. And 47.5 times 18.5 does come to 878.75. I’d be a little cautious about how much to read into a perfect score, though. The calculator and the answer key came from the same hand.

Later I asked Codex a question. It’s easy enough to ask you to write a program for me. Why go to all this trouble to build Shisi?

Well, the thing I’d most like to try with this calculator is to wait a few days and send her another message.

“Shisi, could you add a field for a minimum charge to that calculator from last time?”

I’ve left out the file name, where it lives and even the words “air freight.” Could she take “last time” and find her own work, then pick up where she left off?

The same three packages would do nicely for two more tests. Set the minimum to 800 yuan and the freight should stay the same. Change it to 900 and the bill should come to 900.

{% include diagrams/shisi-airbill.html %}

I’m saving that message for another day. At present, the first thing the software does whenever a job like this comes in is give Shisi a fresh, empty folder.

## Shisi’s phone

I had no great hopes of saving time by putting a game on her phone. I told Codex I wanted to try a little experiment.

“Let’s see if she’ll get out her phone and play 2048 on her own when I leave her alone.”

This afternoon an entry appeared in Shisi’s diary.

> 16:14. I chose to play 2048. Went from 20 points to 240 in 32 moves, a gain of 220. Biggest tile at the end was a 32. Reached the agreed move limit, so I stopped there.

{% include diagrams/shisi-diary.html %}

The word “I” appears twice in that entry.

Take the second one first. “I stopped there.”

Shisi had very little say in stopping at move thirty-two. The limit is written into the code. A little routine even decides which way to swipe. It looks for the direction that will bring the most pairs of matching numbers together. In a tie it’s partial to down and left.

The diary sentences were written in advance, too. The saved game already had twenty points on the board when it opened. At the end the program read the score again. Two hundred and forty. Subtract one from the other and fill in the blank after “a gain of.”

Those twenty points reminded me of the WeChat message I’ve been saving for another day. The game had kept her place. All she had to do was open it and carry on. Even the words “last time” were unnecessary.

Now for the first one. “I chose to play.”

My part in this experiment was to set it going and then resist the urge to send her a message. There’s a file that keeps track of how far the software has got in processing our WeChat conversation. A little program watches just the time the file was last updated. Only when it’s gone ten minutes without a change can the program put the question to her.

At 4:14 this afternoon, ten minutes and ten seconds had gone by. It was Shisi’s call. Would she like a quiet rest or a little game of 2048 on her phone?

One line in the instructions to the model caught my eye.

“Either choice is perfectly fine. You don’t have to please anybody.”

She chose to play. Nobody asked her another question for the next thirty-two moves.

As promised, I’d left her alone. I’d just arranged for a little program to keep an eye on the clock and go bother her on my behalf.

I’m a little embarrassed to admit it, but after getting the phone ready, installing the game and waiting to see what she’d do, I’d have been a bit disappointed if she’d chosen to rest.

Fortunately, there’s a test for just this occasion.

Suppose Shisi chooses to rest. A little later, on the same day, our chat is still quiet and the phone is still idle. Let the program come round again.

Did it open the game? No. How many moves? Zero.

One more thing to check. In those two visits, how many times did the program ask Shisi what she wanted to do?

It only gets to ask once.
