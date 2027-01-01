---
title: 'Are We Out of Algorithms? Why Checked Data Is the Next Lever'
date: '2027-01-02'
summary: 'Many people feel that AI has used up 90% of its algorithms and that only data is left. What the evidence says, and what to do about it.'
thumbnail: './data-after-algorithms.png'
thumbnailAlt: 'Three panels: scattered dots labelled collect, dots passing through a gate labelled check, and an even grid of dots labelled learn.'
---

## The 90% feeling

You have probably heard some version of this: the algorithms are done. We have reached 90% of what code can do, everyone uses the same models, and from here it is all about data.

It feels true. A student with a laptop can download a strong open model tonight. The same few designs sit under most chatbots. When two teams start from the same model, what is left to compete on?

I went looking for the source of that 90%. I could not find one. Nobody has measured how much algorithmic progress remains, and I doubt anyone can, because it would mean counting ideas that no one has had yet. In 2016 you could have said that translation software was nearly finished. The Transformer arrived a year later.

So the number is a feeling. The question underneath it is a good one, though, and it can be tested: **if you have one more month to improve an AI system, should you spend it on the algorithm or on the data?**

## How we got here

The history is usually told as a list of clever models. Look closer and each jump needed an idea and a dataset at the same time.

In 2009 three Google researchers published an essay called "The Unreasonable Effectiveness of Data". Their argument was that for messy human problems such as language, a simple method with a lot of data is hard to beat.

In 2012 a neural network now known as AlexNet clearly beat the best earlier results on ImageNet, a large image recognition test. Neural networks were decades old by then. What had changed was 1.3 million labelled training images and graphics cards fast enough to learn from them.

In 2017 came the Transformer, a true algorithmic jump. It trained faster and translated better than the systems before it. In 2020 a team at OpenAI showed that results improve along smooth curves as the model, the data and the computing power grow. In the range they tested, details such as how wide or deep the network was hardly mattered.

Then in 2022 a DeepMind team found that the big models of the day had been fed too little. For every doubling of model size, the training text should double too. Their 70 billion parameter model, Chinchilla, beat models several times larger. It had the same computing budget as one of them and read four times more text.

![Animated timeline: 2009 essay on the effectiveness of data, 2012 AlexNet with 1.3 million images, 2017 the Transformer, 2020 scaling laws, 2022 Chinchilla with four times more text, 2024 DCLM with better filtering.](./data-timeline.svg)

The pattern I see is a rhythm. A rare idea opens a door. Then years of data work decide how far anyone gets through it.

## What the evidence says

### The case for data

In September 2026 Dwarkesh Patel and Jerry Han published an experiment that asks our question directly. They took the public model recipe of each year from 2019 to 2025, and the public text collection of each year, and trained the combinations from scratch. That shows how much each side contributed.

Better data made training **12.0 times** more efficient. Better model recipes made it **3.7 times** more efficient.

![Animated bar chart. From 2019 to 2025, better data gave 12.0 times more efficient training and better model recipes gave 3.7 times, at a small training budget.](./data-vs-models.svg)

A second result points the same way. The DCLM project (2024) kept its training recipes standard and competed on the data alone. Its main finding was that using a model to filter the text is the key step. The result scored 6.6 percentage points higher on a broad knowledge test than the best earlier open-data model, with 40% less computing power.

### The case against

It would be easy to stop there. Three things should slow us down.

**The experiment was small.** The authors say so clearly. Their models were far below the size of commercial ones, the test was mostly easy multiple choice questions, and the work is a blog post, not a peer-reviewed paper. They also warn that data gains "might matter less for larger models".

**Model work does a job the chart cannot show.** Much of it does not make training cheaper. It makes larger training runs possible at all. The authors think this may be its main contribution. They add that much of the progress of the last two years came from reinforcement learning, which their test does not cover at all.

**Other researchers see large jumps from algorithms.** Gundlach and colleagues (2025, revised 2026) looked at progress from 2012 to 2023. By their estimate, two changes explain 88% of the gains they could reconstruct: moving to the Transformer, and learning how to balance model size against data. That second change is itself about data. They also did not test different datasets, so the two studies do not contradict each other. They measure different things.

### My reading

Algorithms are not 90% finished. They move in rare, large jumps that nobody can schedule, and many of them need enormous budgets to pay off.

Data moves in small, steady steps that any careful team can take this week. That makes it the better lever for almost everyone who is not running a frontier lab. So the popular claim is wrong about the number and mostly right about where to work.

## Data has a limit too

If data is the lever, the obvious plan is to collect more. That plan has a ceiling.

Epoch AI estimates that the useful stock of public text written by people is about 300 trillion tokens. A token is a word or a piece of one. The estimate is rough, with a 90% range from 100 trillion to 1,000 trillion. If trends continue, the largest models could use text equal to that whole stock at some point between 2026 and 2032.

