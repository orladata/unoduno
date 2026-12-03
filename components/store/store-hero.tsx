import Image from "next/image"

export function StoreHero() {
  return (
    <section id="inicio" className="relative overflow-hidden bg-black">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:gap-14 md:py-24">
        <div className="flex flex-col items-start">
          <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.2em] text-[#00ff41]">Loja Unoduno</p>
          <h1 className="mb-6 text-balance text-5xl font-black leading-[1.02] tracking-tighter text-white md:text-6xl">
            Equipamentos para quem <span className="text-[#00ff41]">cria conteúdo.</span>
          </h1>
          <p className="mb-8 max-w-md text-base leading-relaxed text-slate-400">
            Iluminação, áudio e suportes selecionados para gravar, editar e publicar com mais qualidade.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href="#produtos"
              className="flex h-12 items-center rounded-lg bg-[#00ff41] px-6 text-sm font-bold text-black transition-colors hover:bg-[#00ff41]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              Ver produtos
            </a>
            <a
              href="#beneficios"
              className="flex h-12 items-center rounded-lg border border-white/15 px-6 text-sm font-semibold text-white transition-colors hover:border-[#00ff41]/40 hover:text-[#00ff41] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff41]"
            >
              Como comprar
            </a>
          </div>
        </div>

        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#00ff41]/15 shadow-[0_0_60px_rgba(0,255,65,0.12)]">
          <Image
            src="/store/hero.png"
            alt="Mesa de criação de conteúdo com ring light, microfone de lapela, teclado e braço para câmera"
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  )
}
