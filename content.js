// Injected on demand. The value of this expression is returned to popup.js.
(() => {
  const clean = (t) => (t || "").replace(/\n{3,}/g, "\n\n").trim();
  const selected = clean(String(window.getSelection()));
  if (selected.length > 100) return { text: selected, score: 3 };

  const selectors = [
    "#job-details", ".jobs-description__content", ".show-more-less-html__markup",
    "[data-testid='expandable-text-box']",             // LinkedIn
    "#jobDescriptionText",                             // Indeed
    "[class*='JDC__dang-inner-html']",                 // Naukri
    "[class*='JobDetails_jobDescription']",            // Glassdoor
    "[class*='job-description' i]", "[id*='job-description' i]",
    "[class*='jobdescription' i]", "[id*='jobdescription' i]"
  ];
  for (const selector of selectors) {
    for (const el of document.querySelectorAll(selector)) {
      const text = clean(el.innerText);
      if (text.length > 200) return { text, score: 2 };
    }
  }
  const main = document.querySelector("main, article, [role='main']") || document.body;
  const text = clean(main?.innerText);
  const looksLikeJob = /responsibilities|requirements|qualifications|job description|what you.ll do/i.test(text);
  return looksLikeJob && text.length > 200 ? { text, score: 1 } : { text: "", score: 0 };
})();