![Animated scale from 1 billion to 1,000 trillion tokens. OpenWebText in 2019 held about 9 billion, the DCLM model in 2024 read 2.6 trillion, and the whole useful stock of public human text is about 300 trillion.](./data-stock.svg)

Could AI write its own training text? Partly. Shumailov and colleagues (2023) showed that models trained on the output of earlier models lose the rare cases first and get worse over time. Gerstgrasser and colleagues (2024) found a way around it: keep the real data and add the synthetic data to it, instead of replacing it.

Patel and Han make a related point about their own result. Most of the datasets they compared were cleaner selections from the same web crawl. You can only filter a fixed pile so many times.

## Checking beats collecting

Here is my view after reading all this. **The world is not short of data. It is short of data that someone has checked.**

Even famous datasets have this problem. Northcutt and colleagues (2021) examined ten of the most used test sets in machine learning, the ones that decide which model is called the best. They estimated that at least 3.3% of the labels were wrong on average, and at least 6% in ImageNet's validation set. With the labels corrected, smaller models sometimes came out ahead of larger ones.

The opposite also happens. The LIMA team (2023) tuned a large model on only 1,000 carefully chosen examples. In their own human study, its answers were judged equal to or better than GPT-4's in 43% of cases. The base model had already read an enormous amount, so this does not mean that 1,000 examples are enough to build a chatbot. It means that the last step rewards care over volume.

A small calculation makes the trade clear. Say you have one million examples and 80% of them are right. A checker reads them all. It keeps 95% of the right ones and lets some share of the wrong ones slip through.

![Animated bar chart. With no check 80% of the kept examples are right. With a checker that misses half of the mistakes, 88.4%. With a checker that misses one mistake in ten, 97.4%.](./data-checker.svg)

```text
share right = 0.8 · 0.95 / (0.8 · 0.95 + 0.2 · f)

f = share of wrong examples the checker lets through
```

A weak checker that misses half of the mistakes lifts the dataset from 80% to 88.4% right. A good one that misses one mistake in ten lifts it to 97.4%. You end up with fewer examples, about 780,000 instead of a million, and only 20,000 of them are wrong instead of 200,000.

Now try the other plan and collect ten times more without checking. You have ten million examples. They are still 80% right, and two million of them are wrong.

Real life is less tidy. Models can tolerate some random mistakes, and mistakes that all lean the same way do more harm than this sum shows. But the direction holds. More of the same does not fix what is wrong with it.

## Four ways to leap ahead

None of these need a research lab. Each one starts with something you can do on Monday.

### 1. Freeze the model and fix the data

Pick one model and do not touch it for a month. Change only the data, and measure after every change on the same fixed test set. Many teams do the reverse. They swap models every few weeks and never learn what their data is worth.

**On Monday:** choose 200 real cases, write down the right answer for each, and lock them away as your test. Never train on them.

### 2. Keep a failure log

Every wrong answer your system gives is a free lesson. Save the input, the answer, the right answer and the reason it went wrong. Competitors can copy your model. They cannot copy a year of your users' hard cases.

**On Monday:** open a sheet with those four columns and fill in the first ten rows by hand. The reasons will repeat sooner than you expect, and the most common one is your next task.

### 3. Put a price on each example

Some examples teach a lot, some teach nothing and some do damage. The way to find out is to take a group away, train again and see what changes. Ghorbani and Zou (2019) turned this into a formal method called Data Shapley. They found that low-value examples were often outliers or corrupted ones, and that high-value examples show what to collect next.

**On Monday:** split your training data into ten groups by source. Remove one at a time and compare the scores. If removing a group helps, you have been paying to get worse.

### 4. Give data a birth record

Write down where each item came from, when, under which licence and with whose consent. Gebru and colleagues proposed this in 2018 as "datasheets for datasets", borrowing the idea from the sheets that come with electronic parts. I think it will matter more every year. Data without a record cannot be safely sold, cannot be defended when someone asks questions, and cannot be removed when a person wants it deleted.

**On Monday:** add four fields to your dataset: source, date, licence and consent. Leave them empty where you do not know. The empty ones are your risk.

One warning covers all four: **check the checker.** Read 200 of the approved examples yourself. If 5 are wrong, the true error rate is probably somewhere between 1% and 6%. That is a wide range, and it is still far better than a guess.

## How to research this, and how to talk about it

The 90% claim spread because it is easy to repeat. A careful claim can be just as easy to repeat if you build it well. Before you believe a number about AI progress, ask three questions:

1. **What was held still?** If the model and the data both changed, the result cannot tell you which one helped.
2. **At what size was it tested?** A result from a small model may not survive in a large one.
3. **Who measured it, and what would they gain?** A company that sells data will tell you that data is everything.

