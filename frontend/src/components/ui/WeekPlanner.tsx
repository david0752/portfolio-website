/**
 * Az Automatizálás szekció kipróbálható hete (React-sziget, client:visible): hétfőtől péntekig a kézzel végzett feladatok,
 * fölöttük csúszka. Ahány napig húzza a látogató, annyi nap feladatait veszi át a rendszer: a kézi munka blokkjai
 * eltűnnek, helyükre a kész eredmény és a nyereség kerül. Nagy képernyőn öt oszlop (a csúszka fogantyúja pontosan az
 * oszlophatárokon áll meg), alatta egymás alatti sorok. A két állapot egymáson fekszik, ezért váltáskor semmi nem ugrik.
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { messages, type Lang } from "../../i18n/index.ts";

const START_DAYS = 2;

// A kézi feladatok blokkjainak magassága (rem) a week napjainak sorrendjében: mennyi helyet foglalnak el a napból. Csak rajz.
const BLOCK_HEIGHTS = [
  [8.25, 6],
  [9.25, 5],
  [10, 5],
  [8.5, 5.75],
  [7.5, 6.75],
];

const layer = "[grid-area:1/1] transition-[opacity,visibility] duration-300";

export function WeekPlanner({ lang }: { lang: Lang }) {
  const t = messages(lang).automation;
  const [days, setDays] = useState(START_DAYS);
  const slider = useRef<HTMLInputElement>(null);
  const daysAtTouch = useRef(START_DAYS);

  // Ha a látogató már a script betöltése előtt elhúzta a csúszkát, onnan folytatjuk.
  useEffect(() => setDays(Number(slider.current?.value ?? START_DAYS)), []);

  // Ha az ujj a csúszkán indul, de az oldalt görgeti (pointercancel), a csúszka visszaáll oda, ahol volt.
  function undoScrollTouch() {
    if (slider.current) slider.current.value = String(daysAtTouch.current);
    setDays(daysAtTouch.current);
  }

  const status = t.weekStatus(days, t.week.length);

  return (
    <div data-reveal className="mt-10 md:mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <label htmlFor="week-slider" className="font-medium text-ink">
          {t.weekLabel}
        </label>
        {/* Telefonon mindig külön sor, különben a hosszabb állapotszöveg tördelése húzás közben elmozdítaná a csúszkát. */}
        <p className="w-full text-[0.9375rem] sm:w-auto">{status}</p>
      </div>
      <input
        ref={slider}
        id="week-slider"
        type="range"
        min={0}
        max={t.week.length}
        step={1}
        defaultValue={START_DAYS}
        autoComplete="off"
        aria-valuetext={status}
        onChange={(event) => setDays(Number(event.target.value))}
        onPointerDown={() => (daysAtTouch.current = days)}
        onPointerCancel={undoScrollTouch}
        className="week-slider"
        style={{ "--done": days / t.week.length } as CSSProperties}
      />

      <ol className="mt-1 grid gap-0.5 overflow-hidden rounded-[14px] border border-line bg-line lg:grid-cols-5">
        {t.week.map((day, dayIndex) => {
          const done = dayIndex < days;
          return (
            <li
              key={day.name}
              data-done={done}
              className={`relative px-4 py-3.5 transition-colors duration-300 lg:pt-5 lg:pb-18 ${done ? "bg-page" : "bg-card"}`}
            >
              <h3 className="text-lg leading-tight font-semibold">{day.name}</h3>
              <div className="mt-1.5 grid text-[0.9375rem] leading-snug lg:mt-4">
                <ul className={`${layer} lg:space-y-2 ${done ? "invisible opacity-0" : ""}`}>
                  {day.tasks.map((task, index) => (
                    <li
                      key={task.byHand}
                      style={{ "--block": `${BLOCK_HEIGHTS[dayIndex][index]}rem` } as CSSProperties}
                      className="py-0.5 text-ink lg:min-h-(--block) lg:rounded-lg lg:bg-card-hi lg:p-3"
                    >
                      {task.byHand}
                    </li>
                  ))}
                </ul>
                <ul className={`${layer} lg:space-y-3 ${done ? "delay-100" : "invisible opacity-0"}`}>
                  {day.tasks.map((task) => (
                    <li key={task.automated} className="flex gap-2 py-0.5">
                      <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12l5 5L20 7" />
                      </svg>
                      {task.automated}
                    </li>
                  ))}
                </ul>
              </div>
              <p
                className={`absolute top-3.5 right-4 leading-tight font-semibold text-accent transition-[opacity,visibility] duration-300 lg:top-auto lg:bottom-5 lg:left-4 lg:text-xl lg:tracking-[-0.02em] ${done ? "delay-100" : "invisible opacity-0"}`}
              >
                {day.gain}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
