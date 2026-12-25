const $ = (id) => document.getElementById(id);
const TITLES = { technical: "Technical skills", tools: "Tools and technologies", soft: "Soft skills", education: "Qualifications", certifications: "Certifications" };
let keywords = null;
let report = null;

function showMessage(text, isError = false) {
  $("message").textContent = text;
  $("message").className = isError ? "error" : "";
  $("message").hidden = !text;
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    showMessage(text.includes("\n") ? "Copied all keywords." : `Copied "${text}".`);
  } catch {
    showMessage("Could not copy. Click inside the popup and try again.", true);
  }
}

function renderChips(container, list) {
  container.replaceChildren(...list.map((word) => {
    const chip = document.createElement("button");
    chip.className = "chip";
    chip.textContent = word;
    chip.title = "Click to copy";
    chip.onclick = () => copy(word);
    return chip;
  }));
  if (!list.length) container.innerHTML = '<span class="empty">None found</span>';
}

function renderPreview(text) {
  const source = Analyzer.normalize(text);
  const nodes = [];
  let last = 0;
  for (const m of source.matchAll(Analyzer.highlightPattern())) {
    const mark = document.createElement("mark");
    mark.textContent = m[0];
    nodes.push(source.slice(last, m.index), mark);
    last = m.index + m[0].length;
  }
  $("preview").replaceChildren(...nodes, source.slice(last));
}

function resetMatch() {
  report = null;
  $("matchResult").hidden = true;
  $("percent").textContent = $("missingCount").textContent = "–";
}

function analyze() {
  const text = $("job").value.trim();
  resetMatch();
  $("results").hidden = true;
  $("total").textContent = 0;
  keywords = null;
  if (text.length < 30) return showMessage("Paste a longer job description, or scan a job page.", true);

  const found = Analyzer.extract(text);
  const count = Object.values(found).flat().length;
  if (!count) return showMessage("No known keywords found. Check that this is a job description.", true);

  keywords = found;
  $("total").textContent = count;
  $("categories").replaceChildren(...Object.entries(TITLES).map(([key, title]) => {
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    const chips = document.createElement("div");
    heading.textContent = `${title} (${keywords[key].length})`;
    chips.className = "chips";
    renderChips(chips, keywords[key]);
    section.append(heading, chips);
    return section;
  }));
  renderPreview(text);
  $("results").hidden = false;
  showMessage("");
}

function compare() {
  const resume = $("resume").value.trim();
  resetMatch();
  if (!keywords) return showMessage("Analyze a job description first.", true);
  if (!resume) return showMessage("Paste your resume text to check the match.", true);
  report = Analyzer.match(keywords, resume);
  $("percent").textContent = `${report.percent}%`;
  $("missingCount").textContent = report.missing.length;
  $("bar").value = report.percent;
  renderChips($("missing"), report.missing);
  renderChips($("matched"), report.matched);
  $("matchResult").hidden = false;
  showMessage(`Matched ${report.matched.length} of ${report.matched.length + report.missing.length} keywords.`);
}

async function scan() {
  $("scan").disabled = true;
  $("loading").hidden = false;
  showMessage("");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const frames = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ["content.js"] });
    const best = frames.map((f) => f.result).filter((r) => r?.text)
      .sort((a, b) => b.score - a.score || b.text.length - a.text.length)[0];
    if (!best) throw new Error("not found");
    $("job").value = best.text;
    save();
    analyze();
  } catch {
    showMessage("Could not read a job description from this page. Select the text on the page and scan again, or paste it below.", true);
    $("job").focus();
  } finally {
    $("scan").disabled = false;
    $("loading").hidden = true;
  }
}

function keywordText() {
  return Object.entries(TITLES).map(([key, title]) => `${title}:\n${keywords[key].join(", ") || "None"}`).join("\n\n");
}

function download() {
  let text = `ATS KEYWORD ANALYSIS\nTotal keywords: ${$("total").textContent}\n\n${keywordText()}`;
  if (report) text += `\n\nResume match: ${report.percent}%\nMatched: ${report.matched.join(", ") || "None"}\nMissing: ${report.missing.join(", ") || "None"}`;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  link.download = "keyword-analysis.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function save() {
  chrome.storage.local.set({ job: $("job").value, resume: $("resume").value })
    .catch(() => showMessage("Could not save your text.", true));
}

$("scan").onclick = scan;
$("analyze").onclick = analyze;
$("compare").onclick = compare;
$("copy").onclick = () => copy(keywordText());
$("download").onclick = download;
$("job").oninput = () => { save(); resetMatch(); $("results").hidden = true; $("total").textContent = 0; keywords = null; };
$("resume").oninput = () => { save(); resetMatch(); };
$("clear").onclick = async () => {
  await chrome.storage.local.clear();
  $("job").value = $("resume").value = "";
  resetMatch();
  keywords = null;
  $("results").hidden = true;
  $("total").textContent = 0;
  showMessage("");
};

// Restore the last session, because the popup closes when you click away.
chrome.storage.local.get(["job", "resume"]).then(({ job = "", resume = "" }) => {
  $("job").value = job;
  $("resume").value = resume;
  if (job) analyze();
  if (job && resume && keywords) compare();
});
