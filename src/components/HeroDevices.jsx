import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import FilmControls from './FilmControls.jsx';
import PhoneFrame from './PhoneFrame.jsx';
import SpearPreview from './SpearPreview.jsx';
import TccosFilm from './TccosFilm.jsx';
import TeaFilm from './TeaFilm.jsx';

gsap.registerPlugin(useGSAP);

// The home page's opening: Spear OS on a desktop, TCC OS on a laptop and Spear Tea OS on a phone,
// standing on the line under the section. They take turns. One plays a scene, rests where it
// stopped, and the next begins, so only one thing on the page is ever moving.
// On small screens there is room for one device at a time, so the turn decides which is shown.

const PRODUCTS = [
  { key: 'spear', title: 'Spear OS', line: 'Runs a hotel and its restaurant in one system, from the booking to the final bill.' },
  { key: 'tccos', title: 'TCC OS', line: 'Runs the staff side of a company that works round the clock: leave, rotas, transport and pay.' },
  { key: 'tea', title: 'Spear Tea OS', line: 'Keeps a running tab for every customer, on the tea shop’s own phone.' },
];
const PAUSE = 0.7; // seconds between one product stopping and the next starting

// Like the phone, both are measured in shares of their own width, so they keep their shape at any size.
function Desktop({ children }) {
  return (
    <span className="block [container-type:inline-size]">
      <span className="relative z-10 block rounded-[1.9cqw] bg-[#111113] p-[1.2cqw] pb-[1.6cqw] shadow-[0_5cqw_9cqw_-5cqw_rgba(15,23,42,0.45),inset_0_0_0_0.15cqw_#3f3f46]">
        <span className="block overflow-hidden rounded-[0.8cqw]">{children}</span>
      </span>
      <span aria-hidden="true" className="mx-auto block h-[7.5cqw] w-[17cqw] bg-gradient-to-b from-[#8b9099] via-[#c9ccd1] to-[#d9dbdf] [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]" />
      <span aria-hidden="true" className="mx-auto block h-[1.1cqw] w-[30cqw] rounded-t-[0.8cqw] bg-gradient-to-b from-[#e4e6e9] to-[#a9adb4]" />
    </span>
  );
}

function Laptop({ children }) {
  return (
    <span className="block [container-type:inline-size]">
      <span className="mx-auto block w-[88cqw] rounded-t-[2.4cqw] bg-[#111113] p-[1.5cqw] pb-[1.8cqw] shadow-[inset_0_0_0_0.2cqw_#3f3f46]">
        <span className="block overflow-hidden rounded-[1cqw]">{children}</span>
      </span>
      <span aria-hidden="true" className="relative block h-[2.6cqw] rounded-b-[2.2cqw] rounded-t-[0.4cqw] bg-gradient-to-b from-[#e4e6e9] via-[#c9ccd1] to-[#8b9099] shadow-[0_3cqw_5cqw_-2.5cqw_rgba(15,23,42,0.5)]">
        <span className="absolute left-1/2 top-0 h-[1cqw] w-[14cqw] -translate-x-1/2 rounded-b-[1cqw] bg-[#9a9ea6]" />
      </span>
    </span>
  );
}

export default function HeroDevices() {
  const scope = useRef(null);
  const stage = useRef(null);
  const bars = useRef([]);
  const next = useRef(null);
  const [turn, setTurn] = useState(0);
  const [arrived, setArrived] = useState(false); // the devices have finished coming in
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ wide: '(min-width: 768px)', motion: '(prefers-reduced-motion: no-preference)' }, (context) => {
        const { wide, motion } = context.conditions;
        setStill(!motion);
        if (!motion) return;
        const from = wide ? [{ y: 120 }, { x: -90, y: 40 }, { x: 90, y: 40 }] : [{ y: 80 }];
        const tl = gsap.timeline({ delay: 0.5, onComplete: () => setArrived(true) });
        (wide ? [0, 1, 2] : [0]).forEach((i) => {
          tl.from(`[data-arrive="${i}"]`, { ...from[i], opacity: 0, duration: 1.1, ease: 'power3.out' }, i ? 0.35 + i * 0.15 : 0);
        });
      });
      return () => mm.revert();
    },
    { scope },
  );

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.2), { threshold: [0, 0.2] });
    observer.observe(stage.current);
    return () => {
      observer.disconnect();
      next.current?.kill();
    };
  }, []);

  const playing = arrived && visible && !paused && !still;
  const draw = (index, p) => bars.current[index] && (bars.current[index].style.transform = `scaleX(${p})`);

  const done = useCallback((index) => {
    draw(index, 1);
    next.current?.kill();
    next.current = gsap.delayedCall(PAUSE, () => {
      const to = (index + 1) % PRODUCTS.length;
      if (to === 0) PRODUCTS.forEach((_, i) => draw(i, 0));
      setTurn(to);
    });
  }, []);
  const jump = (index) => {
    next.current?.kill();
    PRODUCTS.forEach((_, i) => i !== index && draw(i, i < index ? 1 : 0));
    setTurn(index);
    setPaused(false);
  };

  const film = (index) => ({ onProgress: (p) => draw(index, p), onDone: () => done(index) });
  const place = (index) =>
    `transition-opacity duration-500 max-md:col-start-1 max-md:row-start-1 max-md:justify-self-center ${turn === index ? '' : 'max-md:pointer-events-none max-md:opacity-0'}`;

  return (
    <div ref={scope} data-intro role="group" aria-label="Our products at work">
      <div ref={stage} className="mx-auto grid items-end px-4 md:flex md:max-w-[92rem] md:justify-center md:px-8">
        <div className={`relative z-20 w-full max-w-[26rem] md:w-[35%] md:max-w-none ${place(1)}`}>
          <div data-arrive="1">
            <Laptop>
              <TccosFilm bare play={playing && turn === 1} {...film(1)} />
            </Laptop>
          </div>
        </div>
        <div className={`relative z-10 w-full max-w-[26rem] md:-ml-[3%] md:w-[49%] md:max-w-none ${place(0)}`}>
          <div data-arrive="0">
            <Desktop>
              <SpearPreview bare live={playing && turn === 0} {...film(0)} />
            </Desktop>
          </div>
        </div>
        <div className={`relative z-20 w-[9rem] md:ml-[2%] md:w-[13%] ${place(2)}`}>
          <div data-arrive="2">
            <PhoneFrame>
              <TeaFilm live={playing && turn === 2} {...film(2)} />
            </PhoneFrame>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-300 bg-white px-6 pb-6 pt-2 md:px-16">
        <FilmControls named scenes={PRODUCTS} active={turn} paused={paused} still={still} bars={bars} onToggle={() => setPaused((held) => !held)} onJump={jump} />
      </div>
    </div>
  );
}
