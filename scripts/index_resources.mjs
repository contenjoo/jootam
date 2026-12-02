import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import * as pagefind from "pagefind";

const directory = process.argv[2];
const resources = JSON.parse(await readFile(join(directory, "catalog.json"), "utf8"));

// Add another SPDX identifier after reviewing the terms for the linked activity.
const reviewedLicenses = new Set(["MIT", "Apache-2.0"]);

function publicLink(value) {
  const url = new URL(value);
  return url.protocol === "https:" && !url.username && !url.password;
}

function check(result) {
  if (result.errors.length) throw new Error(result.errors.join("\n"));
  return result;
}

try {
  const { index } = check(await pagefind.createIndex());
  const urls = new Set();
  for (const { title, description, keywords, url, licenseId, license, licenseUrl } of resources) {
    if (![title, description, license].every(value => typeof value === "string" && value.trim()) ||
        !Array.isArray(keywords) || !keywords.every(value => typeof value === "string") ||
        !publicLink(url) || !publicLink(licenseUrl)) {
      throw new Error("Check the resource metadata and HTTPS links for " + title);
    }
    if (!reviewedLicenses.has(licenseId) || !license.endsWith(licenseId)) {
      throw new Error("Check the commercial-use license and its display label for " + title);
    }
    if (urls.has(url)) throw new Error("Duplicate resource URL: " + url);
    urls.add(url);
    check(await index.addCustomRecord({
      language: "ko",
      url,
      content: [title, description, ...keywords].join(" "),
      meta: { title, url },
    }));
  }

  // Our catalogue uses its own UI. Ship only the JS search API, its worker,
  // WebAssembly and index data from the pinned Pagefind package.
  const { files } = check(await index.getFiles());
  const apiFiles = new Set(["pagefind.js", "pagefind-worker.js", "pagefind-entry.json"]);
  for (const file of files) {
    if (!apiFiles.has(file.path) && !/\.(pf_[a-z]+|pagefind)$/.test(file.path)) continue;
    const dest = join(directory, "pagefind", file.path);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, file.content);
  }
  console.log(`Indexed ${resources.length} classroom resources with Pagefind.`);
} finally {
  await pagefind.close();
}
