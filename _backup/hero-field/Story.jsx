import { useEffect, useRef } from 'react';
import { FEATURES, FORMULA, ORBIT, SHELF, STORE } from '../data/product.js';
import { createFilm, frameAt } from '../story/film.js';
import { SCREENS, mix, ramp, seg, toProgress, toTime } from '../story/timeline.js';
import Icon from './Icon.jsx';
import Sprig from './Sprig.jsx';

const at = (t) => ({ top: `calc((100% - 100vh) * ${toProgress(t)})` });
const easeOut = (x) => 1 - (1 - x) ** 3;

// A word that rises from behind a line. Story moves the inner span.
const Word = ({ children, as: Tag = 'span' }) => <span className="word"><Tag>{children}</Tag></span>;

// One pinned screen, scrubbed by scroll. See story/timeline.js for the clock.
export default function Story() {
  const section = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const root = section.current;
    const el = Object.fromEntries([...root.querySelectorAll('[data-k]')].map((n) => [n.dataset.k, n]));
    const all = (q) => [...root.querySelectorAll(q)];
    const chips = all('.names li');
    const nutrients = all('.ring li');
    const cards = all('.features li').map((li) => ({ li, bg: li.firstElementChild, text: li.lastElementChild }));
    const words = all('.twist .word > *');
    const floaters = all('.floaters > img:not(.jar)');
    const nav = document.querySelector('.nav');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const film = createFilm(canvas.current);
    let turning = 0;

    const show = (node, opacity, transform = '') => {
      node.style.opacity = opacity;
      node.style.visibility = opacity > 0.004 ? 'visible' : 'hidden';
      node.style.transform = transform;
    };

    function paint(t, time, resting) {
      const w = innerWidth;
      const h = root.firstElementChild.clientHeight;
      const phone = w / h < 0.95;

      // Hero. The mist-coloured hill rises over it with the scroll.
      const leave = ramp(t, 0.5, 1.45);
      show(el.hero, t < 1.45 ? 1 : 0);
      if (t < 1.45) {
        el.copy.style.transform = `translateY(${leave * h * 0.1}px)`;
        el.copy.style.opacity = 1 - leave * 0.75;
        el.bottle.style.transform = `translateY(${leave * h * 0.02}px) rotate(${calm ? 0 : Math.sin(time * 0.7) * 0.7}deg)`;
        floaters.forEach((f, i) => {
          const drift = calm ? 0 : Math.sin(time * 0.9 + i * 2.1);
          f.style.transform = `translate(-50%, -50%) translateY(${drift * 9}px) rotate(${[-8, 58, 80][i] + drift * 5}deg)`;
        });
      }
      const hill = ramp(t, 0.5, 1.45);
      show(el.hill, t > 0.5 && t < 10.38 ? 1 : 0, `translateY(${(1 - hill) * h * 1.04}px)`);
      const bend = 15 * (1 - hill ** 3);
      el.hill.style.borderRadius = `50% 50% 0 0 / ${bend}vh ${bend}vh 0 0`;

      // Nine names pop up clockwise, then spiral into one capsule
      show(el.shelf, ramp(t, 0.85, 0.95) * (1 - seg(t, 1.82, 1.92)), `translateY(${Math.max(0, 1.5 - t) * h * 1.08}px)`);
      chips.forEach((chip, i) => {
        const pop = easeOut(ramp(t, 1.45 + i * 0.032, 1.56 + i * 0.032));
        const go = ramp(t, 1.86 + i * 0.016, 2.06 + i * 0.016) ** 2;
        const a = ((i * 40 - 90 + go * 70) * Math.PI) / 180;
        const bob = calm ? 0 : Math.sin(time * 0.8 + i * 1.7) * 4;
        const sin = Math.sin(a);
        const rx = w * (phone ? (i === 4 || i === 5 ? 0.62 : 0.32) : 0.39);
        const x = Math.cos(a) * rx * (1 - go);
        const y = (phone ? Math.sign(sin) * Math.max(0.42, Math.abs(sin)) : sin) * h * 0.32 * (1 - go) + bob;
        show(chip, t < 1.4 ? 0 : pop * (1 - ramp(go, 0.75, 1)),
          `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${go * (i % 2 ? 80 : -80)}deg) scale(${(0.3 + pop * 0.7) * (1 - go * 0.65)})`);
      });

      // The capsule grows in the middle, rests, then spins down into the bottle
      const grow = easeOut(ramp(t, 2.06, 2.28));
      const drop = ramp(t, 3.52, 3.74);
      const across = phone ? 0.46 : 0.172;
      show(el.capsule, t < 2.06 ? 0 : Math.min(1, grow * 1.6) * (1 - ramp(drop, 0.85, 1)),
        `translate(-50%, -50%) translateY(${mix(0.02, 0.14, grow) * h + drop * h * 0.03}px) rotate(${6 + (1 - grow) * -34 + drop * 62 + (calm ? 0 : Math.sin(time * 1.1) * 1.2)}deg) scale(${mix(0.45, 1, grow) * (1 - drop ** 1.4 * 0.92)})`);
      el.capsule.style.width = `${w * across}px`;
      el.capsule.style.setProperty('--glow', 1 - Math.min(1, drop * 2));
      show(el.one, seg(t, 2.2, 2.32) * (1 - seg(t, 2.95, 3.1)), `translateY(${(1 - seg(t, 2.2, 2.32)) * 26}px)`);
      show(el.open, seg(t, 3.18, 3.34) * (1 - seg(t, 3.52, 3.66)), `translateY(${(1 - seg(t, 3.18, 3.34)) * 14}px)`);

      // The film: lid off, bottle over, capsules out. Then it scrolls away like any page.
      const up = ramp(t, 6.5, 7.6);
      const filmOn = t > 3.54 && t < 7.6;
      show(canvas.current, filmOn ? seg(t, 3.55, 3.72) : 0, `translateY(${-up * h}px)`);
      if (filmOn) film.draw(frameAt(t), resting, phone ? { scale: 0.74, x: -0.07 * h * seg(t, 5.27, 5.6) } : undefined);

      // "Open. Tip. Take one." on a pane of glass that later splits into the four cards
      const pane = seg(t, 4.02, 4.18);
      show(el.pane, pane * (1 - seg(t, 5.3, 5.4)), `scale(${mix(0.9, 1, pane)})`);
      words.forEach((word, i) => {
        const y = 1 - easeOut(ramp(t, 4.1 + i * 0.08, 4.22 + i * 0.08)) - ramp(t, 5.27 + i * 0.025, 5.35 + i * 0.025) ** 2;
        word.style.transform = `translateY(${y * 115}%)`;
      });
      el.twist.style.visibility = t > 4 && t < 5.5 ? 'visible' : 'hidden';

      show(el.features, t > 5.3 && t < 7.2 ? 1 : 0, `translateY(${-up * h}px)`);
      if (t > 5.3 && t < 7.2) {
        const from = { x: el.pane.offsetLeft, y: el.pane.offsetTop, w: el.pane.offsetWidth / 4, h: el.pane.offsetHeight };
        cards.forEach(({ li, bg, text }, i) => {
          const outer = i === 0 || i === 3;
          const k = seg(t, outer ? 5.58 : 5.52, outer ? 5.82 : 5.74);
          const to = { x: li.offsetLeft + el.features.offsetLeft, y: li.offsetTop + el.features.offsetTop, w: li.offsetWidth, h: li.offsetHeight };
          bg.style.transform = `translate(${(from.x + i * from.w - to.x) * (1 - k)}px, ${(from.y - to.y) * (1 - k)}px) scale(${mix(from.w / to.w, 1, k)}, ${mix(from.h / to.h, 1, k)})`;
          bg.style.opacity = seg(t, 5.3, 5.4) * mix(0.35, 1, k);
          text.style.opacity = seg(t, outer ? 5.88 : 5.76, outer ? 6.06 : 5.94);
        });
      }

      // A capsule-shaped window scrolls in on its side, stands up, opens to the whole field,
      // then closes the same way and spins down to a dot.
      const rise = (1 - up) * h;
      show(el.step, (t > 6.4 ? 1 : 0) * (1 - seg(t, 7.78, 7.95)), `translateY(${rise}px)`);
      const stand = seg(t, 7.5, 7.8);
      const open = ramp(t, 7.88, 8.28);
      const close = ramp(t, 9.4, 9.74);
      const shrink = ramp(t, 9.84, 10.08) ** 1.5;
      const pill = phone ? { w: w * 0.34, h: h * 0.4 } : { w: w * 0.148, h: h * 0.465 };
      const small = { w: pill.w * 0.6, h: pill.h * 0.6 };
      let winW = mix(small.w, pill.w, stand);
      let winH = mix(small.h, pill.h, stand);
      const wide = open > 0 && close === 0 ? open ** 1.7 : (1 - close) ** 1.7 * (open > 0 ? 1 : 0);
      const tall = open > 0 && close === 0 ? open ** 1.5 : (1 - close) ** 1.5 * (open > 0 ? 1 : 0);
      const soft = open > 0 && close === 0 ? open : 1 - close;
      if (open > 0) {
        winW = mix(pill.w, w + 4, Math.min(1, wide));
        winH = mix(pill.h, h + 4, Math.min(1, tall));
      }
      const turn = -90 * (1 - stand) + shrink * 34;
      show(el.window, t > 6.6 && t < 10.08 ? 1 : 0);
      el.mask.style.width = `${winW}px`;
      el.mask.style.height = `${winH}px`;
      el.mask.style.borderRadius = `${(Math.min(winW, winH) / 2) * (open > 0 ? 1 - soft ** 3 : 1)}px`;
      el.mask.style.transform = `translate(-50%, -50%) translateY(${rise}px) rotate(${turn}deg) scale(${1 - shrink})`;
      el.mask.style.setProperty('--ring', open > 0 ? 1 - Math.min(1, soft * 8) : 1);
      el.photo.style.transform = `translate(-50%, -50%) scale(${open > 0 ? 1 : mix(0.62, 1, stand)})`;
      const grown = seg(t, 8.24, 8.42);
      show(el.grown, grown * (1 - seg(t, 9.34, 9.44)), `translateY(${(1 - grown) * 26}px)`);

      // The dot turns wine red and floods the screen
      const flood = ramp(t, 10.1, 10.38);
      const dark = t >= 10.38;
      show(el.flood, t > 10.02 && !dark ? 1 : 0, `translate(-50%, -50%) scale(${0.006 + flood ** 1.8})`);
      root.toggleAttribute('data-wine', dark);

      // The bottle and text fade up; the ring draws itself clockwise and the names follow it
      const arrive = seg(t, 10.38, 10.56);
      const trace = ramp(t, 10.5, 11.02);
      show(el.formula, arrive, `translateY(${(1 - arrive) * 12}px)`);
      el.count.textContent = Math.round(seg(t, 10.58, 11.06) * FORMULA.length);
      nav?.toggleAttribute('data-dark', t > 10.02 && t < 11.14);
      show(el.ring, t > 10.36 ? 1 : 0);
      if (t > 10.36) {
        const r = phone ? Math.min(w * 0.33, h * 0.21) : Math.min(w * 0.181, h * 0.33);
        if (trace < 1) turning = time; // the names start to circle once the ring is closed
        const spin = calm ? 0 : (time - turning) * 0.06;
        el.circle.style.width = el.circle.style.height = `${r * 2}px`;
        el.trace.style.strokeDashoffset = 1 - trace;
        show(el.mini, arrive, `translate(-50%, -50%) translateY(${(1 - arrive) * h * 0.05}px) rotate(${calm ? 0 : Math.sin(time * 0.55) * 6}deg)`);
        el.mini.style.height = `${r * 1.06}px`;
        nutrients.forEach((n, i) => {
          const pop = easeOut(ramp(trace, i * 0.11, i * 0.11 + 0.16));
          const a = ((i + 0.35) / nutrients.length) * Math.PI * 2 - Math.PI / 2 + spin;
          show(n, pop, `translate(-50%, -50%) translate(${Math.cos(a) * r * (phone ? 1.02 : 1)}px, ${Math.sin(a) * r * (phone ? 1.15 : 1)}px) scale(${0.6 + pop * 0.4})`);
        });
      }
    }

    let raf = 0;
    let seen = true;
    let t = -1;
    let last = 0;
    const began = performance.now();
    const target = () => {
      const box = root.getBoundingClientRect();
      return Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - innerHeight)));
    };
    let p = -1;
    const loop = (ms) => {
      raf = seen ? requestAnimationFrame(loop) : 0;
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      const goal = target();
      p = p < 0 || calm ? goal : p + (goal - p) * (1 - Math.exp(-dt * 9));
      const resting = Math.abs(goal - p) < 0.0006;
      t = toTime(p);
      paint(t, (ms - began) / 1000, resting);
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (!seen) nav?.removeAttribute('data-dark');
      if (seen && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(root);

    // The frames load after everything the first screen needs
    const start = () => film.loadAll();
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });

    return () => {
      seen = false;
      film.dispose();
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('load', start);
      nav?.removeAttribute('data-dark');
    };
  }, []);

  return (
    <section className="story" id="top" ref={section} style={{ height: `${(SCREENS + 1) * 100}vh` }}>
      <div className="pin">
        <div className="scene hero" data-k="hero">
          <div className="floaters">
            <i className="halo" />
            <img className="jar" data-k="bottle" src="/images/bottle.webp" alt={`${STORE.name} bottle, filled with two-tone capsules`} />
            {[0, 1, 2].map((i) => <img key={i} src="/images/capsule.webp" alt="" />)}
          </div>
          <div className="grass" />
          <div className="scene" data-k="copy">
            <h1>
              Breakfast, <span>plus <em>one.</em></span>
            </h1>
            <p className="badge"><Sprig /> {STORE.product}</p>
            <div className="start">
              <p>Toast, coffee, capsule. {FORMULA.length} vitamins and minerals, done before you leave the table.</p>
              <a className="button big" href="#buy">See the bottle <Icon name="arrow" /></a>
            </div>
            <p className="hint"><i /> Keep scrolling</p>
          </div>
        </div>
        <div className="hill" data-k="hill" />

        <div className="scene center" data-k="shelf">
          <h2>Nine lids. Nine labels. <br /><em>Every</em> single morning.</h2>
        </div>
        <ul className="names" aria-label="Nine common single supplements">
          {SHELF.map((name) => <li key={name}><img src="/images/capsule.webp" alt="" />{name}</li>)}
        </ul>
        <div className="scene one" data-k="one"><h2>All nine fit in <em>this.</em></h2></div>
        <div className="scene one" data-k="open"><h2>Go on, take the <em>lid</em> off.</h2></div>

        <canvas ref={canvas} aria-hidden="true" />
        <div className="solo" data-k="capsule"><i /><img src="/images/capsule.webp" alt="" /></div>

        <div className="pane" data-k="pane" />
        <div className="scene twist" data-k="twist">
          <div>
            <h2><Word>Open.</Word> <Word>Tip.</Word> <Word as="em">Take one.</Word></h2>
            <p><Word>Then put the lid back on until tomorrow.</Word></p>
          </div>
        </div>
        <ul className="features" data-k="features">
          {FEATURES.map(([title, text], i) => (
            <li key={title}><i /><div><small>[0{i + 1}]</small><h3>{title}</h3><p>{text}</p></div></li>
          ))}
        </ul>

        <p className="scene step eyebrow" data-k="step">Now look a little closer</p>
        <div className="scene window" data-k="window">
          <div data-k="mask"><img data-k="photo" src="/images/field.webp" alt="" /></div>
        </div>
        <div className="scene center light" data-k="grown">
          <div><p className="eyebrow">Eat well first</p><h2>For the days your<br />plate <em>falls short.</em></h2></div>
        </div>
        <div className="flood" data-k="flood" />

        <div className="scene formula" data-k="formula">
          <p className="eyebrow">What is inside</p>
          <h2><span data-k="count">{FORMULA.length}</span> nutrients,<br /><em>all</em> on the label.</h2>
          <p>No blends and no “proprietary mix”. You can read exactly how much of each one you take.</p>
          <p className="small"><i /> 8 of the {FORMULA.length} shown. Full list in the FAQ.</p>
        </div>
        <div className="ring" data-k="ring">
          <svg data-k="circle" viewBox="0 0 200 200" aria-hidden="true"><circle data-k="trace" cx="100" cy="100" r="99.5" pathLength="1" /></svg>
          <img data-k="mini" src="/images/bottle.webp" alt="" />
          <ul>{ORBIT.map(([name, amount]) => <li key={name}><i />{name} <span>{amount}</span></li>)}</ul>
        </div>
      </div>
      <span className="jump" id="story" style={at(1.75)} />
      <span className="jump" id="formula" style={at(11.5)} />
    </section>
  );
}
