// Small line icons, drawn on a 24px grid.
const PATHS = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7L7 17',
  sunrise: 'M4 18h16M7 18a5 5 0 0 1 10 0M12 5v4M5 10l2 2M19 10l-2 2',
  calendar: 'M5 6h14v13H5zM5 10h14M9 4v4M15 4v4',
  bolt: 'M13 3L6 13h5l-1 8 7-10h-5z',
  box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  leaf: 'M5 19C5 9 11 5 20 5c0 9-5 14-13 13M5 19c2-5 5-8 9-9',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
  truck: 'M3 7h11v10H3zM14 10h4l3 3v4h-7M7 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M17 19.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
};
export default function Icon({ name }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>;
}
