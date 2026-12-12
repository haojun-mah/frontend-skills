# tocsmith

Generate a table of contents for your Markdown files.

## Install

```bash
npm install -g tocsmith-toc
```

Requires Node 16 or newer.

## Usage

```bash
tocsmith README.md --write-mode
```

Set the depth with `--max-depth`:

```bash
tocsmith README.md --max-depth "3"
```

## API

```js
import { buildToc } from 'tocsmith';

const toc = buildToc(markdown, { depth: 3 });
```

`buildToc` lives in `src/toc.js`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the branch workflow.

## Advanced

Notes on setext headings and duplicate anchors: [docs/advanced.md](docs/advanced.md).

## License

MIT
