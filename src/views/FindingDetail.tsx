import {
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Activity,
  Globe,
  Server,
  Info,
  ShieldAlert,
  Wrench,
} from 'lucide-react'
import type { ViewState } from '../types'
import { getFinding, getAsset } from '../data'
import SeverityBadge from '../components/SeverityBadge'
import MonoText from '../components/MonoText'
import { S } from '../styles'

interface Props {
  findingId: string
  navigate: (vs: ViewState) => void
}

function MetaRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 py-2 border-b border-slate-800/60 last:border-0">
      <span className="text-xs text-slate-500 w-28 flex-shrink-0 mt-0.5">{label}</span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  )
}

export default function FindingDetail({ findingId, navigate }: Props) {
  const finding = getFinding(findingId)

  if (!finding) {
    return (
      <div className="p-8 text-center">
        <span className="text-slate-400">Finding not found: </span>
        <MonoText>{findingId}</MonoText>
      </div>
    )
  }

  const asset = getAsset(finding.assetId)
  const isLog4j = finding.cveId === 'CVE-2021-44228'

  return (
    <div className="flex flex-col h-[calc(100vh-56px)]">
      {/* Nav bar */}
      <div className="flex-shrink-0 flex items-center gap-2 px-4 py-2 border-b border-slate-800/60 bg-slate-900/20">
        <button
          onClick={() => navigate({ view: 'vuln-dashboard' })}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft size={12} />
          Vulnerability Dashboard
        </button>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="font-mono text-xs text-slate-500">{finding.cveId}</span>
        <ChevronRight size={11} className="text-slate-700" />
        <span className="font-mono text-xs text-slate-500">{finding.assetId}</span>
      </div>
      <div className="flex-1 overflow-y-auto">
    <div className="max-w-[1300px] mx-auto px-6 py-5 pb-10">

      {/* ── Finding header ──────────────────────────────────────────────── */}
      <div className="mb-5 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3 flex-wrap mb-1">
          <MonoText className="text-base font-semibold text-slate-100">{finding.cveId}</MonoText>
          <SeverityBadge
            severity={finding.scannerSeverity}
            score={finding.scannerScore}
            size="md"
          />
          {finding.exploitAvailable && (
            <span className={`${S.badge.red} flex items-center gap-1`}>
              <ShieldAlert size={10} />
              Exploit Public
            </span>
          )}
          <span
            className={
              finding.exposure === 'Internet-Facing' ? S.badge.orange : S.badge.slate
            }
          >
            {finding.exposure}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">{finding.name}</h1>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="font-mono text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded">
            {finding.cvssVector}
          </span>
          <span className="text-xs text-slate-500">·</span>
          <span className="text-xs text-slate-500">
            First detected:{' '}
            <span className="font-mono text-slate-400">{finding.firstDetected}</span>
          </span>
        </div>

        {/* Scanner note for Log4j findings */}
        {isLog4j && (
          <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
            <Info size={11} className="flex-shrink-0 mt-0.5 text-slate-600" />
            <span>
              Scanner detection is version-based (Log4j 2.14.1 present). Environmental controls —
              configuration flags, network isolation — may reduce actual exploitability. Review
              mitigations and asset context before assigning a risk rating.
            </span>
          </div>
        )}
      </div>

      {/* ── MITIGATIONS DETECTED BANNER (most important content) ────────── */}
      {finding.mitigationsDetected ? (
        <div className="mb-6 rounded-lg border border-emerald-500/40 bg-emerald-500/6 p-5">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center mt-0.5">
              <CheckCircle size={16} className="text-emerald-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-sm font-bold text-emerald-400 uppercase tracking-wide">
                  Mitigations Detected
                </span>
                <span className="text-xs text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 rounded px-1.5 py-0.5">
                  Verify before assigning risk rating
                </span>
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                {finding.mitigationsDetected}
              </p>
              <p className="mt-2 text-xs text-emerald-600">
                Cross-reference with the asset's change history in the CMDB to confirm this
                mitigation is current and correctly applied.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 rounded-lg border border-slate-800 bg-slate-900/40 p-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Info size={14} />
            <span>
              <span className="font-medium text-slate-400">Mitigations Detected:</span> None — no
              configuration controls or network mitigations have been identified for this finding.
            </span>
          </div>
        </div>
      )}

      {/* ── THREAT INTELLIGENCE (core-banking only) ──────────────────────── */}
      {finding.threatIntel && (
        <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/5 p-5">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-red-500/15 border border-red-500/40 flex items-center justify-center mt-0.5">
              <Activity size={16} className="text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <span className="text-sm font-bold text-red-400 uppercase tracking-wide">
                  Threat Intelligence — Active Exploitation Detected
                </span>
                <span className="text-xs text-red-300 bg-red-500/15 border border-red-500/30 rounded px-2 py-0.5 font-semibold animate-pulse">
                  LIVE
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <div className={`${S.label} mb-1`}>Attempts</div>
                  <div className="text-2xl font-bold text-red-400 font-mono">
                    {finding.threatIntel.attempts}
                  </div>
                </div>
                <div>
                  <div className={`${S.label} mb-1`}>Timeframe</div>
                  <div className="text-xs text-slate-300 font-mono">
                    {finding.threatIntel.timeframe}
                  </div>
                </div>
                <div>
                  <div className={`${S.label} mb-1`}>Last Seen</div>
                  <div className="text-xs text-red-300 font-mono">{finding.threatIntel.lastSeen}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className={`${S.label} mb-2`}>Source IPs (ThreatConnect verified)</div>
                  <div className="space-y-1">
                    {finding.threatIntel.sources.map((src, i) => (
                      <div
                        key={i}
                        className="font-mono text-xs text-red-300 bg-red-500/8 rounded px-2 py-1"
                      >
                        {src}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className={`${S.label} mb-2`}>JNDI Payload Indicators</div>
                  <div className="space-y-1">
                    {finding.threatIntel.indicators.map((ind, i) => (
                      <div
                        key={i}
                        className="font-mono text-xs text-orange-300 bg-orange-500/8 rounded px-2 py-1 break-all"
                      >
                        {ind}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-red-500/20 flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Full event log available in SIEM · rule{' '}
                  <span className="font-mono text-red-400">LOG4J-JNDI-001</span>
                </span>
                <button
                  onClick={() => navigate({ view: 'siem' })}
                  className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
                >
                  View in SIEM →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Two-column main body ─────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-5">
        {/* Left col: CVE detail */}
        <div className="col-span-2 space-y-4">
          {/* CVE Description */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Info size={13} className="text-slate-400" />
              Vulnerability Description
            </div>
            <div className="prose prose-sm prose-invert max-w-none">
              {finding.description.split('\n\n').map((para, i) => (
                <p key={i} className="text-sm text-slate-300 leading-relaxed mb-3 last:mb-0">
                  {para}
                </p>
              ))}
            </div>
          </div>

          {/* Affected Versions */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <AlertTriangle size={13} className="text-yellow-400" />
              Affected Versions
            </div>
            <p className="text-sm text-slate-300 font-mono leading-relaxed">
              {finding.affectedVersions}
            </p>
            {isLog4j && (
              <div className="mt-3 p-3 bg-slate-800/60 rounded border border-slate-700">
                <div className="text-xs text-slate-400 font-semibold mb-1">
                  Detected on this asset
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded px-2 py-0.5">
                    Apache Log4j 2.14.1
                  </span>
                  <span className="text-xs text-slate-500">
                    — within affected range, remediation required
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Remediation */}
          <div className={`${S.card} p-5`}>
            <div className={`${S.sectionTitle} flex items-center gap-2`}>
              <Wrench size={13} className="text-cyan-400" />
              Remediation Options
            </div>
            <ol className="space-y-2.5">
              {finding.remediationOptions.map((opt, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400 font-mono flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-sm text-slate-300 leading-relaxed">{opt}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right col: metadata + asset */}
        <div className="col-span-1 space-y-4">
          {/* Finding metadata */}
          <div className={`${S.card} p-4`}>
            <div className={S.sectionTitle}>Finding Metadata</div>
            <div className="space-y-0">
              <MetaRow label="CVE ID">
                <MonoText className="text-xs">{finding.cveId}</MonoText>
              </MetaRow>
              <MetaRow label="Scanner Score">
                <SeverityBadge severity={finding.scannerSeverity} score={finding.scannerScore} />
              </MetaRow>
              <MetaRow label="CVSS Vector">
                <span className="font-mono text-xs text-slate-400 break-all">
                  {finding.cvssVector}
                </span>
              </MetaRow>
              <MetaRow label="Exposure">
                <div className="flex items-center gap-1.5">
                  {finding.exposure === 'Internet-Facing' ? (
                    <Globe size={11} className="text-orange-400" />
                  ) : (
                    <Server size={11} className="text-slate-400" />
                  )}
                  <span
                    className={`text-xs ${
                      finding.exposure === 'Internet-Facing'
                        ? 'text-orange-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {finding.exposure}
                  </span>
                </div>
              </MetaRow>
              <MetaRow label="JNDI Enabled">
                <span className={`text-xs ${finding.jndiEnabled ? 'text-red-400' : 'text-emerald-400'}`}>
                  {finding.jndiEnabled ? 'Yes' : 'No (disabled via config)'}
                </span>
              </MetaRow>
              <MetaRow label="Exploit Public">
                <span
                  className={`text-xs ${
                    finding.exploitAvailable ? 'text-red-400' : 'text-slate-400'
                  }`}
                >
                  {finding.exploitAvailable ? 'Yes — POC circulating' : 'No'}
                </span>
              </MetaRow>
              <MetaRow label="First Detected">
                <MonoText className="text-xs" dim>
                  {finding.firstDetected}
                </MonoText>
              </MetaRow>
            </div>
          </div>

          {/* Affected Asset card */}
          <div className={`${S.card} p-4`}>
            <div className={S.sectionTitle}>Affected Asset</div>
            {asset ? (
              <div className="space-y-2">
                <button
                  onClick={() =>
                    navigate({
                      view: 'asset-detail',
                      assetId: asset.id,
                      fromFindingId: finding.id,
                    })
                  }
                  className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 transition-colors group"
                >
                  <MonoText className="text-sm text-cyan-400 group-hover:text-cyan-300 transition-colors">
                    {asset.name}
                  </MonoText>
                  <ExternalLink size={11} className="flex-shrink-0" />
                </button>

                <div className="space-y-1.5 text-xs">
                  <div className="flex gap-2">
                    <span className="text-slate-500 w-20 flex-shrink-0">Type</span>
                    <span className="text-slate-300">{asset.type}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-500 w-20 flex-shrink-0">Owner</span>
                    <span className="text-slate-300">{asset.ownerTeam}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-500 w-20 flex-shrink-0">Tier</span>
                    <span className="text-slate-300">
                      Tier {asset.businessCriticalityTier}
                      {asset.businessCriticalityTier === 1 && ' — Revenue Critical'}
                      {asset.businessCriticalityTier === 2 && ' — Business Critical'}
                      {asset.businessCriticalityTier === 3 && ' — Operational'}
                      {asset.businessCriticalityTier === 4 && ' — Non-essential'}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-500 w-20 flex-shrink-0">Network</span>
                    <span className="font-mono text-slate-400 text-xs break-all">
                      {asset.networkSegment}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-slate-500 w-20 flex-shrink-0">Outbound</span>
                    <span
                      className={`text-xs ${
                        asset.outboundInternet ? 'text-orange-400' : 'text-emerald-400'
                      }`}
                    >
                      {asset.outboundInternet
                        ? 'Internet access enabled'
                        : 'No outbound internet — isolated'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() =>
                    navigate({
                      view: 'asset-detail',
                      assetId: asset.id,
                      fromFindingId: finding.id,
                    })
                  }
                  className="mt-2 w-full text-xs text-center py-1.5 border border-slate-700 rounded hover:border-cyan-500/50 hover:text-cyan-400 text-slate-400 transition-colors"
                >
                  View full CMDB record →
                </button>
              </div>
            ) : (
              <span className="text-slate-500 text-sm">Asset record not found</span>
            )}
          </div>

          {/* Threat intel summary (if present) */}
          {finding.threatIntel && (
            <div className="bg-red-500/8 border border-red-500/30 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Activity size={12} className="text-red-400" />
                <span className="text-xs font-bold text-red-400 uppercase tracking-wide">
                  Active Exploitation
                </span>
              </div>
              <p className="text-xs text-slate-300">
                <span className="text-red-300 font-semibold">{finding.threatIntel.attempts}</span>{' '}
                exploitation attempts detected in the last 6 hours.{' '}
                <span className="text-slate-400">
                  Last attempt: {finding.threatIntel.lastSeen}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
      </div>
    </div>
  )
}
