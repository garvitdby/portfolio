---
title: 'Harvest Now, Decrypt Later: The Encryption Deadline India Cannot Skip'
date: '2027-01-02'
summary: 'Data stolen today can be opened by a quantum computer later. What breaks, when, what India has planned, and where the real work and business are.'
thumbnail: './harvest-now-decrypt-later.png'
thumbnailAlt: 'Three panels: locked boxes being copied, a stack of stored boxes waiting, and the same boxes open after a key arrives.'
---

## A thief who can wait

Imagine a thief who copies your locked safe. They cannot open the copy today. They put it in a warehouse and wait, because they expect that in ten years someone will sell a key that opens every safe of that type.

You would never notice. Nothing is missing. The day the key goes on sale, it is too late to change the lock, because the copy still has the old one.

That is **harvest now, decrypt later**. The safe is your encrypted internet traffic, and the key is a large quantum computer. The US standards body NIST calls it "a pressing threat" and gives it as one of the main reasons to act before such a computer exists.

One honest limit before we go on. I found many official warnings about this and no confirmed public case. That is what you would expect either way, since copying encrypted traffic leaves little trace. So treat it as a risk to plan for, and be careful with anyone who claims to have proof.

![Animated diagram. An encrypted message travels from sender to receiver. A copy drops into storage, waits for years, and is opened when a quantum computer arrives.](./harvest-flow.svg)

## What breaks and what does not

Your browser uses two kinds of encryption every time you open your bank's website.

The first kind lets two strangers agree on a secret key in public. This is **public-key cryptography**, and its common forms are RSA and elliptic curves. A large quantum computer breaks it.

The second kind uses that secret key to scramble the actual data. This is **symmetric encryption**, and its common form is AES. NIST describes it as significantly less vulnerable to known quantum attacks, and AES at today's normal key sizes stays approved.

So the lock on the box is fine. The way we hand over the key is the problem, and a thief who recorded the whole conversation has both.

Digital signatures, which prove who sent something, use the same breakable mathematics. Their risk is different. A forged signature needs the quantum computer at the moment of the forgery, so nobody can harvest it in advance. **Secrets are at risk today. Signatures are at risk on the day the machine works.** That is why most plans fix secrets first.

## How we got here

RSA was published in 1978 and elliptic curves followed in the 1980s. Both rest on sums that are easy in one direction and hopeless in the other for a normal computer.

In 1994 Peter Shor showed that a quantum computer could do the hopeless direction quickly. No such machine existed, so it stayed a theoretical worry for twenty years.

In 2016 NIST asked the world for replacements. It assessed 82 algorithms from 25 countries. The contest did its job in public, and some entries fell in public. In 2022 a candidate called SIKE, which had reached the fourth round, was broken by two researchers in about ten minutes on a single core of an ordinary processor.

In August 2024 NIST published the first three finished standards. In October 2026 it finalised the retirement plan for the old ones: RSA and elliptic curves are deprecated after 2030 and disallowed after 2035.

## How close is the machine?

Nobody has a quantum computer that can break real encryption today. What has changed is the estimate of how big it must be.

In 2019 Craig Gidney and Martin Ekerå estimated that breaking RSA-2048 would take 20 million noisy qubits and eight hours. In 2025 Gidney cut that to less than one million, running for less than a week, with the same hardware assumptions. An October 2026 preprint describes a design with about 23,000 qubits and just over three days.

![Animated scale of qubits needed to break RSA-2048. 20 million in the 2019 estimate, under 1 million in the 2025 estimate, and about 23,000 cat qubits in a 2026 preprint.](./harvest-qubits.svg)

Read that last number with care. It uses a special kind of qubit called a cat qubit, it assumes one type of error never happens, and it is a calculation, not a machine. The trend still matters. **The target has moved much closer, and no one had to build anything for that to happen.**

## Work out your own deadline

You do not need to know the exact year the machine arrives. Michele Mosca, a cryptographer, gave a simple rule:

```text
secret years + years to migrate > years until the machine  →  already late
```

Say the machine arrives in 8 years, around 2035. Say your organisation needs 3 years to change its systems. Both are assumptions, so put in your own.

| Data | Must stay secret | Total with migration | Result |
|---|---|---|---|
| Card number | 4 years | 7 years | Safe, with 1 year to spare |
| Trade secret | 10 years | 13 years | Exposed for 5 years |
| Health record | 50 years | 53 years | Exposed for 45 years |

