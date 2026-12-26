import source from '../../demo/examples.cpp?raw';

export interface Example {
  code: string;
  height: number;
}

/** The live examples, by documentation page. The code shown is the code that runs. */
export const examples = new Map<string, Example>(
  [...source.matchAll(/\{"([\w/-]+)", (\w+)\},/g)].map(([, page, name]) => {
    const start = source.indexOf(`void ${name}() {`);
    const body = source.slice(source.indexOf('\n', start), source.indexOf('\n}\n', start) + 2);
    return [
      page,
      {
        code: `#include <fern/fern.hpp>\nusing namespace Fern;\n\nint main() {${body}`,
        height: Number(/initialize\(320, (\d+)\)/.exec(body)?.[1]),
      },
    ];
  }),
);
