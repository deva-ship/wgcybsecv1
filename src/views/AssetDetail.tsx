import { ArrowLeft, Globe, Server, Package, Clock, Shield, AlertTriangle } from 'lucide-react'
import type { ViewState, ChangeType } from '../types'
import { getAsset } from '../data'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  assetId: string
  fromFindingId: string | null
  navigate: (vs: ViewState) => void
}

const TIER_LABELS: Record<number, string> = {
  1: 'Revenue Critical',
  2: 'Business Critical',
  3: 'Operational',
  4: 'Non-essential',
}

const TIER_COLORS: Record<number, string> = {
  1: 'bg-red-500/15 text-red-400 border-red-500/40',
  2: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
  3: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/40',
  4: 'bg-slate-700/50 text-slate-400 border-slate-700',
}

const CHANGE_TYPE_STYLES: Record<ChangeType, { label: string; cls: string }> = {
  security: { label: 'Security', cls: 'text-red-400 bg-red-500/10 border-red-500/30' },
  config: { label: 'Config', cls: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30' },
  network: { label: 'Network', cls: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  patch: { label: 'Patch', cls: 'text-blue-400 bg-blue-500/10 border-blue-500/30' },
  deploy: { label: 'Deploy', cls: 'text-slate-400 bg-slate-700/50 border-slate-700' },
}

function MetaCell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className={S.label}>{label}</div>
      <div>{children}</div>
    </div>
  )
}

