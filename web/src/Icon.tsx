const PATHS = {
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4Z',
  grid: 'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
  book: 'M12 6.5C10 5 7 4.5 4 4.5v13c3 0 6 .5 8 2 2-1.5 5-2 8-2v-13c-3 0-6 .5-8 2ZM12 6.5v13',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20.5a7.5 7.5 0 0 1 15 0',
  close: 'M5 5l14 14M19 5 5 19',
  check: 'M5 12.5 10 17.5 19.5 7',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  back: 'M19 12H5M11 6l-6 6 6 6',
  down: 'M6 9.5l6 6 6-6',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l4.5 4.5',
  bookmark: 'M6 4h12v16l-6-4.5L6 20Z',
  layers: 'M12 4 3.5 8.5 12 13l8.5-4.5ZM3.5 12.5 12 17l8.5-4.5M3.5 16.5 12 21l8.5-4.5',
  shield: 'M12 3.5 5 6v5.5c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6ZM9 12l2.25 2.25L15.25 10',
  coins: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15 9.5c-.5-1.2-1.6-1.75-3-1.75-1.7 0-3 .8-3 2.1 0 3 6 1.3 6 4.3 0 1.3-1.3 2.1-3 2.1-1.4 0-2.5-.55-3-1.75M12 6v12',
  renew: 'M20 11a8 8 0 0 0-14.5-3.5M4 13a8 8 0 0 0 14.5 3.5M5 3.5v4.25h4.25M19 20.5v-4.25h-4.25',
  sliders: 'M4 7h8M18 7h2M4 17h2M12 17h8M15 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM9 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  server: 'M4 4.5h16v6H4ZM4 13.5h16v6H4ZM7.5 7.5h.01M7.5 16.5h.01',
  flow: 'M4 4h6v6H4ZM14 14h6v6h-6ZM10 7h7v7M7 10v7h7',
  rocket: 'M12 3c3.5 2 5 5 5 8.5L15 16H9l-2-4.5C7 8 8.5 5 12 3ZM12 11a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM10 19.5v1M14 19.5v1',
  pulse: 'M3 12.5h4l2.5-7 5 13 2.5-6h4',
  fork: 'M12 21v-7L6 8V4M12 14l6-6V4M3.5 6.5 6 4l2.5 2.5M15.5 6.5 18 4l2.5 2.5',
  bulb: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z',
  flag: 'M6 21V4h12l-3 4.5 3 4.5H6',
}
export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PATHS[name]} /></svg>
}
