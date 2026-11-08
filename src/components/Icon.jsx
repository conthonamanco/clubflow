const paths = {
  leaf: "M20 4c-7-1-14 2-14 8a6 6 0 0 0 6 6c6 0 9-7 8-14ZM4 20l9-9",
  campaign: "M4 5h16v15H4zM8 2v6M16 2v6M4 11h16M8 15h3",
  people:
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-3.87M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  clock: "M12 8v4l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8ZM14 2v6h6M8 13h8M8 17h6",
  download: "M12 3v12M7 10l5 5 5-5M5 16v5h14v-5",
  warning: "m12 3 10 18H2ZM12 9v5M12 17v1",
  search: "m21 21-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  lock: "M5 10h14v11H5ZM8 10V6a4 4 0 0 1 8 0v4",
  close: "m6 6 12 12M18 6 6 18",
};
export default function Icon({ name, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name] || paths.leaf} />
    </svg>
  );
}