![Animated bar chart. With the machine assumed in 8 years and 3 years to migrate, a card number needs 7 years, a trade secret 13 years and a health record 53 years.](./harvest-mosca.svg)

The card number expires before the key goes on sale. The health record does not. Your DNA, your diagnosis and your identity number cannot be reissued like a card. **Everyone asks when the machine will come. Ask first how long your data has to stay secret.**

## What countries are doing

| Country | Plan |
|---|---|
| United States | Key federal systems move key exchange by the end of 2030 and signatures by the end of 2031. A 2024 estimate put the cost at about USD 7.1 billion over 2025 to 2035, without national security systems |
| United Kingdom | Find everything by 2028, move the most important systems by 2031, finish by 2035 |
| European Union | Every member state starts by the end of 2026, critical infrastructure is done by the end of 2030 |
| China | Writing its own standards. A March 2026 report expects them within about three years. No public migration timeline |
| India | Critical sectors finish by the end of 2029, other enterprises by the end of 2033 |

![Animated timeline of target years. India critical sectors 2027, 2028 and 2029. India enterprises 2028, 2030 and 2033. European Union 2026 and 2030. United States 2030, 2031 and 2035. United Kingdom 2028, 2031 and 2035.](./harvest-timeline.svg)

## India, in detail

India's dates are earlier than most international ones, as the Reserve Bank's own committee points out. They come from a national task force report published in May 2026 by the Department of Science and Technology. Critical sectors such as power, telecom and banking should lay foundations by the end of 2027, move high-priority systems by the end of 2028 and finish by the end of 2029.

On 4 December 2026 CERT-In, the national cyber response team, issued an advisory rated critical. It asks organisations to list their cryptography, find what is vulnerable and plan the move.

Five days later the Reserve Bank released its expert committee's report, which applies the same 2027, 2028 and 2029 dates to finance. It is advice for now and becomes binding only if the RBI issues directions. Its survey of 80 institutions shows the size of the job:

- **84%** keep no list of the cryptography inside products and cloud services they buy.
- **39%** still use DES or 3DES, which are weak even against ordinary computers.
- **33%** have a full inventory of their own cryptography.

You cannot replace a lock you do not know you have. By these numbers, most of the institutions surveyed are still looking for the locks.

On money, the National Quantum Mission has ₹6,003.65 crore for 2023-24 to 2030-31. That pays for quantum computers, sensors, communication and materials. It is not a budget for replacing encryption in banks and hospitals, and the task force report gives no estimate of that cost.

## How to fix it

The new algorithms are free, public and already in use. Cloudflare reports that nearly 73% of the human web connections it handled at the end of 2026 used post-quantum key exchange. If your browser is up to date, you have probably used it today without noticing.

| Standard | Job | What to know |
|---|---|---|
| ML-KEM | Agreeing on a secret key | Public key of 1,184 bytes at the middle level, against 32 for a common elliptic curve |
| ML-DSA | Signing | Signature of 3,309 bytes at the middle level, against 64 |
| SLH-DSA | Signing, as a backup | Built on different mathematics in case ML-DSA fails |

The new keys are bigger. On a website you will not feel it. In a smart card, a power meter or a payment network running at full load, you might. That is why testing matters.

The work itself has five steps:

1. **Find.** List every place you use cryptography: websites, VPNs, databases, backups, apps, devices and suppliers. This list is called a cryptographic bill of materials, or CBOM.
2. **Rank.** Use the rule above. Long-lived secrets that cross the internet go first.
3. **Mix.** Use hybrid key exchange, which combines an old algorithm with a new one. The thief has to break both.
4. **Replace.** Move system by system, starting with TLS 1.3 on public websites and VPNs. Ask every supplier for a date in writing.
5. **Stay ready to swap.** Build systems so that an algorithm is a setting and not a rebuild.

If you run one small website, your version is short: turn on TLS 1.3, use a provider that supports post-quantum key exchange, update your servers, and delete old data you do not need. **Nobody can harvest what you no longer send or keep.**

You will also hear about **quantum key distribution**, which sends keys as light over special hardware. It is a different tool. It needs its own equipment, and it does not provide signatures, so the task force report says users must combine it with post-quantum cryptography anyway.

