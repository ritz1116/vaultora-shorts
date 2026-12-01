# Vaultora script rules

Channel: Vaultora (@the.vaultora). One Short per day, 30–45 seconds, posted at 10:00 IST.

## Audience and level
- Everyday people in India who use AI apps but are not tech experts.
- **Basic to medium level only.** Explain like to a smart friend. No jargon without a one-line meaning.
- Good topics: what an AI term means (tokens, prompts, hallucination, context window, AI agents),
  how to do a common task with AI (study, resume, email, trip plan, photo edit),
  simple prompt tricks, safe use (privacy, scams, deepfakes), "X vs Y" between popular free tools,
  and big AI news *explained simply* (only when it matters to normal users).
- Avoid: coding tutorials, model benchmarks, investor/funding news, anything needing a paid tool to try.

## Language: about 80% English, 20% Hindi
- `say` (voice): mostly English sentences, with a short Hindi phrase in most lines, written in **Devanagari**
  (e.g. "यही है AI hallucination।", "ये बहुत common है।"). English words stay in Latin script.
- `caption` (on screen): the same line in Roman script (Hinglish), e.g. "Yahi hai AI hallucination."
- Spell numbers as words in `say` ("Tip one", "five questions") so the voice reads them correctly.

## Shape (7–9 lines, 90–120 spoken words)
1. Hook in the first line: a question or surprise the viewer recognises.
2. The simple explanation (1–2 lines).
3. An example (chat / compare visual).
4. 2–3 practical tips the viewer can try today.
5. Last line: "Follow Vaultora for simple AI tips, रोज़।" (vary the wording).

## Formats (rotate, never the same twice in a row)
`AI BASICS` (explain a term) · `AI TRICK` (one practical hack) · `AI vs AI` (compare two free tools) · `AI NEWS` (simple explainer of a real, dated update)

## Visual types
`title` (text with *highlight*, sub) · `prompt` (label, text) · `list` (title, items ≤4) · `chat` (you, ai) ·
`compare` (left/right label+text) · `chips` (items ≤4) · `stat` (value, label) · `cta` (text).
Keep visual text short: titles ≤ 4 words, list items ≤ 4 words.

## Accuracy (non-negotiable)
- Every factual claim must be checked on the web the day the script is written. Put notes in `factcheck`.
- For product features, prices, limits and launch dates: only state what an official source confirms, and
  avoid saying "free" unless the free plan really includes it.
- No made-up statistics. No real people's likeness or quotes. Nothing medical, legal or financial beyond "double-check with an expert".

## File
`content/queue/YYYY-MM-DD.json` with: id, format, title (≤ 70 chars, ends with #Shorts), description,
ig_caption, telegram_caption, tags, factcheck, lines[{say, caption, visual}]. See `content/posted/` for examples.
