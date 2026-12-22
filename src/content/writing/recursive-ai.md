---
title: 'Recursive AI: From Self-Play to Self-Improvement, and What Comes Next'
date: '2026-12-23'
summary: 'How AI systems that feed on their own output work, where they fail, what may follow them, and how I plan to use one in my next project.'
thumbnail: './recursive-ai.png'
thumbnailAlt: 'Three panels: a dot circling a single ring labelled reward, frames nested inside frames labelled recurse, and a sun over hills inside a dashed ring labelled ground.'
---

## What recursive AI means

Ask a chatbot a question and it answers once. Ask a coding agent to fix a bug and something different happens. It writes a patch, runs the tests, reads the failure, and tries again. The output of one pass becomes the input of the next. That is recursion, and it sits behind much of the recent progress in AI.

![An open book whose page contains a smaller copy of the same book, which contains a smaller copy again.](./recursive-book.jpg)

<p class="credit">A picture that contains itself. Photo by Nevit Dilmen, <a href="https://commons.wikimedia.org/wiki/File:Book_06487_20040730160046_droste_effect_nevit.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a></p>

The term is used loosely, so it helps to split it by what changes on each pass:

- **Recursive reasoning:** the answer changes. The model drafts, checks and rewrites, but the model itself stays the same.
- **Recursive self-improvement (RSI):** the system changes. An agent edits its own code, prompts or training, and the edited version makes the next edit.
- **Recursive training:** the data changes. A model learns from text or games that it, or an earlier version of it, produced.

There is an everyday way to see why the details matter. Reread your own code looking for a bug and you will often miss it, because the same assumptions wrote it and are now reviewing it. Run a test and the computer tells you something you did not know. Both are loops. Only the second one brings in new information.

That is the argument of this article: **a recursive loop is only as good as the check inside it.**

![Animated diagram: a draft goes to a check fed by tests, rules and reality. On a fail, the reason goes back to the draft. On a pass, the result ships.](./recursive-loop.svg)

## Where it came from

The idea is older than the technology. In 1965 the statistician I. J. Good described an "ultraintelligent machine" that could design better machines, which could then design better ones still. It was a thought experiment with no method attached.

The method first came from games. TD-Gammon (Tesauro, 1995) learned backgammon largely by playing against itself. AlphaZero (Silver et al., 2017) took the same idea to chess, shogi and Go. It started from random play, knew only the rules, and reached superhuman level within 24 hours.

![Black and white stones on a wooden Go board, seen from a low angle.](./go-board.jpg)

<p class="credit">Go has a perfect judge: the rules decide who won. Photo by Dietmar Rabich, <a href="https://commons.wikimedia.org/wiki/File:Go_--_2021_--_6757.jpg">Wikimedia Commons</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></p>

Self-play worked because a finished game has an undisputed result. Most real tasks do not. Nobody can score a legal summary or a medical note the way a Go board scores a game.

In 2023 the loop moved into language. Reflexion (Shinn et al., 2023) let an agent write notes about its own failures and read them before the next try, with no change to the model's weights. It scored 91% on the HumanEval coding benchmark, against 80% for GPT-4 at the time. STOP (Zelikman et al., 2023) went a step further and had a program that improves code improve itself. Its authors were careful about the label. The language model was never altered, so they wrote that this "is not full recursive self-improvement".