### What if the new locks break too?

This is a fair question, and it became urgent recently. On 30 November 2026 the AI company Anthropic published a new quantum attack on the type of mathematics behind ML-KEM and ML-DSA, found by one of its AI models.

An independent group of cryptographers, the Cryptography Incident Review Group, assessed it. Against the real standards, they said, the attack needs vastly more computation than the best attacks already known, which are themselves far out of reach. They also said it is reasonable to expect the attack to improve.

Their advice was to **continue the transition**, because waiting means staying on systems that are far easier for a quantum computer to break. They add three things: pick the highest security level you can support, prefer hybrids, and make algorithms easy to replace. Step 5 is no longer a nice extra.

## The business in India

Start with the forecasts, because they disagree wildly.

![Animated bar chart of market forecasts. India 20.1 million dollars by 2030. World 2.84 billion by 2030, 3.80 billion by 2031 and 6.16 billion by 2032, from different sources.](./harvest-market.svg)

One firm puts India's whole post-quantum market at only USD 20.1 million in 2030. Another forecast, quoted in the task force report, puts the world at USD 2.84 billion in the same year. Others say USD 3.80 billion by 2031 or USD 6.16 billion by 2032. They count different things in different years, so do not plan a company on any of them.

I trust the deadlines more than the forecasts. A bank that must finish by 2029 will spend money whether or not an analyst counted it. Here is how I would rank the chances.

**First, services.** The algorithms are free, so I think the first money is in finding and replacing the old ones. The survey is almost a customer list: 84% keep no record of the cryptography inside the products they buy. This needs skill and patience more than capital.

**Second, Indian products.** Quantum-safe hardware modules, smart cards, chips and testing tools are worth building here, for control as much as for profit. I put them second because they need more money, certification and years. Services can pay for them.

**Third, a warning.** This field sells fear easily. Be suspicious of "unbreakable", of secret algorithms, and of anyone who says the machine arrives next year. Buy and build only what follows the public standards.

| Idea | Who pays | First step | What could go wrong |
|---|---|---|---|
| Cryptography inventory as a service | Banks, insurers, telecoms | Scan one client's public systems and explain the result on one page | Large security firms bundle it for free |
| Migration for small banks and hospitals | Cooperative banks, clinics, states | One fixed-price package for websites and VPNs | Small buyers wait until the rule is binding |
| Testing and speed lab | Payment firms, device makers | Publish open results for larger keys on slow networks | Needs trust and accreditation |
| Quantum-safe devices | Defence, power, telecom | One product built on public standards | Long sales cycles and certification |
| Training | IT teams, colleges, regulators | A two-day course built around a real inventory | Easy to copy |

This is analysis and opinion, not investment advice.

## If we do nothing

The damage would not look like a film. There would be no single day when everything stops. It would look like old secrets surfacing one by one: medical histories, court files, source code, diplomatic messages, the private chats of people who were nobody in 2027 and matter in 2040.

None of it could be taken back. A leaked password can be changed. A leaked past cannot.

There is also good news that rarely makes headlines. We know the problem, the replacement exists, it is free, and much of the web already uses it. Few security problems give you this much warning. What is left is mostly careful, unglamorous work, and that is work India is good at.

## Takeaways

- Encrypted data copied today can be opened later. Warnings are public, confirmed cases are not.
- RSA and elliptic curves break. AES stays. Fix key exchange first and signatures next.
- The longer your data must stay secret, the earlier your deadline. For health records it has probably passed.
- India's critical sectors have a target of 2029, and most surveyed financial institutions lack a complete inventory.
- The first business is finding and replacing old encryption. Products come next, and hype is the main risk.
- Build so that you can swap the algorithm again.

## References

