// Add roles in display order. The section and its link appear with the first entry.
(() => {
  const roles = [
    // { title: "Role", company: "Company", period: "Start – End", description: "What you built." },
  ];
  if (!roles.length) return;

  const section = document.querySelector("#experience");
  const entries = section.querySelector(".entries");
  for (const role of roles) {
    const article = document.createElement("article");
    const fields = [
      ["h3", role.title],
      ["span", role.period],
      ["p", role.company],
      ["p", role.description],
    ];
    for (const [tag, text] of fields) {
      if (!text) continue;
      const field = document.createElement(tag);
      field.textContent = text;
      article.append(field);
    }
    entries.append(article);
  }
  section.hidden = false;
  document.querySelector('nav a[href="#experience"]').hidden = false;
})();
