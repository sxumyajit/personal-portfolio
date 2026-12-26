import type { ProjectPreviewKind } from '../types/portfolio'

interface ProjectPreviewProps {
  kind: ProjectPreviewKind
  accent: string
}

const panel = 'rounded-lg border border-white/[0.08] bg-[#100f0f]/90'

export function ProjectPreview({ kind, accent }: ProjectPreviewProps) {
  return (
    <div className="relative h-44 w-full overflow-hidden border-b border-white/[0.06] bg-[#181414] p-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-25 transition-opacity duration-500 group-hover:opacity-40"
        style={{
          background: `radial-gradient(180px circle at 90% 10%, ${accent}, transparent 70%)`,
        }}
      />

      {kind === 'library' && (
        <div className={`relative flex h-full flex-col gap-2.5 p-3 font-mono text-[9px] ${panel}`}>
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-2">
            <div className="flex items-center gap-2 text-[#ece8e4]">
              <span className="flex h-5 w-5 items-center justify-center rounded bg-[#b93126]/25 text-[10px]">L</span>
              <span className="text-[10px] tracking-wide">LIBRARY / DASHBOARD</span>
            </div>
            <span className="text-[#7a746f]">ADMIN</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: 'BOOKS', value: '128' },
              { label: 'MEMBERS', value: '36' },
              { label: 'ISSUED', value: '12' },
            ].map((item) => (
              <div key={item.label} className="rounded-md border border-white/[0.06] bg-white/[0.025] p-2">
                <div className="text-[8px] text-[#7a746f]">{item.label}</div>
                <div className="mt-1 text-sm text-[#ece8e4]">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[#7a746f]">
            <span>RECENT BOOK RECORDS</span><span>VIEW ALL ↗</span>
          </div>
          {[
            ['Clean Code', 'Available'],
            ['Python Basics', 'Issued'],
          ].map(([book, status]) => (
            <div key={book} className="flex items-center justify-between border-t border-white/[0.05] pt-1.5 text-[#c7c1bc]">
              <span>{book}</span>
              <span className={status === 'Issued' ? 'text-[#d9a36b]' : 'text-[#9dbb9a]'}>{status}</span>
            </div>
          ))}
        </div>
      )}

      {kind === 'slot' && (
        <div className={`relative flex h-full flex-col items-center justify-between p-3 ${panel}`}>
          <div className="flex w-full items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#a19b96]">
            <span>PYTHON SLOT MACHINE</span><span className="text-[#e5e0dc]">BALANCE ₹100</span>
          </div>
          <div className="flex items-center gap-2">
            {['🍒', '🍌', '🔥'].map((symbol, index) => (
              <div key={index} className="flex h-12 w-14 items-center justify-center rounded-lg border border-[#e5e0dc]/15 bg-[#f5f2f0]/[0.06] text-2xl shadow-inner">
                {symbol}
              </div>
            ))}
          </div>
          <div className="flex w-full items-center justify-between font-mono text-[9px]">
            <span className="text-[#7a746f]">BET ₹10</span>
            <span className="rounded-md bg-[#b93126]/25 px-3 py-1.5 text-[#f0d8d2]">SPIN</span>
            <span className="text-[#7a746f]">WIN ×3</span>
          </div>
        </div>
      )}

      {kind === 'banking' && (
        <div className={`relative flex h-full flex-col p-3 font-mono text-[9px] ${panel}`}>
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-2 text-[#ece8e4]">
            <span>PYTHON BANKING</span><span className="text-[#7a746f]">MAIN MENU</span>
          </div>
          <div className="mt-2 flex items-center justify-between rounded-md border border-white/[0.06] bg-white/[0.025] px-3 py-2">
            <span className="text-[#7a746f]">CURRENT BALANCE</span>
            <span className="text-base text-[#ece8e4]">₹ 5,000.00</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[#c7c1bc]">
            <span><span className="text-[#d95340]">[1]</span> Check balance</span>
            <span><span className="text-[#d95340]">[2]</span> Deposit</span>
            <span><span className="text-[#d95340]">[3]</span> Withdraw</span>
            <span><span className="text-[#d95340]">[4]</span> Exit</span>
          </div>
          <div className="mt-auto rounded bg-black/40 px-2 py-1.5 text-[#9dbb9a]">
            Select an option: <span className="text-[#ece8e4]">_</span>
          </div>
        </div>
      )}
    </div>
  )
}