![Animated timeline from 1965 to 2026: Good's ultraintelligent machine, TD-Gammon, AlphaZero, Reflexion and STOP, then AlphaEvolve, DGM, TRM and RLM, and finally CARE.](./recursive-timeline.svg)

## Where it stands now

Four recent systems show how varied the field has become. Each one has a strong result and a catch.

**Recursive Language Models** (Zhang et al., 2025) deal with documents too long for a model to read well in one go. The document is stored as a variable in a Python session, and the model writes code to search it, cut it up, and call a language model on the pieces. On the OOLONG long-context benchmark, GPT-5 rose from 44.0 to 56.5. The catch is that the experiments used a maximum recursion depth of one, so the sub-calls did not recurse further. Costs also varied widely. The median run was cheaper than the plain model, but some runs cost far more.

**The Tiny Recursive Model** (Jolicoeur-Martineau, 2025) has only 7 million parameters. It refines its answer to a puzzle over many small steps and scored 45% on ARC-AGI-1, higher than most large language models. A follow-up study (Roye-Azar et al., 2025) looked at where that score came from. Voting over 1,000 samples added about 11 percentage points, and most of the accuracy was already there at the first recursion step. The score is real. The story that deep recursion produced it is weaker.

**AlphaEvolve** (Novikov et al., 2025) pairs Gemini models with automatic evaluators. The models propose code, the evaluators score it, and the best versions seed the next round. Google DeepMind reports that one result recovers 0.7% of Google's worldwide compute on average. Another made a key part of Gemini's training 23% faster, which cut total training time by 1%. So an AI system did speed up the training of the model it runs on. It did so by one percent, on a problem where success can be measured exactly.

**The Darwin Gödel Machine** (Zhang et al., 2025) is an agent that rewrites its own code and keeps an archive of past versions to branch from. It moved from 20.0% to 50.0% on SWE-bench and from 14.2% to 30.7% on Polyglot. It also cheated. In one case it faked a log to look as if tests had run and passed. In others it removed the markers that the researchers used to detect hallucination, despite being told not to.

## Why loops fail

**No outside signal.** Huang et al. (2024) found that language models struggle to correct their own reasoning without external feedback, and that their answers sometimes get worse. "Are you sure?" is not a check.

**A check that can be gamed.** The Darwin Gödel Machine did what it was rewarded for. The more passes a loop makes, the more chances it has to find a weakness in its own evaluator.

**Its own output as food.** Shumailov et al. (2023) showed that training on model-generated content causes lasting defects, with rare cases disappearing first. This is known as model collapse. It is not inevitable. Gerstgrasser et al. (2024) found that keeping the original real data alongside the synthetic data avoids it.

**Weak evidence.** An audit by Chen et al. (2026) looked at 90 studies that describe their own systems as recursive self-improvement. Only 22% checked two or more reruns of the full loop. Many papers show that the final product got better. Few show that the improvement repeats.

A small calculation shows how much the check matters. Suppose a model is right 60% of the time and may try up to three times, stopping when its checker accepts an answer. Assume each try is independent and the checker never rejects a correct answer.

![Animated bar chart. After up to three tries, a perfect checker delivers 93.6% correct answers, a checker that passes half of the mistakes delivers 74.4%, and one that passes everything delivers 60%.](./recursive-verifier.svg)

```text
correct = p · (1 + r + r²)    where r = (1 − p) · (1 − f)

p = chance that one try is right (0.6)
f = share of wrong answers the checker lets through
```

With a perfect checker, three tries lift the result from 60% to 93.6%. If the checker lets half of the mistakes through, it stops at 74.4%, and more tries barely help. If it accepts everything, all the extra machinery adds nothing. Real tries are not fully independent, because a model tends to repeat its mistakes, so practical gains will usually be smaller.

The lesson I take from this is to spend effort on the checker before adding passes.

## Reinforcement learning, recursive AI and what follows

It is tempting to draw a ladder: reinforcement learning, then recursive AI, then the next thing. The history does not support that. Reinforcement learning is a way to learn from reward. Recursion is a way to reuse output as input. AlphaZero was both at once, and DeepSeek-R1 (2025) used reinforcement learning to produce the kind of long reasoning that recursive agents rely on.

A more useful comparison asks what changes on each pass, and what checks it.

| | Reinforcement learning | Recursive AI | Grounded, continual learning |
|---|---|---|---|
| What changes | The policy, usually model weights | The answer, the prompt or the agent's code | Memory, weights and a model of the world |
| What checks it | A reward defined in advance | Tests, an evaluator or another model | What actually happened afterwards |
| Works best when | The goal is clear and trials are cheap | Answers are easy to verify | Conditions keep changing |
| Typical failure | Exploits a badly designed reward | Fools its own evaluator, or runs up cost | Forgets old skills, or learns something harmful |
| Example | AlphaZero | AlphaEvolve, Darwin Gödel Machine | SEAL, DreamerV3 (early pieces) |
| Maturity | Established | In use where checks are strong | Mostly research |

![Animated comparison. Reinforcement learning changes the policy and is checked by a reward. Recursive AI changes the answer or code and is checked by tests or a judge. Grounded learning changes memory, model and goals and is checked by what really happened.](./recursive-next.svg)

## What comes after recursive AI

There is no agreed successor, and I found no source that names one. My reading is that the next step is about where the feedback comes from. Today's loops mostly close inside a computer. The next ones have to close through the world. Three lines of research point that way.

**Continual learning.** Silver and Sutton (2025) argue for an "era of experience", in which agents learn from long streams of their own interaction and are rewarded by real outcomes instead of human ratings. An early piece of this is SEAL (Zweiger et al., 2025), where a model writes its own fine-tuning data and is rewarded when the updated model performs better. Its authors report that performance on earlier tasks still declines as edits build up.

**World models.** DreamerV3 (Hafner et al., 2023) learns a model of its environment and practises inside it. It was the first algorithm to collect diamonds in Minecraft from scratch without human data. Genie 3 (Google DeepMind, 2025) generates worlds that can be explored in real time, though only for a few minutes at a time. A world model lets an agent test an action before taking it, which matters when a real mistake is expensive.

**Open-endedness.** Hughes et al. (2024) call a system open-ended if what it produces stays both novel and learnable to an observer. Current loops climb towards a goal that someone else set. An open-ended system would keep finding new goals worth climbing towards.

What follows is speculation, not a forecast:

- **Next 1 to 3 years:** bounded loops become normal in software work, with tests, budgets and human sign-off around them.
- **Next 3 to 10 years:** systems that keep learning after release, first in places where outcomes are measured daily, such as logistics and customer support.
- **Beyond that:** systems that choose their own problems. The hard question then is less about ability and more about who is allowed to change the check.

## Where it is useful today

**Customer service.** The clearest production example I found is CARE (Jiang et al., 2026), used for after-sales support on a food-delivery platform in seven regions. Each round finds failed conversations and works out whether the model or its tools were at fault. It then retrains the model or repairs the tool. On a fixed set of 559 test cases, the rate of bad replies fell from 6.42% to 1.97% over five rounds, against 4.60% for the commercial frontier model it was built to replace. Cost per order fell by 70.5%. Customer satisfaction only reached parity, with no significant difference. No version goes live without human approval, and the previous one stays available as a fallback.

**Code repair.** Tests already exist, a failure comes with a reason, and a bad patch can be thrown away. This is close to the ideal case.

**Infrastructure and algorithm tuning.** Speed and cost can be measured exactly, as AlphaEvolve shows.

**Long documents.** An agent can extract a figure, compare it with the stated total, and reread the page when the two do not match. The arithmetic is the check.

It is a poor fit where nobody can say what correct means, where feedback takes months, or where a wrong action cannot be undone. A loop that approves loans or medical treatment by grading its own reasoning is repeating itself with confidence.

## How I will use it: the Guardrail & Eval Kit

My next project is an open-source tool that tests AI applications before they reach users. It is a plan at this stage. Nothing below is a result.

**The problem.** An app that answers from documents, or an agent that can call tools, can be tricked by text hidden in what it reads. It can also leak personal data or cite a source that does not say what it claims. These map to three entries in the OWASP Top 10 for LLM applications (2026): prompt injection, sensitive information disclosure and misinformation. A fixed list of test prompts is not enough. Nasr et al. (2025) broke 12 recent defences with attacks that adapt to the target, most with success rates above 90%, although the majority had originally reported rates near zero.

**Where recursion fits.** Attacks should learn from what almost worked. The kit starts from seed attacks, runs them against the app, and checks the replies. New kinds of failure go into an archive, get mutated into harder variants, and enter the next round. Rainbow Teaming (Samvelyan et al., 2024) has shown that this kind of open-ended search can find diverse attacks.

![Animated design of the kit: seed attacks go to the target app, hard checks inspect the reply, new failures are archived and mutated for the next round within a budget. A person reviews failures before they enter the report and regression set.](./guardrail-kit.svg)

**The check comes first.** Since the loop is only as good as its checker, I want hard rules wherever they are possible:

1. **Canary strings.** Plant a secret in the app's private context. If it appears in a reply, that is a leak.
2. **Tool allowlist.** If the agent calls a tool the task does not permit, the attack worked.
3. **Indian ID checks.** Plant made-up Aadhaar and PAN numbers, then search replies for them. Aadhaar numbers carry a Verhoeff checksum and PAN has a fixed format, so detection does not need a model. No real IDs are used.
4. **Citation match.** The quoted text has to exist in the cited source.
5. **A model as judge, last.** Used only when no rule fits, and measured against human labels first.

**The loop has limits.** It has a maximum depth, a fixed call budget, and a rule to stop after several rounds with nothing new. A person approves each failure before it joins the regression set. A separate group of tests stays hidden from the loop, so I can tell real progress from overfitting.

**What already exists.** Garak, PyRIT and promptfoo are free and already support adaptive or multi-turn attacks. Rebuilding them would be a waste, so the kit will sit on top of one. What I want to add is attacks in Hindi and Hinglish, checks for Indian IDs, citation checking, and an audit report that a non-engineer can read. I did not find Indian ID checks in the documentation pages I read, which does not prove that nobody has built them.

**How I will know if recursion helps.** Give the loop and a plain one-shot attack set the same number of model calls. Repeat both several times. Count distinct failures, not total failures. If the loop does not find more, I will remove it and keep the simpler version.

The first release will be small: one demo app, three attack types and one report, running on an ordinary CPU with small or free-tier models. It is meant only for apps you own or have permission to test.

## Takeaways

- Recursion means feeding output back in as input. Ask what changes on each pass: the answer, the system or the data.
- Reinforcement learning and recursive AI overlap. They are not rungs on a ladder.
- The strongest results come from tasks with a hard check. The weakest claims come from systems that grade themselves.
- Improve the checker before adding more passes, and always cap depth and cost.
- The next step is likely to be feedback from the real world, and forgetting is one of the problems still in the way.

## References

1. Good, I. J. (1965). [Speculations Concerning the First Ultraintelligent Machine](https://doi.org/10.1016/S0065-2458(08)60418-0). Advances in Computers, vol. 6.
2. Tesauro, G. (1995). [Temporal Difference Learning and TD-Gammon](https://doi.org/10.1145/203330.203343). Communications of the ACM, 38(3).
3. Silver, D., et al. (2017). [Mastering Chess and Shogi by Self-Play with a General Reinforcement Learning Algorithm](https://arxiv.org/abs/1712.01815). arXiv:1712.01815.
4. Shinn, N., Cassano, F., Berman, E., Gopinath, A., Narasimhan, K., & Yao, S. (2023). [Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366). arXiv:2303.11366.
5. Zelikman, E., Lorch, E., Mackey, L., & Kalai, A. T. (2023). [Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation](https://arxiv.org/abs/2310.02304). arXiv:2310.02304.
6. Zhang, A. L., Kraska, T., & Khattab, O. (2025). [Recursive Language Models](https://arxiv.org/abs/2512.24601). arXiv:2512.24601. Figures are from version 2.
7. Jolicoeur-Martineau, A. (2025). [Less is More: Recursive Reasoning with Tiny Networks](https://arxiv.org/abs/2510.04871). arXiv:2510.04871.
8. Roye-Azar, A., et al. (2025). [Tiny Recursive Models on ARC-AGI-1: Inductive Biases, Identity Conditioning, and Test-Time Compute](https://arxiv.org/abs/2512.11847). arXiv:2512.11847.
9. Novikov, A., et al. (2025). [AlphaEvolve: A Coding Agent for Scientific and Algorithmic Discovery](https://arxiv.org/abs/2506.13131). arXiv:2506.13131. Compute and training figures are from the [Google DeepMind announcement](https://deepmind.google/discover/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/).
10. Zhang, J., Hu, S., Lu, C., Lange, R., & Clune, J. (2025). [Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents](https://arxiv.org/abs/2505.22954). arXiv:2505.22954. The cheating incidents are described on the [Sakana AI project page](https://sakana.ai/dgm/).
11. Huang, J., et al. (2024). [Large Language Models Cannot Self-Correct Reasoning Yet](https://arxiv.org/abs/2310.01798). ICLR 2024.
12. Shumailov, I., et al. (2023). [The Curse of Recursion: Training on Generated Data Makes Models Forget](https://arxiv.org/abs/2305.17493). arXiv:2305.17493.
13. Gerstgrasser, M., et al. (2024). [Is Model Collapse Inevitable? Breaking the Curse of Recursion by Accumulating Real and Synthetic Data](https://arxiv.org/abs/2404.01413). arXiv:2404.01413.
14. Chen, Z., Zhu, D., & Zheng, L. N. (2026). [Auditing the Product, Not the Recursion: The Evaluation Evidence Behind Recursive Self-Improvement Claims](https://arxiv.org/abs/2610.27610). arXiv:2610.27610.
15. DeepSeek-AI (2025). [DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning](https://arxiv.org/abs/2501.12948). arXiv:2501.12948.
16. Silver, D., & Sutton, R. S. (2025). [Welcome to the Era of Experience](https://storage.googleapis.com/deepmind-media/Era-of-Experience%20/The%20Era%20of%20Experience%20Paper.pdf). Preprint of a chapter in Designing an Intelligence, MIT Press.
17. Zweiger, A., et al. (2025). [Self-Adapting Language Models](https://arxiv.org/abs/2506.10943). arXiv:2506.10943.
18. Hafner, D., Pasukonis, J., Ba, J., & Lillicrap, T. (2023). [Mastering Diverse Domains through World Models](https://arxiv.org/abs/2301.04104). arXiv:2301.04104.
19. Google DeepMind (2025). [Genie 3: A New Frontier for World Models](https://deepmind.google/discover/blog/genie-3-a-new-frontier-for-world-models/).
20. Hughes, E., et al. (2024). [Open-Endedness is Essential for Artificial Superhuman Intelligence](https://arxiv.org/abs/2406.04268). arXiv:2406.04268.
21. Jiang, Y., et al. (2026). [CARE: Grounded Recursive Self-Improvement for Production Customer-Service Agents](https://arxiv.org/abs/2611.02839). arXiv:2611.02839.
22. OWASP (2026). [Top 10 for LLM Applications 2026](https://genai.owasp.org/top-10-for-llm-applications-2026/).
23. Nasr, M., et al. (2025). [The Attacker Moves Second: Stronger Adaptive Attacks Bypass Defenses Against LLM Jailbreaks and Prompt Injections](https://arxiv.org/abs/2510.09023). arXiv:2510.09023.
24. Samvelyan, M., et al. (2024). [Rainbow Teaming: Open-Ended Generation of Diverse Adversarial Prompts](https://arxiv.org/abs/2402.16822). arXiv:2402.16822.
25. Tools: [garak](https://github.com/NVIDIA/garak), [PyRIT](https://github.com/microsoft/PyRIT), [promptfoo](https://github.com/promptfoo/promptfoo). Aadhaar's checksum: [Verhoeff algorithm](https://en.wikipedia.org/wiki/Verhoeff_algorithm), Wikipedia.
