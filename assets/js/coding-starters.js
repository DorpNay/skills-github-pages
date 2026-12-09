(() => {
  'use strict';
  const templates = [
    { id:'static-web', version:'1.0.0', label:{ru:'Статический сайт',en:'Static website'}, files:[
      {path:'README.md',content:'# Static website\n\nA small dependency-free HTML, CSS and JavaScript starter. No build step or remote assets are required.\n\nOpen index.html in a browser to inspect the page. aCodingi edits files locally but does not execute project code.\n'},
      {path:'index.html',content:'<!doctype html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <meta name="description" content="A small static website">\n  <title>Static website</title>\n  <link rel="stylesheet" href="src/styles.css">\n  <script type="module" src="src/main.js"></script>\n</head>\n<body>\n  <main>\n    <h1>Static website starter</h1>\n    <p id="status">Ready.</p>\n  </main>\n</body>\n</html>\n'},
      {path:'src/main.js',content:'const status = document.querySelector("#status");\nif (status) status.textContent = "Edit src/main.js to get started.";\n'},
      {path:'src/styles.css',content:':root { color-scheme: light dark; font-family: system-ui, sans-serif; }\nbody { margin: 0; min-height: 100vh; display: grid; place-items: center; }\nmain { width: min(42rem, calc(100% - 2rem)); padding: 2rem; }\n'},
      {path:'tests/manual-checklist.md',content:'# Manual checks\n\n- [ ] Page has a meaningful title and description.\n- [ ] Layout works at narrow and wide viewport sizes.\n- [ ] Keyboard focus is visible and all controls are reachable.\n- [ ] No remote assets or credentials are required.\n'}
    ]},
    { id:'python-stdlib', version:'1.0.0', label:{ru:'Python · стандартная библиотека',en:'Python · standard library'}, files:[
      {path:'README.md',content:'# Python standard-library starter\n\nRequires Python 3.11 or newer. No third-party packages are declared.\n\nRun: PYTHONPATH=src python -m app\nTests: PYTHONPATH=src python -m unittest discover -s tests\n\naCodingi provides local editing and review; it does not run these commands.\n'},
      {path:'pyproject.toml',content:'[project]\nname = "alandi-python-starter"\nversion = "0.1.0"\ndescription = "A standard-library Python starter"\nrequires-python = ">=3.11"\ndependencies = []\n'},
      {path:'src/app.py',content:'def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\n\ndef main() -> None:\n    print(greet("world"))\n\n\nif __name__ == "__main__":\n    main()\n'},
      {path:'tests/test_app.py',content:'import unittest\n\nfrom app import greet\n\n\nclass GreetTests(unittest.TestCase):\n    def test_greet_uses_the_supplied_name(self):\n        self.assertEqual(greet("aLandi"), "Hello, aLandi!")\n\n\nif __name__ == "__main__":\n    unittest.main()\n'}
    ]},
    { id:'go-stdlib', version:'1.0.0', label:{ru:'Go · стандартная библиотека',en:'Go · standard library'}, files:[
      {path:'README.md',content:'# Go standard-library starter\n\nRequires Go 1.23 or newer. The module uses only the Go standard library.\n\nRun: go run .\nTests: go test ./...\n\naCodingi provides local editing and review; it does not run these commands.\n'},
      {path:'go.mod',content:'module example.invalid/alandi/starter\n\ngo 1.23\n'},
      {path:'main.go',content:'package main\n\nimport "fmt"\n\nfunc greet(name string) string {\n    return "Hello, " + name + "!"\n}\n\nfunc main() {\n    fmt.Println(greet("world"))\n}\n'},
      {path:'main_test.go',content:'package main\n\nimport "testing"\n\nfunc TestGreet(t *testing.T) {\n    if got := greet("aLandi"); got != "Hello, aLandi!" {\n        t.Fatalf("greet() = %q", got)\n    }\n}\n'}
    ]}
  ];
  const clone = template => ({ ...template, label: { ...template.label }, files: template.files.map(file => ({ ...file })) });
  window.AlandiCodingStarters = Object.freeze({
    list: () => templates.map(({ id, version, label, files }) => ({ id, version, label: { ...label }, fileCount: files.length })),
    get: id => { const template = templates.find(item => item.id === id); return template ? clone(template) : null; }
  });
})();