export default function AssetDetail({ assetId, fromFindingId, navigate }: Props) {
  const asset = getAsset(assetId)

  const handleBack = () => {
    if (fromFindingId) {
      navigate({ view: 'finding-detail', findingId: fromFindingId })
    } else {
      navigate({ view: 'vuln-dashboard' })
    }
  }

  if (!asset) {
    return (
      <div className="p-8 text-center">
        <span className="text-slate-400">Asset not found: </span>
        <MonoText>{assetId}</MonoText>
      </div>
    )
  }

  const tierLabel = TIER_LABELS[asset.businessCriticalityTier]
  const tierColor = TIER_COLORS[asset.businessCriticalityTier]

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-5 pb-12">
      {/* Breadcrumb + back */}
      <div className="flex items-center gap-2 mb-5 text-sm">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors"
        >
          <ArrowLeft size={14} />
          {fromFindingId ? 'Back to Finding' : 'Vulnerability Dashboard'}
        </button>
        <span className="text-slate-700">/</span>
        <span className="text-xs text-slate-500">CMDB</span>
        <span className="text-slate-700">/</span>
        <span className="font-mono text-xs text-slate-400">{asset.name}</span>
      </div>

      {/* ── Asset header ────────────────────────────────────────────────── */}
      <div className="mb-6 pb-5 border-b border-slate-800">
        <div className="flex items-start gap-4 flex-wrap">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <h1 className="font-mono text-2xl font-bold text-white">{asset.name}</h1>
              <span className={`border rounded px-2.5 py-0.5 text-xs font-semibold ${tierColor}`}>
                Tier {asset.businessCriticalityTier} — {tierLabel}
              </span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-slate-400">{asset.type}</span>
              <span className="text-slate-700">·</span>
              <span className="text-sm text-slate-400">
                Owner: <span className="text-slate-200">{asset.ownerTeam}</span>
              </span>
              <span className="text-slate-700">·</span>
              <span className="text-sm text-slate-400">
                Lead: <span className="text-slate-200">{asset.ownerLead}</span>
              </span>
            </div>
          </div>

          {/* Quick exposure indicators */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <div
              className={`flex items-center gap-1.5 border rounded-md px-2.5 py-1.5 text-xs font-medium ${
                asset.internetFacing
                  ? 'bg-orange-500/10 border-orange-500/30 text-orange-400'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <Globe size={12} />
              {asset.internetFacing ? 'Internet-Facing' : 'Not Internet-Facing'}
            </div>
            <div
              className={`flex items-center gap-1.5 border rounded-md px-2.5 py-1.5 text-xs font-medium ${
                asset.outboundInternet
                  ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400'
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              }`}
            >
              <Server size={12} />
              {asset.outboundInternet ? 'Outbound: Enabled' : 'Outbound: Disabled'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Main grid ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-5">
        {/* Left: 2-column metadata + business function + software inventory */}
        <div className="col-span-2 space-y-5">
          {/* Metadata grid */}
          <div className={`${S.card} p-5`}>
            <div className={S.sectionTitle}>Asset Metadata</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <MetaCell label="Asset Name">
                <MonoText className="text-sm">{asset.name}</MonoText>
              </MetaCell>
              <MetaCell label="Asset Type">
                <span className="text-sm text-slate-200">{asset.type}</span>
              </MetaCell>
              <MetaCell label="Owner Team">
                <span className="text-sm text-slate-200">{asset.ownerTeam}</span>
              </MetaCell>
              <MetaCell label="Owner Lead">
                <span className="text-sm text-slate-200">{asset.ownerLead}</span>
              </MetaCell>
              <MetaCell label="Network Segment">
                <MonoText className="text-xs" dim>
                  {asset.networkSegment}
                </MonoText>
              </MetaCell>
              <MetaCell label="Data Classification">
                <span className="text-sm text-slate-200">{asset.dataClassification}</span>
              </MetaCell>
              <MetaCell label="Internet Exposure">
                <div className="flex items-center gap-1.5">
                  <Globe
                    size={12}
                    className={asset.internetFacing ? 'text-orange-400' : 'text-slate-500'}
                  />
                  <span
                    className={`text-sm ${
                      asset.internetFacing ? 'text-orange-400' : 'text-slate-400'
                    }`}
                  >
                    {asset.internetFacing ? 'Internet-facing' : 'Internal only'}
                  </span>
                </div>
              </MetaCell>
              <MetaCell label="Outbound Internet">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-sm font-medium ${
                      asset.outboundInternet ? 'text-yellow-400' : 'text-emerald-400'
                    }`}
                  >
                    {asset.outboundInternet ? 'Enabled' : 'Disabled — network isolated'}
                  </span>
                </div>
              </MetaCell>
              <MetaCell label="Business Criticality">
                <span className={`border rounded px-2 py-0.5 text-xs font-semibold ${tierColor}`}>
                  Tier {asset.businessCriticalityTier} — {tierLabel}
                </span>
              </MetaCell>
            </div>
          </div>

          {/* Business Function */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Shield size={13} className="text-cyan-400" />
              Business Function
              <span className="ml-auto text-xs text-slate-600 font-normal normal-case tracking-normal">
                Critical context for risk assessment
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{asset.businessFunction}</p>
          </div>

          {/* Software Inventory */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Package size={13} className="text-slate-400" />
              Software Inventory
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className={S.tableHeader}>Component</th>
                  <th className={S.tableHeader}>Version</th>
                  <th className={S.tableHeader}>Vendor</th>
                  <th className={`${S.tableHeader} text-right`}>Note</th>
                </tr>
              </thead>
              <tbody>
                {asset.softwareInventory.map((sw, i) => {
                  const isLog4j =
                    sw.name === 'Apache Log4j' && sw.version === '2.14.1'
                  return (
                    <tr
                      key={i}
                      className={
                        i % 2 === 0
                          ? 'border-b border-slate-800/60'
                          : 'bg-slate-900/30 border-b border-slate-800/60'
                      }
                    >
                      <td className="px-3 py-2">
                        <span
                          className={`text-sm ${
                            isLog4j ? 'text-red-300 font-medium' : 'text-slate-200'
                          }`}
                        >
                          {sw.name}
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        <MonoText className="text-xs" dim={!isLog4j}>
                          {sw.version}
                        </MonoText>
                        {isLog4j && (
                          <span className="ml-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded px-1">
                            VULNERABLE
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <span className="text-xs text-slate-500">{sw.vendor}</span>
                      </td>
                      <td className="px-3 py-2 text-right">
                        {isLog4j && (
                          <span className="text-xs text-red-400">CVE-2021-44228</span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: change history */}
        <div className="col-span-1">
          <div className={`${S.card} p-4`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Clock size={13} className="text-slate-400" />
              Change History
            </div>

            {/* Legend for highlighted entries */}
            {asset.changeHistory.some((c) => c.highlight) && (
              <div className="flex items-center gap-1.5 mb-3 text-xs text-emerald-500 bg-emerald-500/8 border border-emerald-500/20 rounded px-2.5 py-1.5">
                <Shield size={10} />
                <span>Highlighted entries are relevant to this finding's risk assessment.</span>
              </div>
            )}

            <div className="space-y-0">
              {asset.changeHistory.map((entry, i) => {
                const typeStyle = CHANGE_TYPE_STYLES[entry.type]
                return (
                  <div
                    key={i}
                    className={`relative pl-4 pb-4 ${
                      i < asset.changeHistory.length - 1
                        ? 'border-l border-slate-800'
                        : ''
                    } ${entry.highlight ? 'border-l-emerald-500/60' : ''}`}
                  >
                    {/* Timeline dot */}
                    <div
                      className={`absolute left-0 top-0 w-2 h-2 rounded-full -translate-x-1/2 mt-1 ${
                        entry.highlight ? 'bg-emerald-400' : 'bg-slate-700 border border-slate-600'
                      }`}
                    />

                    {/* Entry */}
                    <div
                      className={`rounded-md p-3 ${
                        entry.highlight
                          ? 'bg-emerald-500/8 border border-emerald-500/30'
                          : 'bg-slate-900/40'
                      }`}
                    >
                      {/* Date + type badge */}
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <MonoText className="text-xs" dim>
                          {entry.date}
                        </MonoText>
                        <span
                          className={`border rounded px-1.5 py-0 text-xs font-medium leading-5 ${typeStyle.cls}`}
                        >
                          {typeStyle.label}
                        </span>
                        {entry.highlight && (
                          <span className="border border-emerald-500/40 rounded px-1.5 py-0 text-xs font-bold text-emerald-400 leading-5">
                            KEY ENTRY
                          </span>
                        )}
                      </div>

                      {/* Author */}
                      <div className="text-xs text-slate-500 mb-1.5">{entry.author}</div>

                      {/* Change description */}
                      <p
                        className={`text-xs leading-relaxed ${
                          entry.highlight ? 'text-slate-200' : 'text-slate-400'
                        }`}
                      >
                        {entry.change}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Back to finding button */}
          {fromFindingId && (
            <button
              onClick={handleBack}
              className="mt-3 w-full flex items-center justify-center gap-2 py-2 border border-slate-700 rounded-lg hover:border-cyan-500/50 hover:text-cyan-400 text-slate-400 text-sm transition-colors"
            >
              <ArrowLeft size={13} />
              Back to Finding
            </button>
          )}

          {/* Risk note */}
          <div className="mt-3 bg-slate-900 border border-slate-800 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertTriangle size={12} className="text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-slate-500 leading-relaxed">
                Review the change history above before assigning a risk rating to findings on this
                asset. Configuration mitigations and network controls are not captured by
                version-based scanner detection.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
