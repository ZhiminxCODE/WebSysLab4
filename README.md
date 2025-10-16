README:

(AI generated)

Using only generative AI to build this site was both fast and frustrating. The biggest limitation was control. Even with clear instructions, the model occasionally hallucinated fields or used outdated parameter names. For example, my weather calls needed `appid` and specific query params, but early drafts invented different names. Because I could not manually edit, the only remedy was to prompt again, using exact endpoint URLs and concrete JSON fields.

Non-determinism was another challenge. The same prompt sometimes produced slightly different file structures or class names, which broke earlier code. I learned to ask for “replace the entire file” and to keep a consistent three-file structure. For styling, I requested specific components—cards, skeletons, grids—and asked for a light/dark theme toggle so layout differences were less likely to break the look.

APIs surfaced practical constraints. TheMealDB searches are sometimes sparse; a single keyword like “ramen” might return one item. Since I couldn’t hand-code a fix, I asked the AI to add a merge strategy: try multiple keywords, dedupe by ID, then fall back to a category and finally to random meals. I also asked it to harden the shuffle algorithm and skip falsy items to avoid run-time errors. The “Pretend Weather” feature was added strictly by prompting so I could validate rainy/snowy flows without touching real data.

Debugging required narrative prompts. Instead of editing the console error, I pasted the error message verbatim and asked the model to propose a corrected function, again instructing it to output a full file. When titles looked clipped next to thumbnails, I asked for a two-column grid per recipe with proper wrapping, which eliminated the visual glitch.

Overall, the exercise taught me to write precise, testable prompts. Being forced to avoid manual edits made me define requirements in detail: file names, folder layout, endpoint URLs, and even micro-interactions. The workflow felt slower at first, but the structure—prompt, paste, run—led to a clean separation between intent and implementation. The main limitation remains that AI is not yet reliably precise; success depended on short, iterative prompts, concrete examples, and repeatedly asking for complete file replacements instead of partial patches.

PROMPTS:
1)
can you please code another one the same thing but better with better css make it seem like THE BEST WEBSITE with the most fancy s**t in it but in web
{sends full code}

2)
what do i do for this Remake your lab3 using only ChatGPT (or Copilot, or any other Generative AI) generated code. You may not write any code yourself or edit any code the AI provides. If you don’t like what you got, you will need to find another way to prompt the AI to get what you want. EVERYTHING must be AI-generated: code, images, text, everything. Nothing can come from your own hand. You might need to use other sites for AI-generated images. Don’t pay for anything. In your README.md file, keep a running log of the prompts you gave ChatGPT, in the order you gave those prompts. You do not (and should not) post the responses you get back to your README.md file. Once you are happy with your site, write about a page (double-spaced, 1-inch margins, 12-point font) on the limitations you encountered using ChatGPT this way, and how you were able to overcome those limitations. Make sure to read the two articles given as reading materials for this week before you do the Lab4. Those articles are available on LMS. Grading Listing of prompts 10 pts. Limitations write-up 20 pts. Creativity 10 pts. README.md 10 pts. TOTAL 50 pts.


3) how do i make the css openable on mac

4) {sends a screenshot} what do i do it from here to be able to see the css
