// Injects the shared nav + footer on every page. Reads data-page attribute
// from <body> to mark the current link. Keeps the 7-page structure consistent.
(function () {
  const NAV_ITEMS = [
    { id: 'home',       href: 'index.html',         label: 'Home' },
    { id: 'science',    href: 'science.html',       label: 'Science' },
    { id: 'program',    href: 'program.html',       label: 'Program' },
    { id: 'results',    href: 'results.html',       label: 'Results' },
    { id: 'ongoing',    href: 'ongoing.html',       label: 'Ongoing Work' },
    { id: 'literature', href: 'literature.html',    label: 'Literature' },
    { id: 'data',       href: 'data-resources.html',label: 'Data & Resources' },
  ];

  const current = document.body.dataset.page || '';

  // NAV
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Primary');
  nav.innerHTML = `
    <a href="index.html" class="nav-brand">
      <span class="nav-brand-mark" aria-hidden="true"></span>
      <span>[Program / Code Name]</span>
    </a>
    <ul class="nav-links">
      ${NAV_ITEMS.map(it => `<li><a href="${it.href}" class="${it.id === current ? 'current' : ''}">${it.label}</a></li>`).join('')}
    </ul>
  `;
  document.body.insertBefore(nav, document.body.firstChild);

  // FOOTER
  const footer = document.createElement('footer');
  footer.className = 'foot';
  footer.innerHTML = `
    <div class="foot-grid">
      <div class="foot-col">
        <h4>[Program / Code Name]</h4>
        <p class="body" style="max-width:360px">
          [Short program description — one paragraph. Placeholder; replace with approved copy from your work device.]
        </p>
      </div>
      <div class="foot-col">
        <h4>Sections</h4>
        <ul>
          <li><a href="science.html">Science</a></li>
          <li><a href="program.html">Program</a></li>
          <li><a href="results.html">Results</a></li>
          <li><a href="ongoing.html">Ongoing Work</a></li>
        </ul>
      </div>
      <div class="foot-col">
        <h4>Resources</h4>
        <ul>
          <li><a href="literature.html">Literature</a></li>
          <li><a href="data-resources.html">Data & Resources</a></li>
          <li><a href="#">[SharePoint root ↗]</a></li>
        </ul>
      </div>
      <div class="foot-col">
        <h4>Team Contacts</h4>
        <ul>
          <li><a href="mailto:[lead@company.example]">[Program Lead · email]</a></li>
          <li><a href="mailto:[coi@company.example]">[Co-Investigator · email]</a></li>
          <li><a href="#">[Location / Business Unit]</a></li>
        </ul>
      </div>
    </div>
    <div class="foot-bottom">
      <div class="foot-mark"><em>[Program]</em></div>
      <div class="foot-meta">
        © 2026 [Company]<br/>
        Internal · For program members under NDA
      </div>
    </div>
  `;
  document.body.appendChild(footer);
})();
