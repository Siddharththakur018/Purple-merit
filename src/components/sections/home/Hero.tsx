export default function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="flex flex-col items-center px-5 pt-[clamp(3rem,6.4vw,6rem)] pb-16 text-center font-sans text-[#333]"
    >
      <p className="text-[clamp(0.625rem,0.84vw,0.75rem)] tracking-[0.12em] text-neutral-500 uppercase">
        Placeholder eyebrow text
      </p>

      <h1
        id="hero-title"
        className="mt-[0.42em] max-w-[14em] text-[clamp(1.875rem,3.4vw,3.25rem)] leading-[1.2] font-bold"
      >
        Lo-Fi Dummy Headline Goes Here
      </h1>

      <p className="mt-[1.1em] max-w-[30em] text-[clamp(0.875rem,1.28vw,1.125rem)] leading-snug text-neutral-500">
        Placeholder supporting copy for the dummy landing page. This text
        stands in for real messaging until content is finalized.
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-3 text-[clamp(0.75rem,1vw,0.9375rem)]">
        <button
          type="button"
          className="min-w-[8.75em] rounded-sm bg-[#4d4d4d] px-4 py-2.5 text-white hover:bg-neutral-800"
        >
          Get Started
        </button>
        <button
          type="button"
          className="min-w-[8.75em] rounded-sm border border-neutral-300 bg-white px-4 py-2.5 text-neutral-600 hover:bg-neutral-100"
        >
          Learn More
        </button>
      </div>

      <div className="mt-[clamp(1rem,1.5vw,1.5rem)] grid aspect-[13/6] w-full max-w-6xl place-items-center bg-[#d9d9d9] text-xs text-neutral-600 uppercase md:w-[70vw]">
        Image placeholder
      </div>
    </section>
  );
}
