import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createDemo } from "../src/data/demoData.js";
import { existsSync } from "node:fs";

if (existsSync("checks/rendered/capture-metadata.json")) {
  throw new Error(
    "Final browser DOM captures exist. Use capture-browser.mjs; do not replace them with SSR output.",
  );
}

const server = await createServer({
  server: { middlewareMode: true },
  appType: "custom",
});
try {
  const { default: App } = await server.ssrLoadModule("/src/App.jsx");
  const { CampaignProvider } = await server.ssrLoadModule(
    "/src/state/CampaignProvider.jsx",
  );
  const shell = await readFile("dist/index.html", "utf8");
  await mkdir("checks/rendered", { recursive: true });
  const result = [];
  for (const [page, route, scenario] of [
    ["index", "/", "campaign-draft"],
    ["review", "/review", "review-pending"],
    ["scheduling", "/scheduling", "schedule-conflicts"],
  ]) {
    const markup = renderToStaticMarkup(
      React.createElement(
        CampaignProvider,
        { initialState: createDemo(scenario) },
        React.createElement(App, { initialRoute: route }),
      ),
    );
    const document = shell.replace(
      '<div id="root"></div>',
      `<div id="root">${markup}</div>`,
    );
    await writeFile(`checks/rendered/${page}.html`, document);
    const checks = {
      page,
      route,
      scenario,
      method: "React server rendering; not a browser DOM capture",
      h1Count: (markup.match(/<h1[ >]/g) || []).length,
      landmarks: ["header", "nav", "main", "footer"].every((tag) =>
        markup.includes(`<${tag}`),
      ),
      fakeHashLinks: markup.includes('href="#"'),
      characters: document.length,
    };
    if (checks.h1Count !== 1 || !checks.landmarks || checks.fakeHashLinks)
      throw new Error(JSON.stringify(checks));
    result.push(checks);
  }
  await writeFile(
    "checks/render-checks.json",
    JSON.stringify(result, null, 2) + "\n",
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await server.close();
}
