# TâiMed

### Taiwanese for Better Care

> Helping Mandarin-speaking medical students and young clinicians connect with Taiwanese-speaking older adults—one essential healthcare term at a time.

[**Try the live site**](https://med-vocabulary-taiwanse.hsienchunroychiu.chatgpt.site) · [Explore the vocabulary source](https://sutian.moe.edu.tw/zh-hant/)

![TâiMed interface preview](public/og.png)

## The human problem

For many older people in Taiwan, Taiwanese (Tâi-gí) is the most natural language for describing symptoms, body sensations, and worries. Yet medical training is often conducted primarily in Mandarin. TâiMed makes the first steps toward a more respectful bedside conversation clear, focused, and repeatable.

It is not a clinical decision-support or translation service. It is a practical learning companion for the language that helps build trust before, during, and after a clinical encounter.

## What learners can do

| Experience | How TâiMed supports it |
| --- | --- |
| **Learn the words that matter** | Work through 790 Taiwanese terms across **生理構造** (body structure) and **傷疾病痛** (illness and pain). |
| **Start where you need** | Choose body terms, illness-and-pain terms, or both, then start from a selected term number. |
| **Practise active recall** | Mark a term as familiar or keep it in a personal practice queue. |
| **Review with purpose** | Flip cards reveal pronunciation, definitions, examples when available, and a focused review workflow. |
| **Verify terminology** | Open the corresponding entry in the Ministry of Education Taiwan Language Dictionary from every term. |
| **Keep momentum** | Use the site as a guest immediately, or sign in with ChatGPT where available to save learning progress. |

## Why TâiMed

Language concordance is part of patient-centred care. A clinician who can recognise and practise core Taiwanese health vocabulary is better prepared to listen without making a patient switch away from the language that feels most familiar.

TâiMed is deliberately lightweight: no long lesson to finish before practising, no generic word list to sift through. Learners make a small decision—*I know this* or *I need to practise this*—and the next useful card is ready.

## Vocabulary and provenance

The learning set contains 790 linked terms drawn from the [Ministry of Education Taiwan Language Dictionary](https://sutian.moe.edu.tw/zh-hant/):

- **407** terms in [生理構造](https://sutian.moe.edu.tw/zh-hant/hunlui/20/)
- **383** terms in [傷疾病痛](https://sutian.moe.edu.tw/zh-hant/hunlui/43/)

The project preserves a direct link to the source dictionary entry for every term. The vocabulary data lives in [`public/words.tsv`](public/words.tsv).

## Built with

- [Next.js](https://nextjs.org/), [React](https://react.dev/), and [TypeScript](https://www.typescriptlang.org/)
- [vinext](https://github.com/cloudflare/vinext) and [Vite](https://vite.dev/)
- Optional ChatGPT sign-in and progress persistence
- Ministry of Education dictionary links for source-aware learning

## Run locally

**Requirements:** Node.js `>= 22.13.0`

```bash
npm install
npm run dev
```

Then open the local address printed in your terminal.

Useful commands:

```bash
npm run build  # production build
npm test       # build and rendered-page checks
npm run lint   # lint the codebase
```

## Project map

```text
app/components/       Learning, practice-list, and flashcard-review experiences
app/lib/progress.ts   Vocabulary parsing and learner-progress rules
app/api/progress/     Optional server-side progress persistence
public/words.tsv      Taiwanese vocabulary learning dataset
public/og.png         Social preview image
```

## Contributing

Contributions that improve clarity, accessibility, or source-aware Taiwanese medical vocabulary are welcome. When suggesting terminology or medical-language content, please include an authoritative source so the learning experience remains trustworthy and useful.

## Acknowledgements

TâiMed is built on vocabulary from Taiwan's Ministry of Education Taiwan Language Dictionary. Thank you to the lexicographers, educators, patients, and clinicians who keep language connected to care.