1. NIST (2026). [IR 8547: Transition to Post-Quantum Cryptography Standards](https://doi.org/10.6028/NIST.IR.8547). October 2026. Source for the threat quote, the 2030 and 2035 dates, symmetric encryption and the US federal deadlines.
2. Shor, P. W. (1995). [Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer](https://arxiv.org/abs/quant-ph/9508027). First presented in 1994.
3. NIST (2024). [NIST Releases First 3 Finalized Post-Quantum Encryption Standards](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards). 13 August 2024.
4. Castryck, W., & Decru, T. (2022). [An Efficient Key Recovery Attack on SIDH](https://eprint.iacr.org/2022/975). Cryptology ePrint 2022/975.
5. Gidney, C., & Ekerå, M. (2019). [How to Factor 2048 Bit RSA Integers in 8 Hours Using 20 Million Noisy Qubits](https://arxiv.org/abs/1905.09749). arXiv:1905.09749.
6. Gidney, C. (2025). [How to Factor 2048 Bit RSA Integers with Less Than a Million Noisy Qubits](https://arxiv.org/abs/2505.15917). arXiv:2505.15917.
7. Pappalardo, A., et al. (2026). [Shor's Algorithm Compiled on Cat Qubits: 22 593 Qubits for RSA-2048 in 3.14 Days](https://arxiv.org/abs/2610.37839). arXiv:2610.37839. A preprint.
8. Mosca, M. (2015). [Cybersecurity in an Era with Quantum Computers: Will We Be Ready?](https://eprint.iacr.org/2015/1075) Cryptology ePrint 2015/1075.
9. The White House (2024). [Report on Post-Quantum Cryptography](https://bidenwhitehouse.archives.gov/wp-content/uploads/2024/07/REF_PQC-Report_FINAL_Send.pdf). Source for the USD 7.1 billion estimate, in 2024 dollars.
10. UK National Cyber Security Centre (2025). [Timelines for Migration to Post-Quantum Cryptography](https://www.ncsc.gov.uk/guidance/pqc-migration-timelines).
11. European Commission (2025). [EU Reinforces Its Cybersecurity with Post-Quantum Cryptography](https://digital-strategy.ec.europa.eu/en/news/eu-reinforces-its-cybersecurity-post-quantum-cryptography).
12. The Quantum Insider (2026). [China Expects Post-Quantum Cryptography Standards Within Three Years](https://thequantuminsider.com/2026/03/19/china-expects-post-quantum-cryptography-standards-within-three-years/). Based on a Reuters report.
13. Department of Science and Technology, India (May 2026). [Report on Quantum-Safe Ecosystem in India: Roadmap to Quantum Resiliency](https://www.dst.gov.in/static/uploads/2026/07/dba5f97fa8f4c8db5ef668306548a470.pdf). Source for India's dates, the mission budget, China's missing timeline, key distribution and the USD 2.84 billion forecast.
14. CERT-In (2026). [Advisory CIAD-2026-0063](https://www.medianama.com/wp-content/uploads/2026/12/CERT-In-Advisory-Notes.pdf). 4 December 2026, copy hosted by MediaNama.
15. MediaNama (2026). [RBI Q-SAFE Panel Urges Crypto Asset Inventories](https://www.medianama.com/2026/12/223-rbi-21-point-setu-framework-quantum-safe/). Source for the 84% and 33% figures.
16. Quentir (2026). [RBI Q-SAFE Committee Report of 9 December 2026](https://www.quentir.ai/blog/2026/rbi-q-safe-report-setu-framework-post-quantum-migration-december-2029-vendor-cbom-9-december-2026). Source for the 39% figure and the report's legal status.
17. Cloudflare (2026). [Radar 2026 Year in Review](https://blog.cloudflare.com/radar-2026-year-in-review/). Source for the 73% figure.
18. NIST (2024). [FIPS 203](https://csrc.nist.gov/pubs/fips/203/final), [FIPS 204](https://csrc.nist.gov/pubs/fips/204/final) and [FIPS 205](https://csrc.nist.gov/pubs/fips/205/final). Key and signature sizes are for ML-KEM-768 and ML-DSA-65.
19. Cryptography Incident Review Group (2026). [Initial Assessment of Anthropic's Findings on Lattice Cryptography](https://cirg.org/statements/1/). 30 November 2026.
20. MarketsandMarkets. Post-quantum cryptography market pages for [India](https://www.marketsandmarkets.com/Market-Reports/geography/post-quantum-cryptography-market/India) (USD 20.1 million, 2030) and [the world](https://www.marketsandmarkets.com/Market-Reports/post-quantum-cryptography-market-126986626.html) (USD 3.80 billion, 2031).
21. Mordor Intelligence. [Quantum-Safe Encryption Market](https://www.mordorintelligence.com/industry-reports/quantum-safe-encryption-market) (USD 6.16 billion, 2032).
