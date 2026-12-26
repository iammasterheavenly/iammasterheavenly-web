/** Real product screens beside the hero text: the FX Assistant with two phone apps in front (iammasterheavenly builds only, no internship work). */
export default function HeroVisual() {
  const phone = "absolute overflow-hidden rounded-[1.3rem] border-[5px] border-zinc-700 bg-black shadow-2xl shadow-black/80";
  return (
    <a href="/showcase" className="group relative mx-auto block aspect-[6/5] w-full max-w-xl" aria-label="See our work: apps and systems we have built">
      <span className="absolute left-0 top-0 block w-[88%] overflow-hidden rounded-xl border border-zinc-600 bg-zinc-800 shadow-2xl shadow-black/70">
        <span className="flex gap-1.5 px-3 py-2" aria-hidden="true">
          {[0, 1, 2].map((i) => <span key={i} className="h-2 w-2 rounded-full bg-zinc-500" />)}
        </span>
        <img src="/showcase/fx-dashboard.webp" alt="" width="1200" height="833" className="block w-full" />
      </span>
      <span className={`${phone} right-0 top-[17%] w-[31%] transition duration-500 group-hover:-translate-y-2`}>
        <img src="/showcase/uc-home.webp" alt="" width="585" height="1200" className="block w-full" />
      </span>
      <span className={`${phone} right-[36%] top-[33%] w-[27%] transition duration-500 group-hover:-translate-y-1`}>
        <img src="/showcase/tracesa-home.webp" alt="" width="585" height="1200" className="block w-full" />
      </span>
    </a>
  );
}