When you speak, give the number, then its limit, then your opinion, and keep the three apart.

| | How it sounds |
|---|---|
| Weak | "Algorithms are 90% finished. Data is the new oil." |
| Strong | "In one small experiment, better data helped about three times as much as better models. It has not been repeated at large scale. I would still spend my next month on data." |

The second version is longer, and it survives the first hard question from the audience.

## What comes next

Three guesses, and they are guesses.

**Checkers become the product.** Synthetic data makes text almost free. When anyone can produce a million examples, the scarce skill is knowing which ones are true. Tests, expert reviewers and simulations will be worth more than the raw material.

**Data comes from doing.** The public web is a record of what people chose to write down. Most of what a nurse, a farmer or a mechanic knows is not in it. The next useful data will come from real work with the outcome attached: what was tried, and whether it helped.

**Another algorithm will surprise us.** It has happened before. When it arrives, the teams with clean, checked and documented data will be ready to use it first.

I would change my mind if a larger version of the Patel and Han experiment showed the data advantage fading at scale, or if synthetic data kept improving models without any outside check. Either result would be worth knowing.

## Takeaways

- No one has measured "90% of algorithms". Treat it as a feeling.
- In the best direct test so far, data improved training about three times as much as model recipes, at small scale.
- Public human text is finite, and the largest models may reach the limit between 2026 and 2032.
- Ten times more unchecked data is ten times more mistakes. A good checker changes the quality, which size alone never does.
- Freeze the model, log the failures, price the examples, record the origins. Then check the checker.

## References

1. Halevy, A., Norvig, P., & Pereira, F. (2009). [The Unreasonable Effectiveness of Data](https://research.google/pubs/the-unreasonable-effectiveness-of-data/). IEEE Intelligent Systems, 24, 8-12.
2. Krizhevsky, A., Sutskever, I., & Hinton, G. E. (2012). [ImageNet Classification with Deep Convolutional Neural Networks](https://proceedings.neurips.cc/paper/2012/hash/c399862d3b9d6b76c8436e924a68c45b-Abstract.html). NeurIPS 2012.
3. Vaswani, A., et al. (2017). [Attention Is All You Need](https://arxiv.org/abs/1706.03762). arXiv:1706.03762.
4. Kaplan, J., et al. (2020). [Scaling Laws for Neural Language Models](https://arxiv.org/abs/2001.08361). arXiv:2001.08361.
5. Hoffmann, J., et al. (2022). [Training Compute-Optimal Large Language Models](https://arxiv.org/abs/2203.15556). arXiv:2203.15556.
6. Patel, D., & Han, J. (2026). [Pretraining Progress Is Mostly Coming from Data](https://www.dwarkesh.com/p/pretraining-progress-is-mostly-data). Blog post, 8 September 2026. Figures are for the largest budget tested, 10¹⁹ operations.
7. Li, J., et al. (2024). [DataComp-LM: In Search of the Next Generation of Training Sets for Language Models](https://arxiv.org/abs/2406.11794). arXiv:2406.11794.
8. Gundlach, H., et al. (2025). [On the Origin of Algorithmic Progress in AI: Evidence from Language Model Pre-Training](https://arxiv.org/abs/2511.21622). arXiv:2511.21622. Figures are from version 2, November 2026.
9. Villalobos, P., et al. (2024). [Will We Run Out of Data? Limits of LLM Scaling Based on Human-Generated Data](https://arxiv.org/abs/2211.04325). arXiv:2211.04325. The size of the stock is from the [Epoch AI summary](https://epoch.ai/blog/will-we-run-out-of-data-limits-of-llm-scaling-based-on-human-generated-data).
10. Shumailov, I., et al. (2023). [The Curse of Recursion: Training on Generated Data Makes Models Forget](https://arxiv.org/abs/2305.17493). arXiv:2305.17493.
11. Gerstgrasser, M., et al. (2024). [Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data](https://arxiv.org/abs/2404.01413). arXiv:2404.01413.
12. Northcutt, C. G., Athalye, A., & Mueller, J. (2021). [Pervasive Label Errors in Test Sets Destabilize Machine Learning Benchmarks](https://arxiv.org/abs/2103.14749). arXiv:2103.14749.
13. Zhou, C., et al. (2023). [LIMA: Less Is More for Alignment](https://arxiv.org/abs/2305.11206). arXiv:2305.11206.
14. Ghorbani, A., & Zou, J. (2019). [Data Shapley: Equitable Valuation of Data for Machine Learning](https://arxiv.org/abs/1904.02868). arXiv:1904.02868.
15. Gebru, T., et al. (2018). [Datasheets for Datasets](https://arxiv.org/abs/1803.09010). arXiv:1803.09010.
