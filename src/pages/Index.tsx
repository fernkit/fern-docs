import React from 'react';
import { Link } from 'react-router-dom';
import { Github } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CodeBlock from '@/components/CodeBlock';
import { usePageTitle } from '@/hooks/usePageTitle';
import exampleSource from '../../demo/main.cpp?raw';
import '../landing.css';

/** In the order that demo/widgets.cpp draws them. */
const widgets = [
  { name: 'Text', path: 'text' },
  { name: 'Text Input', path: 'text-input' },
  { name: 'Button', path: 'button' },
  { name: 'Dropdown', path: 'dropdown' },
  { name: 'Slider', path: 'slider' },
  { name: 'Progress Bar', path: 'progress-bar' },
  { name: 'Circular Indicator', path: 'circular-indicator' },
  { name: 'Radio Button', path: 'radio-button' },
];

const tools = [
  { name: 'fern', language: 'C++', text: 'The UI framework.' },
  { name: 'terra', language: 'Python', text: 'The command line tool for managing projects.' },
  { name: 'gleeb', language: 'TypeScript', text: 'A language server, so editors understand Fern.' },
  { name: 'flare', language: 'C++', text: 'Starter templates for new projects.' },
  { name: 'conduit', language: 'C++', text: 'A socket client for simple networking.' },
];

const example = exampleSource.trim();

const install = `git clone https://github.com/fernkit/fern.git
cd fern && ./install.sh
fern fire main.cpp -p web`;

const Index = () => {
  usePageTitle();

  return (
    <div className="landing">
      <Navbar dark />

      <main>
        {/* The forest is demo/forest.cpp, compiled to WebAssembly by demo/build.sh. */}
        <section className="landing-hero">
          <iframe src="/demo/forest.html" title="A forest drawn by Fern, with controls for the wind" />
          <div className="landing-container landing-hero-text">
            <h1>A C++ UI framework that draws every pixel itself</h1>
            <p>
              Even this forest. It is a C++ program running in your browser, and Fern draws every leaf, the
              slider and the button.
            </p>
            <div className="landing-actions">
              <Link to="/quick-start" className="pixel-button pixel-button-primary">Build your first app</Link>
              <a href="https://github.com/fernkit/fern" className="pixel-button">
                <Github size={18} aria-hidden />
                GitHub
              </a>
            </div>
          </div>
        </section>

        <section className="landing-container landing-section">
          <h2>A whole app in {example.split('\n').length} lines</h2>
          <p className="landing-lead">
            There is no markup and no stylesheet. You place the widgets, connect their signals and draw the rest.
          </p>
          {/* The code shown is the file that the program beside it is built from. */}
          <div className="landing-example">
            <CodeBlock code={example} fileName="main.cpp" />
            <div className="landing-screen">
              <p>Running</p>
              <iframe src="/demo/main.html" title="The app from main.cpp" loading="lazy" />
            </div>
          </div>
        </section>

        <section className="landing-container landing-section">
          <h2>Widgets that work together</h2>
          <p className="landing-lead">
            These are live. Type in the text input, or switch the radio button to manual and drag the slider.
          </p>
          <div className="landing-widgets">
            <iframe src="/demo/widgets.html" title="Eight Fern widgets" loading="lazy" />
            <ul>
              {widgets.map((widget) => (
                <li key={widget.path}>
                  <Link to={`/docs/widgets/${widget.path}`}>{widget.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="landing-tools">
          <div className="landing-container">
            <h2>Meet the kit</h2>
            <p className="landing-lead">
              FernKit is Fern and four small tools that grew around it. They are early releases with rough edges,
              built to learn how interfaces work underneath.
            </p>
          </div>
          <ul className="landing-container">
            {tools.map((tool) => (
              <li key={tool.name}>
                <a href={`https://github.com/fernkit/${tool.name}`}>
                  <img src={`/logo/${tool.name}.png`} alt="" width={256} height={256} className={`tool-${tool.name}`} />
                  <span className="tool-name">{tool.name}</span>
                  <span className="tool-text">{tool.text}</span>
                  <span className="tool-language">{tool.language}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="landing-container landing-section landing-start">
          <div>
            <h2>Plant one</h2>
            <p className="landing-lead">
              Install Fern on Linux and run an app in the browser. The <Link to="/quick-start">Quick Start</Link> has
              every step, and the <Link to="/docs">documentation</Link> covers each widget.
            </p>
          </div>
          <CodeBlock code={install} language="bash" fileName="Terminal" />
        </section>
      </main>

      <Footer dark />
    </div>
  );
};

export default Index;
