import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { BUTTON_DARK, BUTTON_LIGHT, ExternalLink, LABEL, ModuleList, Phone, Screen, Stage, TEXT_LINK } from '../components/ProductBits.jsx';
import SpearPreview from '../components/SpearPreview.jsx';
import TccosFilm from '../components/TccosFilm.jsx';
import TccosWorkflows from '../components/TccosWorkflows.jsx';
import ModuleMap from '../components/ModuleMap.jsx';
import { COMPANY, PRODUCTS, productBySlug } from '../company.js';

const FRAME = 'max-w-screen-2xl mx-auto w-full border-l border-r border-gray-300 bg-white';
const DOTS = 'bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]';

// One page per product on the company site. The product's own site has the sales pitch;
// this page says what it is, where it stands and who makes it.
export default function ProductPage({ slug }) {
  const product = productBySlug(slug);
  const others = PRODUCTS.filter((entry) => entry.slug !== slug);
  const dates = product.milestones.filter((step) => step.when);
  const phones = product.shots.length > 0 && product.shots[0].height > product.shots[0].width;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-gray-50 font-sans text-black antialiased selection:bg-black selection:text-white">
      <Navbar />
      <main className="flex-grow pt-20">
        <section aria-labelledby="product-title" className={`${FRAME} grid grid-cols-1 lg:grid-cols-2`}>
          <div className="flex flex-col gap-6 border-b border-gray-300 p-6 md:p-16 lg:border-b-0 lg:border-r">
            <p className={LABEL}>
              <Link to="/#products" className="underline decoration-gray-300 underline-offset-4 hover:decoration-black">
                Products
              </Link>{' '}
              · {product.industry} · Made by {COMPANY.name}
            </p>
            <Stage product={product} />
            <h1 id="product-title" className="text-5xl font-extrabold tracking-tighter md:text-7xl">
              {product.name}
            </h1>
            <p className="text-2xl font-semibold leading-snug tracking-tight md:text-3xl">{product.line}</p>
            <p className="max-w-xl text-gray-600 md:text-lg">{product.summary}</p>
            <p className="flex flex-col gap-3 pt-2 sm:flex-row">
              {product.app ? (
                <ExternalLink className={BUTTON_DARK} href={product.app}>
                  Open the app
                </ExternalLink>
              ) : null}
              {product.site ? (
                <ExternalLink className={product.app ? BUTTON_LIGHT : BUTTON_DARK} href={product.site}>
                  {product.siteLabel}
                </ExternalLink>
              ) : null}
              {product.demo ? (
                <Link className={BUTTON_DARK} to={product.demo}>
                  Try the demo
                </Link>
              ) : null}
              {product.preview === 'tccos' ? (
                <a className={BUTTON_LIGHT} href="#films">
                  Watch six jobs done <span aria-hidden="true">&nbsp;↓</span>
                </a>
              ) : null}
            </p>
          </div>
          <div className={`flex items-end justify-center gap-4 overflow-hidden px-6 pt-10 md:px-12 ${phones ? '' : 'items-center pb-10'} ${DOTS}`}>
            {product.preview === 'spear' ? (
              <SpearPreview className="max-w-3xl" />
            ) : product.preview === 'tccos' ? (
              <TccosFilm className="max-w-3xl" />
            ) : phones ? (
              product.shots.map((shot, index) => (
                <Phone key={shot.src} shot={shot} eager className={index === 1 ? 'relative z-10 w-[48%] max-w-[230px] md:mb-12 md:w-1/3' : `w-[40%] max-w-[230px] -mb-6 md:mx-0 md:w-1/3 ${index ? '-ml-[15%]' : '-mr-[15%]'}`} />
              ))
            ) : (
              <Screen shot={product.shots[0]} />
            )}
          </div>
        </section>

        <div aria-hidden="true" className="h-16 w-full border-b border-t border-gray-300 bg-gray-50" />

        {product.preview === 'tccos' ? (
          <>
            <TccosWorkflows frameClass={FRAME} />
            <div aria-hidden="true" className="h-16 w-full border-b border-t border-gray-300 bg-gray-50" />
          </>
        ) : null}

        {product.modules.some((module) => module.group) ? (
          <ModuleMap product={product} frame={FRAME} />
        ) : product.modules.length > 12 && product.modules.every((module) => module.status === 'built') ? (
          <section aria-labelledby="does-title" className={FRAME}>
            <div className="grid gap-x-16 gap-y-6 p-6 md:p-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-end">
              <h2 id="does-title" className="text-4xl font-bold tracking-tight md:text-5xl">
                What it does
              </h2>
              <p className="max-w-md text-gray-600 md:text-lg">{product.modules.length} parts, all built, all sharing one set of staff records.</p>
            </div>
            <ModuleList modules={product.modules} wide />
          </section>
        ) : (
          <section aria-labelledby="does-title" className={`${FRAME} grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]`}>
            <div className="border-b border-gray-300 p-6 md:border-b-0 md:border-r md:p-16">
              <h2 id="does-title" className="text-4xl font-bold tracking-tight md:text-5xl">
                What it does
              </h2>
            </div>
            <div className="p-6 md:p-16">
              <ModuleList modules={product.modules} />
            </div>
          </section>
        )}

        <div aria-hidden="true" className="h-16 w-full border-b border-t border-gray-300 bg-gray-50" />

        <section aria-labelledby="facts-title" className={FRAME}>
          <h2 id="facts-title" className="border-b border-gray-300 p-6 text-4xl font-bold tracking-tight md:p-16 md:text-5xl">
            Where it stands
          </h2>
          <dl className={`grid grid-cols-1 ${dates.length ? 'md:grid-cols-3' : 'md:grid-cols-2'}`}>
            <div className="border-b border-gray-300 p-6 md:border-b-0 md:border-r md:p-12">
              <dt className={LABEL}>Who it’s for</dt>
              <dd className="mt-3 text-lg">{product.audience}</dd>
            </div>
            <div className={`p-6 md:p-12 ${dates.length ? 'border-b border-gray-300 md:border-b-0 md:border-r' : ''}`}>
              <dt className={LABEL}>How it’s paid for</dt>
              <dd className="mt-3 text-lg">
                {product.pricing ?? (
                  <Link to="/#contact" className="underline decoration-gray-300 underline-offset-4 hover:decoration-black">
                    Get in touch and we’ll talk through pricing
                  </Link>
                )}
              </dd>
            </div>
            {dates.length ? (
              <div className={`p-6 md:p-12 ${DOTS}`}>
                <dt className={LABEL}>Dates</dt>
                <dd className="mt-3">
                  <ol className="space-y-2">
                    {dates.map((step) => (
                      <li key={step.what} className="flex flex-wrap justify-between gap-x-4 border-b border-gray-300 pb-2 last:border-b-0">
                        <span>{step.what}</span>
                        <span className="font-mono text-sm">{step.when}</span>
                      </li>
                    ))}
                  </ol>
                </dd>
              </div>
            ) : null}
          </dl>
        </section>

        <div aria-hidden="true" className="h-16 w-full border-b border-t border-gray-300 bg-gray-50" />

        <section aria-label="Who makes it" className={`${FRAME} flex flex-col gap-6 p-6 md:flex-row md:items-center md:justify-between md:p-16`}>
          <p className="max-w-2xl text-gray-600 md:text-lg">
            {product.name} is designed, built, hosted and supported by {COMPANY.name}, and the code is ours.
          </p>
          <p className="flex flex-wrap gap-x-8 gap-y-3">
            <Link className={TEXT_LINK} to="/#company">
              Meet the team →
            </Link>
            {others.map((other) => (
              <Link key={other.slug} className={TEXT_LINK} to={other.path}>
                {other.name} →
              </Link>
            ))}
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
