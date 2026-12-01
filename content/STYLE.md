# Vaultora script rules

Channel: Vaultora (@the.vaultora). One Short per day, 30–45 seconds, posted at 10:00 IST.

## Audience and level
- Curious people in India who already use ChatGPT/Gemini and want to get ahead.
- **Advanced but very practical: things that are happening in AI right now that most people don't know.**
  Each video must leave the viewer with something they can *do* today (a tool, setting, command, workflow or prompt).
- Good topics: hidden features and settings in popular AI apps, open-source / local AI (Ollama, LM Studio),
  AI agents and automations normal people can set up, new model releases and what they unlock in practice,
  power-user prompt techniques (system prompts, few-shot, structured output), AI for research and data,
  privacy controls (training opt-outs, temporary chats), AI video/voice/image tools with real free tiers,
  and "most people use X wrong" explainers.
- Avoid: beginner definitions ("what is AI/a prompt"), hype without a how-to, investor/funding news,
  coding-heavy tutorials, anything that only works with an expensive plan (say so if a feature is paid).

## Language: about 80% English, 20% Hindi
- `say` (voice): mostly English sentences, with a short Hindi phrase in most lines, written in **Devanagari**
  (e.g. "यही है AI hallucination।", "ये बहुत common है।"). English words stay in Latin script.
- `caption` (on screen): the same line in Roman script (Hinglish), e.g. "Yahi hai AI hallucination."
- Spell numbers as words in `say` ("Tip one", "five questions") so the voice reads them correctly.

## Shape (7–9 lines, 90–120 spoken words)
1. Hook in the first line: a question or surprise the viewer recognises.
2. The simple explanation (1–2 lines).
3. Exactly how to use it (command, setting path, prompt), shown on screen.
4. Why it matters / a concrete use case, plus one honest limit (cost, hardware, availability).
5. Last line: "Follow Vaultora for AI secrets nobody tells you, रोज़।" (vary the wording).

## Formats (rotate, never the same twice in a row)
`AI SECRET` (little-known tool/feature + how to use it) · `AI HACK` (power-user technique or workflow) · `AI vs AI` (which tool wins for a specific job) · `AI NEWS` (a real update from the last 14 days and exactly how to use it)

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
