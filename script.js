const jobsEl = document.getElementById("jobs");
const filterBar = document.getElementById("filter-bar");
const filterTagsEl = document.getElementById("filter-tags");
const clearBtn = document.getElementById("clear");

let jobs = [];
let filters = [];

let contract = "";
const contractBtns = document.querySelectorAll(".contract-btn");

// Bir vakansiyanın bütün teqləri: role, level, languages, tools
const getTags = (job) => [job.role, job.level, ...job.languages, ...job.tools];


const matches = (job) => {
  const tags = getTags(job);
  const tagsOk = filters.every((f) => tags.includes(f));
  const contractOk = !contract || job.contract === contract;
  return tagsOk && contractOk;
};

function renderJob(job) {
  const badges = [
    job.new ? '<span class="badge new">New!</span>' : "",
    job.featured ? '<span class="badge featured">Featured</span>' : "",
  ].join("");

  const tags = getTags(job)
    .map((t) => `<li><button class="tag" type="button" data-tag="${t}">${t}</button></li>`)
    .join("");

  return `
    <li class="job ${job.featured ? "featured" : ""}">
      <div class="info">
        <img class="logo" src="${job.logo}" alt="${job.company} logo">
        <div>
          <div class="company-row">
            <span class="company">${job.company}</span>${badges}
          </div>
          <a class="position" href="#">${job.position}</a>
          <ul class="meta">
            <li>${job.postedAt}</li>
            <li>${job.contract}</li>
            <li>${job.location}</li>
          </ul>
        </div>
      </div>
      <ul class="tags" aria-label="Job categories">${tags}</ul>
    </li>`;
}

function render() {
  // Filtr paneli
  filterBar.hidden = filters.length === 0;
  filterTagsEl.innerHTML = filters
    .map(
      (f) => `
      <li>
        <span>${f}</span>
        <button type="button" data-remove="${f}" aria-label="Remove filter ${f}"></button>
      </li>`
    )
    .join("");

  // Vakansiyalar
  const visible = jobs.filter(matches);
  jobsEl.innerHTML = visible.length
    ? visible.map(renderJob).join("")
    : '<li class="empty">No jobs match these filters.</li>';
}

// Teqə klik → filtr əlavə et
jobsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-tag]");
  if (!btn) return;
  const tag = btn.dataset.tag;
  if (!filters.includes(tag)) {
    filters.push(tag);
    render();
  }
});

// Filtri sil
filterTagsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-remove]");
  if (!btn) return;
  filters = filters.filter((f) => f !== btn.dataset.remove);
  render();
});

// Hamısını təmizlə
clearBtn.addEventListener("click", () => {
  filters = [];
  render();
});

// Müqavilə növü
contractBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    contract = btn.dataset.contract;
    contractBtns.forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn))
    );
    render();
  });
});

// Data yüklə
fetch("./data.json")
  .then((res) => res.json())
  .then((data) => {
    jobs = data;
    render();
  })
  .catch(() => {
    jobsEl.innerHTML =
      '<li class="empty">Could not load data.json. Open the project with Live Server.</li>';
  });
