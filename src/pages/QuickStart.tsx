import React from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CodeBlock from '@/components/CodeBlock';
import { usePageTitle } from '@/hooks/usePageTitle';

const packages = `sudo apt-get update
sudo apt-get install build-essential cmake pkg-config git python3 python3-pip
sudo apt-get install libx11-dev libxext-dev libfontconfig1-dev libfreetype6-dev`;

const install = `git clone https://github.com/fernkit/fern.git
cd fern
chmod +x install.sh
./install.sh`;

const emscripten = `git clone https://github.com/emscripten-core/emsdk.git
cd emsdk
./emsdk install latest
./emsdk activate latest
source ./emsdk_env.sh`;

const app = `#include <fern/fern.hpp>
using namespace Fern;

void draw() {
    Draw::fill(Colors::White);
    Draw::rect(50, 50, 100, 100, Colors::Forest);
    Draw::circle(300, 100, 50, Colors::Gold);
}

int main() {
    Fern::initialize();

    auto button = Button(ButtonConfig(50, 200, 200, 50, "Click me"));
    button->onClick.connect([=] { button->setLabel("Clicked"); });

    Fern::setDrawCallback(draw);
    Fern::startRenderLoop();
}`;

const link = 'font-medium text-[var(--link)] underline underline-offset-2';

const Step = ({ number, title, children }: { number: number; title: string; children: React.ReactNode }) => (
  <li className="grid gap-4 border-t border-[var(--line)] py-10 sm:grid-cols-[3rem_minmax(0,1fr)]">
    <span className="site-title !text-[28px] !leading-7 !text-[var(--link)]" aria-hidden>
      {number}
    </span>
    <div className="min-w-0 space-y-5 leading-relaxed">
      <h2 className="text-xl font-semibold leading-7 text-[var(--ink)]">{title}</h2>
      {children}
    </div>
  </li>
);

const QuickStart = () => {
  usePageTitle('Quick Start');

  return (
    <div className="site flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-3xl flex-grow px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="site-title">Quick Start</h1>
        <p className="mb-12 mt-4 text-lg leading-relaxed">
          Install Fern on Linux, then build and run a first app. The commands here are for Ubuntu and Debian.{' '}
          <Link to="/docs/getting-started" className={link}>Getting Started</Link> has the ones for Fedora and Arch.
        </p>

        <ol>
          <Step number={1} title="Install the packages Fern needs">
            <p>
              Fern is built with CMake and a C++17 compiler, such as GCC 7 or Clang 6 and later. On Linux it also
              needs the X11, fontconfig and FreeType development packages.
            </p>
            <CodeBlock code={packages} language="bash" />
          </Step>

          <Step number={2} title="Install Fern">
            <p>
              The script builds the library and installs the <code className="text-[15px]">fern</code> command and
              the editor language server. The language server needs Node.js 16 or later. If Node.js is missing, the
              script installs it using sudo.
            </p>
            <CodeBlock code={install} language="bash" />
            <p>Check that it worked.</p>
            <CodeBlock code="fern --help" language="bash" />
          </Step>

          <Step number={3} title="Write an app">
            <p>
              Save this as <code className="text-[15px]">my_app.cpp</code>. The draw function runs on every frame,
              and Fern draws the widgets on top of it.
            </p>
            <CodeBlock code={app} fileName="my_app.cpp" />
          </Step>

          <Step number={4} title="Run it">
            <CodeBlock code="fern fire my_app.cpp -p linux" language="bash" />
            <p>
              To run the same app in a browser, install Emscripten first. It compiles C++ to WebAssembly, and it is
              only needed for web builds.
            </p>
            <CodeBlock code={emscripten} language="bash" />
            <CodeBlock code="fern fire my_app.cpp -p web" language="bash" />
          </Step>
        </ol>

        <div className="border-t border-[var(--line)] pt-10 leading-relaxed">
          <h2 className="text-xl font-semibold text-[var(--ink)]">Next</h2>
          <p className="mt-4">
            The <Link to="/docs/examples/basic" className={link}>basic examples</Link> cover text, shapes, input and
            layout. The <Link to="/docs" className={link}>documentation</Link> describes each widget. Questions and
            bug reports are welcome on{' '}
            <a href="https://github.com/fernkit/fern/issues" className={link}>GitHub</a>.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default QuickStart;
