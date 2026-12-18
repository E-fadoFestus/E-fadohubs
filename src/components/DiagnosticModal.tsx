import React, { useState } from 'react';
import { X, Copy, Check, Server, Globe, Shield, Database, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { NEW_BACKEND_URL, NEW_PROJECT_ID, getBackendUrl } from '../config/backend';

interface DiagnosticModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DiagnosticModal: React.FC<DiagnosticModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'unknown';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'unknown';
  const port = typeof window !== 'undefined' ? window.location.port || 'Default (80/443)' : 'unknown';

  const metaEnv: Record<string, unknown> = (() => {
    try {
      return (import.meta as any).env || {};
    } catch {
      return {};
    }
  })();

  const isConfigured = (val: unknown) =>
    typeof val === 'string' && val.trim().length > 0;

  // Boolean-only health checks — never print raw keys or env values in the browser
  const envChecks = [
    {
      label: 'Firebase API Key',
      configured: isConfigured((firebaseConfig as any).apiKey) || isConfigured(metaEnv.VITE_FIREBASE_API_KEY),
      detail: 'Redacted for browser safety',
    },
    {
      label: 'Firebase Project ID',
      configured: isConfigured(firebaseConfig.projectId),
      detail: firebaseConfig.projectId || 'Not set',
    },
    {
      label: 'OAuth Client',
      configured: isConfigured((firebaseConfig as any).oAuthClientId),
      detail: isConfigured((firebaseConfig as any).oAuthClientId) ? 'Configured (Redacted)' : 'Not set',
    },
    {
      label: 'App Check / reCAPTCHA',
      configured: isConfigured((firebaseConfig as any).recaptchaSiteKey),
      detail: isConfigured((firebaseConfig as any).recaptchaSiteKey) ? 'Configured (Redacted)' : 'Not configured',
    },
    {
      label: 'Backend API Origin',
      configured: isConfigured(NEW_BACKEND_URL),
      detail: NEW_BACKEND_URL || 'Relative same-origin (/api/*)',
    },
    {
      label: 'Flutterwave Public Key Env',
      configured: isConfigured(metaEnv.VITE_FLUTTERWAVE_PUBLIC_KEY),
      detail: isConfigured(metaEnv.VITE_FLUTTERWAVE_PUBLIC_KEY) ? 'Configured via Env (Redacted)' : 'Using standard runtime config',
    },
    {
      label: 'Paystack Public Env',
      configured: isConfigured(metaEnv.VITE_PAYSTACK_PUBLIC_KEY),
      detail: isConfigured(metaEnv.VITE_PAYSTACK_PUBLIC_KEY) ? 'Configured via Env (Redacted)' : 'Managed server-side',
    },
  ];

  const safeProjectSummary = {
    projectId: firebaseConfig.projectId || NEW_PROJECT_ID,
    authDomain: firebaseConfig.authDomain || 'Not set',
    storageBucket: firebaseConfig.storageBucket || 'Not set',
    firestoreDatabaseId: (firebaseConfig as any).firestoreDatabaseId || '(default)',
    apiKey: '[REDACTED]',
    appId: '[REDACTED]',
    oAuthClientId: '[REDACTED]',
  };

  const backendEndpoints = {
    baseUrl: NEW_BACKEND_URL || '(same origin)',
    opayInitialize: getBackendUrl('/api/opay/initialize'),
    opayStatus: getBackendUrl('/api/opay/status/[reference]'),
    flutterwaveInitialize: getBackendUrl('/api/flutterwave/initialize'),
    flutterwaveSubaccount: getBackendUrl('/api/flutterwave/subaccount'),
    verifyBank: getBackendUrl('/api/verify-bank'),
    cloudFunctionsRegion: `us-central1 (${NEW_PROJECT_ID})`,
  };

  const redactedSummaryText = [
    '=== EFADO SYSTEM HEALTH SUMMARY (REDACTED - CEO ONLY) ===',
    `Checked At: ${new Date().toISOString()}`,
    `Mode: ${metaEnv.PROD ? 'Production' : 'Development'}`,
    '',
    '1. HOST & ORIGIN:',
    `- Hostname: ${hostname}`,
    `- Origin: ${origin}`,
    `- Port: ${port}`,
    '',
    '2. CONFIGURATION CHECKS (VALUES REDACTED):',
    ...envChecks.map((c) => `- ${c.label}: ${c.configured ? 'OK' : 'Not set'} (${c.detail})`),
    '',
    '3. FIREBASE PROJECT SUMMARY:',
    `- Project ID: ${safeProjectSummary.projectId}`,
    `- Auth Domain: ${safeProjectSummary.authDomain}`,
    `- Storage Bucket: ${safeProjectSummary.storageBucket}`,
    `- Firestore DB: ${safeProjectSummary.firestoreDatabaseId}`,
    '- API Key: [REDACTED]',
    '- App ID: [REDACTED]',
    '- OAuth Client ID: [REDACTED]',
    '',
    '4. API ENDPOINTS:',
    `- Base URL: ${backendEndpoints.baseUrl}`,
    `- Verify Bank: ${backendEndpoints.verifyBank}`,
    `- Cloud Functions: ${backendEndpoints.cloudFunctionsRegion}`,
    '======================================================',
  ].join('\n');

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(redactedSummaryText)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      })
      .catch(() => {
        setCopied(false);
      });
  };

  return (
    <div className="fixed inset-0 z-[320] flex items-center justify-center p-3 sm:p-6 bg-blue-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-sm text-slate-900">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-4 bg-emerald-700 text-white border-b border-emerald-600 shrink-0 gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-800 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4 text-sky-200" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                System Health &amp; Diagnostics
              </h2>
              <p className="text-xs text-emerald-100 truncate">
                CEO-only view • Sensitive keys and environment values are hidden
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copyToClipboard}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-purple-700 hover:bg-purple-600 text-white font-semibold rounded-xl transition-colors text-xs shadow-sm cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-emerald-100 hover:text-white hover:bg-emerald-600 rounded-xl transition-colors cursor-pointer"
              aria-label="Close diagnostics"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 overflow-y-auto space-y-4 bg-gradient-to-br from-sky-50 to-emerald-50">
          {/* 1. Hostname & Runtime */}
          <section className="bg-emerald-50 p-4 rounded-2xl border border-emerald-300 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Globe className="w-4 h-4 text-purple-700" />
              <span>1. Host &amp; Runtime Mode</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 block mb-0.5">Hostname</span>
                <span className="text-slate-900 font-mono font-semibold break-all">{hostname}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 block mb-0.5">Origin</span>
                <span className="text-slate-900 font-mono font-semibold break-all">{origin}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 block mb-0.5">Port</span>
                <span className="text-slate-900 font-mono font-semibold">{port}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 block mb-0.5">Build Mode</span>
                <span className="text-emerald-700 font-bold">
                  {metaEnv.PROD ? 'Production' : 'Development'}
                </span>
              </div>
            </div>
          </section>

          {/* 2. Redacted Configuration Checks */}
          <section className="bg-emerald-50 p-4 rounded-2xl border border-emerald-300 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Shield className="w-4 h-4 text-emerald-700" />
              <span>2. Configuration Status (Secrets Hidden)</span>
            </div>
            <div className="divide-y divide-emerald-200 rounded-xl border border-emerald-200 bg-white">
              {envChecks.map((check) => (
                <div key={check.label} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{check.label}</p>
                    <p className="text-slate-600 truncate">{check.detail}</p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-semibold shrink-0 ${
                      check.configured
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}
                  >
                    {check.configured ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Configured</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Not Set</span>
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* 3. Firebase Project Metadata (Safe) */}
          <section className="bg-emerald-50 p-4 rounded-2xl border border-emerald-300 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Database className="w-4 h-4 text-blue-700" />
              <span>3. Firebase Project Summary</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 font-sans block mb-0.5">Project ID</span>
                <span className="text-slate-900 font-semibold break-all">{safeProjectSummary.projectId}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 font-sans block mb-0.5">Auth Domain</span>
                <span className="text-slate-900 font-semibold break-all">{safeProjectSummary.authDomain}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 font-sans block mb-0.5">Firestore DB</span>
                <span className="text-slate-900 font-semibold break-all">{safeProjectSummary.firestoreDatabaseId}</span>
              </div>
              <div className="bg-white p-3 rounded-xl border border-emerald-200">
                <span className="text-slate-500 font-sans block mb-0.5">API Key / App ID / OAuth</span>
                <span className="text-slate-600">[REDACTED FOR SECURITY]</span>
              </div>
            </div>
          </section>

          {/* 4. Backend API Endpoints */}
          <section className="bg-emerald-50 p-4 rounded-2xl border border-emerald-300 space-y-3 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
              <Server className="w-4 h-4 text-purple-700" />
              <span>4. Backend API Routes</span>
            </div>
            <div className="bg-white p-3.5 rounded-xl border border-emerald-200 space-y-1.5 text-xs font-mono text-slate-800">
              <div><span className="text-blue-700 font-bold">Base URL:</span> {backendEndpoints.baseUrl}</div>
              <div><span className="text-blue-700 font-bold">OPay Initialize:</span> {backendEndpoints.opayInitialize}</div>
              <div><span className="text-blue-700 font-bold">OPay Status:</span> {backendEndpoints.opayStatus}</div>
              <div><span className="text-blue-700 font-bold">Flutterwave Initialize:</span> {backendEndpoints.flutterwaveInitialize}</div>
              <div><span className="text-blue-700 font-bold">Bank Verification:</span> {backendEndpoints.verifyBank}</div>
              <div><span className="text-blue-700 font-bold">Cloud Functions:</span> {backendEndpoints.cloudFunctionsRegion}</div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
