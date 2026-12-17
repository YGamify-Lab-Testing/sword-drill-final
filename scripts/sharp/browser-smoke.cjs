/* Real production worker + source UI integration, with read-only account/navigation fixtures. */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");
const assert = require("node:assert/strict");
const esbuild = require("esbuild");
const { chromium } = require("playwright");

async function main() {
  const repo = process.cwd();
  const js = path.join(repo, "build/static/js");
  const worker = fs
    .readdirSync(js)
    .find(
      (name) =>
        name.endsWith(".js") &&
        fs
          .readFileSync(path.join(js, name), "utf8")
          .includes("Unsupported local worker command."),
    );
  assert.ok(worker, "Build the app first: npm run build");
  const workerUrl = `/static/js/${worker}`;
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "sharp-browser-"));
  await esbuild.build({
    stdin: {
      contents: `import React from 'react';import{createRoot}from'react-dom/client';import SharpChat from './src/features/sharp/components/SharpChat';const root=createRoot(document.getElementById('root'));window.qaUser=id=>root.render(<SharpChat userId={id} userData={{selectedTranslation:'KJV'}} onBack={()=>{}} onNavigate={view=>window.qaView=view} onOpenScripture={verse=>window.qaVerse=verse}/>);window.qaUser('qa-session');`,
      resolveDir: repo,
      loader: "jsx",
    },
    outfile: path.join(temp, "app.js"),
    bundle: true,
    platform: "browser",
    format: "iife",
    define: {
      "process.env.PUBLIC_URL": '""',
      "process.env.NODE_ENV": '"production"',
    },
    plugins: [
      {
        name: "production-worker-url",
        setup(build) {
          build.onLoad({ filter: /useSharp\.js$/ }, (args) => {
            const source = fs.readFileSync(args.path, "utf8");
            const replaced = source.replace(
              /new Worker\(\s*new URL\([^)]*sharp\.worker\.ts[^)]*\),?\s*\)/,
              `new Worker(${JSON.stringify(workerUrl)})`,
            );
            assert.notEqual(
              replaced,
              source,
              "Worker URL fixture must match the actual hook",
            );
            return { contents: replaced, loader: "js" };
          });
        },
      },
    ],
  });
  fs.writeFileSync(
    path.join(temp, "index.html"),
    '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/app.css"></head><body style="margin:0;font-family:system-ui"><div id="root"></div><script src="/app.js"></script></body></html>',
  );
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split("?")[0]);
    const base = url.startsWith("/static/")
      ? path.join(repo, "build")
      : url.startsWith("/bibles/") || url.startsWith("/sharp-corpus/") ||
          url === "/sharp icon.png" ||
          url === "/sharp-offline-sw.js"
        ? path.join(repo, "public")
        : temp;
    const file = path.resolve(base, "." + (url === "/" ? "/index.html" : url));
    if (!file.startsWith(base + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (error, data) => {
      if (error) {
        res.writeHead(404).end();
        return;
      }
      res.setHeader(
        "Content-Type",
        file.endsWith(".js")
          ? "application/javascript"
          : file.endsWith(".css")
            ? "text/css"
            : file.endsWith(".json")
              ? "application/json"
              : "text/html",
      );
      res.end(data);
    });
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser;
  try {
    let serverChromium = {};
    if (process.env.SHARP_CHROMIUM_PACKAGE_ROOT) {
      const { createRequire } = require("node:module");
      const { pathToFileURL } = require("node:url");
      const req = createRequire(path.join(process.env.SHARP_CHROMIUM_PACKAGE_ROOT, "package.json"));
      const mod = await import(pathToFileURL(req.resolve("@sparticuz/chromium")).href);
      const chrome = mod.default || mod;
      serverChromium = { executablePath: await chrome.executablePath(), args: chrome.args };
      console.log("SHARP QA: using pinned server-compatible Chromium");
    }
    browser = await chromium.launch({
      headless: true,
      ...serverChromium,
      ...(process.env.SHARP_CHROMIUM_PATH
        ? { executablePath: process.env.SHARP_CHROMIUM_PATH }
        : {}),
    });
    const context = await browser.newContext({
        viewport: { width: 1280, height: 850 },
      }),
      page = await context.newPage();
    const errors = [],
      requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) =>
      requests.push({ url: r.url(), method: r.method() }),
    );
    await page.goto(origin);
    await page.getByRole("button", { name: /Install KJV pack/ }).click();
    await page
      .getByRole("status")
      .filter({ hasText: "31,102 verses" })
      .waitFor({ timeout: 120000 });
    const question = page.getByLabel("Ask SHARP", { exact: true });
    await question.fill("Who was Moses?");
    await page.getByRole("button", { name: "Send question", exact: true }).click();
    await page.locator(".sharp2-message.assistant").last().waitFor();
    await page.locator(".sharp2-message.assistant").last().locator(".sharp2-reference").filter({hasText:"Exodus 3:10"}).first().waitFor();
    await page
      .locator(".sharp2-reference")
      .filter({ hasText: "Exodus 3:10" })
      .click();
    assert.equal(
      await page.evaluate(() => window.qaVerse.reference),
      "Exodus 3:10",
    );
    assert.equal(await page.evaluate(() => window.qaVerse.translation), "KJV");
    async function ask(text, expected) {
      await question.fill(text);
      await page
        .getByRole("button", { name: "Send question", exact: true })
        .click();
      await page.locator(".sharp2-message.assistant").last().getByText(expected, { exact: false }).first().waitFor();
      await question.waitFor({state:"visible"});
      await page.waitForFunction(()=>!document.querySelector("#sharp2-question")?.disabled);
      console.log("SHARP QA passed: "+text);
    }
    console.log("SHARP QA: Bible installation and reader callback passed");
    const before = requests.length;
    await context.setOffline(true);
    await ask("Explain John 1:1", "John 1:1 speaks of the Word");
    assert.deepEqual(
      requests.slice(before),
      [],
      "Questions must not generate network requests",
    );
    await context.setOffline(false);
    await ask("Corpus morphology John 10:30; G1520", "εν — G1520 — A-NSN");
    await ask("Canon profile Ethiopian", "81 grouped entries");
    await ask("Extra text Jubilees 2:1", "complete history of the creation");
    await ask("Extra text Tobit 1:1", "Tobiel");
    await ask("LXX morphology Jonah 1:1", "λόγος");
    await ask("Manuscript text Sinaiticus; John 1:1", "CNTR MES");
    await ask("Extra text Enoch 44", "another phenomenon");
    await ask("Extra text Enoch 44:1", "No matching entry");
    await ask("Extra text Jubilees 24:1", "Ambiguous duplicate source labels");
    await ask("Corpus morphology Ezekiel 1:1", "OSHB / WLC");
    await ask("Corpus morphology John 5:39", "source alternatives");
    await ask("Corpus morphology Deuteronomy 6:4", "source scribal marks");
    await ask("Historical evidence Black Obelisk", "Jehu");
    await ask("Historical context Numbers 6:25", "Ketef Hinnom");
    await ask("Compare historical dates Black Obelisk; Pilate stone", "First record relative to second: earlier");
    await ask("Historical evidence Atlantis", "coverage limitation");
    await ask("Historical evidence Persia", "Achaemenid Persian Empire");
    await ask("Historical evidence Exodus route", "No coordinates or reconstructed route");
    await ask("Historical evidence Sabbath custom", "Evidence class: biblical testimony");
    await ask("Historical evidence Essenes", "No direct scripture anchors assigned");
    await ask("Compare historical dates Exodus route; Persia", "date not assigned");
    console.log("SHARP QA: historical and manuscript question checks passed");
    await page.getByText("Knowledge Graph explorer", {exact:true}).click();
    await page.getByText("Historical and cultural evidence laboratory",{exact:true}).click();
    await page.getByRole("button",{name:"Run historical evidence audit"}).click();
    await page.getByText("200/200 historical checks passed",{exact:true}).waitFor();
    await page.getByRole("button",{name:"Run 80-case manuscript evidence audit"}).click();
    await page.getByText("80/80 checks passed",{exact:true}).waitFor();
    await page.getByText("Knowledge Graph explorer", {exact:true}).click();
    await page
      .getByText("Knowledge packs, offline use & limitations", { exact: true })
      .click();
    await page
      .getByRole("button", { name: /Load language dictionaries/ })
      .click();
    await page
      .getByRole("button", {
        name: "Language dictionaries loaded",
        exact: true,
      })
      .waitFor();
    await ask("What does G3056 mean?", "G3056");
    assert.ok(
      (await page.locator(".sharp2-response").last().textContent()).includes(
        "\u03bb\u03cc\u03b3\u03bf\u03c2",
      ),
    );
    await page
      .getByRole("button", { name: "Clear memory", exact: true })
      .click();
    await page
      .getByRole("heading", {
        name: "Start with a question. Examine the evidence.",
      })
      .waitFor();
    await question.fill("What did he mean?");
    await page
      .getByRole("button", { name: "Send question", exact: true })
      .click();
    await page
      .getByText("Which person and relationship do you mean? Please name the person.", { exact: false })
      .waitFor();
    await ask("Who was Moses?", "Exodus 3:10");
    await page.evaluate(() => window.qaUser("another-qa-session"));
    await page
      .getByRole("heading", {
        name: "Start with a question. Examine the evidence.",
      })
      .waitFor();
    await page
      .getByRole("button", { name: "Open installed pack", exact: true })
      .click();
    await question.fill("Where was he born?");
    await page
      .getByRole("button", { name: "Send question", exact: true })
      .click();
    await page
      .getByText("Which person do you mean?", { exact: true })
      .waitFor();
    const layouts = [];
    for (const viewport of [
      { width: 390, height: 844 },
      { width: 844, height: 390 },
    ]) {
      await page.setViewportSize(viewport);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      );
      assert.equal(overflow, false);
      layouts.push({ ...viewport, horizontalOverflow: overflow });
    }
    assert.deepEqual(errors, []);
    assert.deepEqual(
      requests.filter((r) => !r.url.startsWith(origin)),
      [],
    );
    const result = {
      productionWorker: workerUrl,
      packSearch: true,
      readerCallback: true,
      offlineQuestionRequests: [],
      realGreekDictionary: true,
      corpusMorphology: true,
      ethiopianCanonIndex: true,
      manuscriptAudit: true,
      clearMemory: true,
      identityReset: true,
      layouts,
      pageErrors: errors,
      externalRequests: [],
    };
    fs.writeFileSync(
      "docs/sharp/browser-results.json",
      JSON.stringify(result, null, 2),
    );
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
