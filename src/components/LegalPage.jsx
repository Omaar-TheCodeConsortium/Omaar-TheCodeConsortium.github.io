import { useEffect } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { COMPANY } from '../company.js';

// The Privacy Policy and the Terms share this layout. Sections are numbered in the order given.
export default function LegalPage({ title, updated, sections, contactTitle, contactText }) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 font-sans text-black antialiased selection:bg-black selection:text-white">
      <Navbar />
      <main className="mx-auto w-full max-w-screen-2xl flex-grow border-l border-r border-gray-300 bg-white px-6 pb-32 pt-24 sm:px-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-16 border-b border-gray-200 pb-12 pt-12 text-center">
            <h1 className="mb-6 text-5xl font-bold tracking-tight md:text-6xl">{title}</h1>
            <p className="font-mono text-xs uppercase tracking-widest text-gray-500">Last updated: {updated}</p>
          </div>
          <div className="space-y-12 leading-relaxed text-gray-600">
            {sections.map((section, index) => (
              <section key={section.title} className="space-y-4">
                <h2 className="text-2xl font-bold tracking-tight text-black md:text-3xl">
                  {index + 1}. {section.title}
                </h2>
                {section.text.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </section>
            ))}
            <section className="space-y-4 border-t border-gray-200 pt-6">
              <h2 className="text-lg font-bold tracking-tight text-black">{contactTitle}</h2>
              <p>{contactText}</p>
              <p>
                <a className="font-semibold text-black underline underline-offset-4" href={`mailto:${COMPANY.email}`}>
                  {COMPANY.email}
                </a>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
