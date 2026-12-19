import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    assert(
      !/^(references|docs|\.env.*|\.git|node_modules)$/i.test(entry.name),
      `Private build entry: ${file}`,
    );
    assert(!/\.(pdf|py|tsx?|md)$/i.test(entry.name), `Unexpected build file: ${file}`);
    if (entry.isDirectory()) await inspect(file);
    else if (/\.(js|css|html)$/.test(entry.name)) {
      const content = await readFile(file, 'utf8');
      assert(
        !/Frontend Developer Technical Test|references\/component|Home - Scroll\.png|references\/\.audit/.test(
          content,
        ),
        `Reference content found: ${file}`,
      );
      assert(
        !/ui-fixture=|ILUSTRASI UJI|Menjelajahi Ruang Publik|Pratinjau UI|Network test|Deterministic intercepted summary|Detail network test|Local reply test|Memory only test/.test(
          content,
        ),
        `Development fixture leaked into production: ${file}`,
      );
    }
  }
}

await inspect('dist');
console.log(
  'Build privacy check passed: no reference documents, source files, or environment files in dist.',
);
