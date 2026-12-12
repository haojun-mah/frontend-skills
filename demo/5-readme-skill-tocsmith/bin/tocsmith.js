#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { generateToc } from '../src/index.js';

const USAGE = `Usage: tocsmith [options] [file]

Generate a Markdown table of contents for a file (reads stdin when omitted).

Options:
  --max-depth <n>        Deepest heading level to include (default: 3)
  --anchor-prefix <str>  Prefix added to every anchor (default: none)
  --write                Replace the TOC block in place
  -h, --help             Show this help
`;

function parseArgs(argv) {
  const options = { maxDepth: 3, anchorPrefix: '', write: false, file: null };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      options.help = true;
    } else if (arg === '--max-depth') {
      options.maxDepth = Number(argv[i += 1]);
    } else if (arg === '--anchor-prefix') {
      options.anchorPrefix = argv[i += 1] ?? '';
    } else if (arg === '--write') {
      options.write = true;
    } else if (arg.startsWith('-')) {
      console.error(`Unknown option: ${arg}\n\n${USAGE}`);
      process.exit(2);
    } else {
      options.file = arg;
    }
  }

  return options;
}

const options = parseArgs(process.argv.slice(2));

if (options.help) {
  console.log(USAGE);
  process.exit(0);
}

const source = options.file
  ? readFileSync(options.file, 'utf8')
  : readFileSync(0, 'utf8');

const toc = generateToc(source, options);

if (options.write) {
  if (!options.file) {
    console.error('--write needs a file argument.');
    process.exit(2);
  }
  const block = `<!-- toc:start -->\n${toc}\n<!-- toc:end -->`;
  const next = /<!-- toc:start -->[\s\S]*?<!-- toc:end -->/.test(source)
    ? source.replace(/<!-- toc:start -->[\s\S]*?<!-- toc:end -->/, block)
    : `${block}\n\n${source}`;
  writeFileSync(options.file, next);
  console.error(`Wrote TOC to ${options.file}`);
} else {
  console.log(toc);
}
