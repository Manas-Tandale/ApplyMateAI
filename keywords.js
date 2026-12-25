// Analysis engine. To add AI or a backend later, replace extract() / match()
// with calls to your own server (the server holds any API key).
const Analyzer = (() => {
  // "Label|alias|alias". A leading "=" means the label is not matched by itself.
  const DICTIONARY = {
    technical: ["Java", "JavaScript", "TypeScript", "Python", "C++", "C#", "PHP", "Ruby", "Kotlin", "Swift", "Golang", "Rust", "=R|r programming", "HTML|html5", "CSS|css3", "SQL", "NoSQL",
      "Data Structures|dsa", "Algorithms", "OOP|object oriented programming|object-oriented", "REST API|rest apis|restful", "GraphQL", "Microservices", "Machine Learning", "Deep Learning", "NLP|natural language processing",
      "Computer Vision", "Generative AI|genai|llm|llms", "Data Analysis|data analytics", "Data Visualization", "Statistics", "Cloud Computing", "DevOps", "CI/CD", "Unit Testing", "Automation Testing|test automation", "Cybersecurity|cyber security",
      "Networking|computer networks", "DBMS|database management", "System Design", "UI/UX|ui design|ux design", "Responsive Design", "SEO"],
    tools: ["React|react.js|reactjs", "Angular", "Vue.js|vuejs", "Node.js|nodejs", "Express.js|expressjs", "Next.js|nextjs", "Django", "Flask", "FastAPI", "Spring Boot", ".NET|asp.net", "Bootstrap", "Tailwind CSS|tailwind", "jQuery",
      "React Native", "Flutter", "Android", "iOS", "MySQL", "PostgreSQL|postgres", "MongoDB", "Redis", "Oracle", "Firebase", "AWS|amazon web services", "Azure", "Google Cloud|gcp", "Docker", "Kubernetes", "Jenkins", "Terraform",
      "Git", "GitHub", "GitLab", "Linux", "Jira", "Postman", "Selenium", "Figma", "Power BI", "Tableau", "=Excel|microsoft excel|ms excel|advanced excel", "TensorFlow", "PyTorch", "Pandas", "NumPy", "Scikit-learn|sklearn", "Kafka", "Spark|apache spark|pyspark", "Hadoop", "Salesforce", "SAP"],
    soft: ["Communication|communication skills", "Teamwork|team player|collaboration|collaborative", "Leadership", "Problem Solving|problem-solving", "Critical Thinking", "Analytical Skills|analytical", "Time Management", "Adaptability|adaptable",
      "Creativity|creative", "Attention to Detail|detail-oriented|detail oriented", "Decision Making|decision-making", "Interpersonal Skills|interpersonal", "Organizational Skills|organisational skills", "Self-motivated|self motivated|self-starter", "Presentation Skills", "Negotiation", "Mentoring", "Multitasking", "Ownership", "Agile", "Scrum"],
    education: ["Bachelor's Degree|bachelor|bachelor's|bachelors", "B.Tech|btech", "B.E.", "B.Sc|bsc", "BCA", "Master's Degree|master's|masters|master of", "M.Tech|mtech", "M.Sc|msc", "MCA", "MBA", "PhD|ph.d|doctorate", "Diploma",
      "Computer Science", "Information Technology", "Electronics", "Engineering Degree|degree in engineering"],
    certifications: ["AWS Certified|aws certification", "Azure Certification|azure certified|az-900|az-104|az-204", "Google Cloud Certified", "PMP", "Certified ScrumMaster|csm", "CCNA", "CCNP", "CompTIA Security+|security+", "CISSP",
      "CEH|certified ethical hacker", "ITIL", "Six Sigma", "CFA", "CPA", "ISTQB", "Oracle Certified", "CKA|certified kubernetes administrator"]
  };

  const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const terms = Object.entries(DICTIONARY).flatMap(([category, list]) => list.map((entry) => {
    let names = entry.split("|");
    const label = names[0].replace(/^=/, "");
    if (names[0].startsWith("=")) names = names.slice(1);
    // Custom boundaries so "Java" does not match "JavaScript" and C++ / C# work.
    const source = `(?<![A-Za-z0-9+#])(?:${names.map(escape).join("|")})(?![A-Za-z0-9+#])`;
    return { category, label, source };
  }));

  const normalize = (text) => text.replace(/’/g, "'");
  const has = (term, text) => new RegExp(term.source, "i").test(normalize(text));

  function extract(text) {
    const result = Object.fromEntries(Object.keys(DICTIONARY).map((key) => [key, []]));
    terms.filter((t) => has(t, text)).forEach((t) => result[t.category].push(t.label));
    return result;
  }

  function match(jobKeywords, resumeText) {
    const all = Object.values(jobKeywords).flat();
    const found = (label) => has(terms.find((t) => t.label === label), resumeText);
    const matched = all.filter(found);
    const missing = all.filter((label) => !matched.includes(label));
    return { matched, missing, percent: all.length ? Math.round(matched.length / all.length * 100) : 0 };
  }

  // One pattern for highlighting every keyword in the job text.
  const highlightPattern = () => new RegExp(terms.map((t) => t.source).sort((a, b) => b.length - a.length).join("|"), "gi");

  return { extract, match, highlightPattern, normalize };
})();
