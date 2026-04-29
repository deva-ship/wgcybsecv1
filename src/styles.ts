export const S = {
  // Layout scaffolding
  pageScroll: 'overflow-y-auto h-[calc(100vh-56px)]',
  pageInner: 'px-6 py-5',
  navBar:
    'flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20',
  toolbar: 'px-5 pt-4 pb-3 border-b border-slate-800 bg-slate-900/30',

  // Cards
  card: 'bg-slate-900 border border-slate-800 rounded-lg',
  cardHover:
    'bg-slate-900 border border-slate-800 rounded-lg hover:border-slate-700 transition-colors cursor-pointer',
  cardPadded: 'bg-slate-900 border border-slate-800 rounded-lg p-4',
  cardPrimary: 'bg-slate-900 border border-slate-800 rounded-lg px-5 py-4',
  cardCompact: 'bg-slate-900 border border-slate-800 rounded-lg px-4 py-3',

  tableRow:
    'border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors cursor-pointer',
  tableRowAlt:
    'bg-slate-900/40 border-b border-slate-800/60 hover:bg-slate-800/40 transition-colors cursor-pointer',
  tableHeader:
    'text-xs font-medium text-slate-400 uppercase tracking-wider px-3 py-2.5 text-left whitespace-nowrap',
  tableCell: 'px-3 py-2 text-sm text-slate-300',
  label: 'text-xs font-medium text-slate-400 uppercase tracking-wider',
  mono: 'font-mono text-sm',
  link: 'text-cyan-400 hover:text-cyan-300 cursor-pointer transition-colors',
  input:
    'bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 w-full',
  select:
    'bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-cyan-500 w-full',
  textarea:
    'bg-slate-800 border border-slate-700 rounded px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/30 w-full resize-none',
  badge: {
    red: 'bg-red-500/10 text-red-400 border border-red-500/30 rounded px-2 py-0.5 text-xs font-medium',
    orange:
      'bg-orange-500/10 text-orange-400 border border-orange-500/30 rounded px-2 py-0.5 text-xs font-medium',
    yellow:
      'bg-yellow-500/10 text-yellow-400 border border-yellow-500/30 rounded px-2 py-0.5 text-xs font-medium',
    blue: 'bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded px-2 py-0.5 text-xs font-medium',
    emerald:
      'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded px-2 py-0.5 text-xs font-medium',
    slate:
      'bg-slate-700/50 text-slate-400 border border-slate-700 rounded px-2 py-0.5 text-xs font-medium',
    cyan: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded px-2 py-0.5 text-xs font-medium',
    pink: 'bg-pink-500/10 text-pink-400 border border-pink-500/30 rounded px-2 py-0.5 text-xs font-medium',
  },
  sectionTitle: 'text-sm font-semibold text-slate-200 mb-3',
  fieldLabel:
    'text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5',
  pageHeader: 'mb-5 pb-5 border-b border-slate-800',
  sectionGap: 'mb-5',
  divider: 'border-b border-slate-800',
} as const
