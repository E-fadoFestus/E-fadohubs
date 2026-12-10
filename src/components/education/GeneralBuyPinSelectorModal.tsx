import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  ShoppingCart,
  ShieldCheck,
  Loader2,
  ArrowRight,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { getBackendUrl } from '../../config/backend';
import {
  DEFAULT_PIN_PRICING,
  getSinglePackagesWithPricing,
  getCentrePackagesWithPricing,
  mergeJambPinPricing,
} from '../../constants/jambPinConfig';
import {
  DEFAULT_NECO_PIN_PRICING,
  getNecoSinglePackagesWithPricing,
  getNecoCentrePackagesWithPricing,
  mergeNecoPinPricing,
} from '../../constants/necoPinConfig';
import {
  DEFAULT_WAEC_PIN_PRICING,
  getWaecSinglePackagesWithPricing,
  getWaecCentrePackagesWithPricing,
  mergeWaecPinPricing,
} from '../../constants/waecPinConfig';
import {
  DEFAULT_POST_UTME_PIN_PRICING,
  getPostUtmeSinglePackagesWithPricing,
  getPostUtmeCentrePackagesWithPricing,
  mergePostUtmePinPricing,
} from '../../constants/postUtmePinConfig';
import {
  DEFAULT_JOB_PIN_PRICING,
  getJobSinglePackagesWithPricing,
  getJobCentrePackagesWithPricing,
  mergeJobPinPricing,
} from '../../constants/jobPinConfig';

export type GeneralPinSectorCode =
  | 'JAMB'
  | 'NECO'
  | 'WAEC'
  | 'POSTUTME_POLY'
  | 'POSTUTME_UNI'
  | 'JOB';

export const ADMIN_PIN_SECTOR_OPTIONS: Array<{
  code: GeneralPinSectorCode;
  label: string;
  buyConfigEndpoint: string;
  scopeDescription: string;
}> = [
  {
    code: 'JAMB',
    label: 'JAMB',
    buyConfigEndpoint: '/api/jamb-pins/buy-config',
    scopeDescription: 'Unlocks EFADO JAMB UTME CBT only',
  },
  {
    code: 'NECO',
    label: 'NECO',
    buyConfigEndpoint: '/api/neco-pins/buy-config',
    scopeDescription: 'Unlocks EFADO NECO SSCE CBT only',
  },
  {
    code: 'WAEC',
    label: 'WAEC',
    buyConfigEndpoint: '/api/waec-pins/buy-config',
    scopeDescription: 'Unlocks EFADO WAEC WASSCE CBT only',
  },
  {
    code: 'POSTUTME_POLY',
    label: 'Post UTME Polytechnic',
    buyConfigEndpoint: '/api/post-utme-pins/buy-config',
    scopeDescription: 'Unlocks EFADO Post UTME Polytechnic CBT only',
  },
  {
    code: 'POSTUTME_UNI',
    label: 'Post UTME University',
    buyConfigEndpoint: '/api/post-utme-pins/buy-config',
    scopeDescription: 'Unlocks EFADO Post UTME University CBT only',
  },
  {
    code: 'JOB',
    label: 'Job Interview & CBT',
    buyConfigEndpoint: '/api/job-pins/buy-config',
    scopeDescription: 'Unlocks EFADO Job Interview & CBT only',
  },
];

interface ResolvedSectorPackageOption {
  id: string;
  type: 'SINGLE' | 'CENTRE';
  label: string;
  priceNgn: number;
  durationDays: number;
  maxStudents?: number;
}

interface GeneralBuyPinSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSectorCheckout: (sector: GeneralPinSectorCode, packageId?: string) => void;
}

function resolvePackagesFromPricing(
  sector: GeneralPinSectorCode,
  rawPricing?: any
): {
  single: ResolvedSectorPackageOption[];
  centre: ResolvedSectorPackageOption[];
} {
  if (sector === 'JAMB') {
    const merged = mergeJambPinPricing(rawPricing || DEFAULT_PIN_PRICING);
    return {
      single: getSinglePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'SINGLE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
      })),
      centre: getCentrePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'CENTRE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
        maxStudents: p.maxStudents,
      })),
    };
  }
  if (sector === 'NECO') {
    const merged = mergeNecoPinPricing(rawPricing || DEFAULT_NECO_PIN_PRICING);
    return {
      single: getNecoSinglePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'SINGLE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
      })),
      centre: getNecoCentrePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'CENTRE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
        maxStudents: p.maxStudents,
      })),
    };
  }
  if (sector === 'WAEC') {
    const merged = mergeWaecPinPricing(rawPricing || DEFAULT_WAEC_PIN_PRICING);
    return {
      single: getWaecSinglePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'SINGLE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
      })),
      centre: getWaecCentrePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'CENTRE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
        maxStudents: p.maxStudents,
      })),
    };
  }
  if (sector === 'POSTUTME_POLY' || sector === 'POSTUTME_UNI') {
    const merged = mergePostUtmePinPricing(rawPricing || DEFAULT_POST_UTME_PIN_PRICING);
    return {
      single: getPostUtmeSinglePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'SINGLE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
      })),
      centre: getPostUtmeCentrePackagesWithPricing(merged).map((p) => ({
        id: p.id,
        type: 'CENTRE' as const,
        label: p.label,
        priceNgn: p.priceNgn,
        durationDays: p.durationDays,
        maxStudents: p.maxStudents,
      })),
    };
  }
  const merged = mergeJobPinPricing(rawPricing || DEFAULT_JOB_PIN_PRICING);
  return {
    single: getJobSinglePackagesWithPricing(merged).map((p) => ({
      id: p.id,
      type: 'SINGLE' as const,
      label: p.label,
      priceNgn: p.priceNgn,
      durationDays: p.durationDays,
    })),
    centre: getJobCentrePackagesWithPricing(merged).map((p) => ({
      id: p.id,
      type: 'CENTRE' as const,
      label: p.label,
      priceNgn: p.priceNgn,
      durationDays: p.durationDays,
      maxStudents: p.maxStudents,
    })),
  };
}

export const GeneralBuyPinSelectorModal: React.FC<GeneralBuyPinSelectorModalProps> = ({
  isOpen,
  onClose,
  onSelectSectorCheckout,
}) => {
  const [selectedSector, setSelectedSector] = useState<GeneralPinSectorCode | ''>('');
  const [selectedPkgId, setSelectedPkgId] = useState<string>('');
  const [loadingPrice, setLoadingPrice] = useState<boolean>(false);
  const [priceError, setPriceError] = useState<string | null>(null);
  const [pricingBySector, setPricingBySector] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!isOpen) {
      setSelectedSector('');
      setSelectedPkgId('');
      setPriceError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !selectedSector) return;
    const option = ADMIN_PIN_SECTOR_OPTIONS.find((o) => o.code === selectedSector);
    if (!option) return;

    let active = true;
    setLoadingPrice(true);
    setPriceError(null);

    fetch(getBackendUrl(option.buyConfigEndpoint))
      .then((res) => res.json().catch(() => ({})))
      .then((data) => {
        if (!active) return;
        if (data?.pricing) {
          setPricingBySector((prev) => ({
            ...prev,
            [selectedSector]: data.pricing,
          }));
        } else if (!data?.ok) {
          setPriceError('Using current Admin plan pricing.');
        }
      })
      .catch(() => {
        if (!active) return;
        setPriceError('Offline or slow network — showing synced Admin plan rates.');
      })
      .finally(() => {
        if (active) setLoadingPrice(false);
      });

    return () => {
      active = false;
    };
  }, [isOpen, selectedSector]);

  const activeOption = useMemo(
    () => ADMIN_PIN_SECTOR_OPTIONS.find((o) => o.code === selectedSector) || null,
    [selectedSector]
  );

  const sectorPackages = useMemo(() => {
    if (!selectedSector) return null;
    return resolvePackagesFromPricing(selectedSector, pricingBySector[selectedSector]);
  }, [selectedSector, pricingBySector]);

  useEffect(() => {
    if (!sectorPackages) {
      setSelectedPkgId('');
      return;
    }
    const defaultPkg = sectorPackages.single[1] || sectorPackages.single[0];
    setSelectedPkgId(defaultPkg?.id || '');
  }, [selectedSector, sectorPackages]);

  const chosenPackage = useMemo(() => {
    if (!sectorPackages) return null;
    const all = [...sectorPackages.single, ...sectorPackages.centre];
    return all.find((p) => p.id === selectedPkgId) || sectorPackages.single[0] || null;
  }, [sectorPackages, selectedPkgId]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[130] bg-slate-950/75 backdrop-blur-sm p-4 flex items-center justify-center overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="bg-gradient-to-r from-[#0A4D2E] via-[#0F693F] to-[#0A4D2E] text-white px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5 text-[#FDE047]" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black leading-tight">
                Buy Exam / CBT PIN
              </h2>
              <p className="text-[11px] text-emerald-100 font-semibold">
                1 PIN unlocks ONLY the sector you choose below
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
            aria-label="Close selector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="general-pin-sector-select"
              className="block text-sm font-black text-[#0A1D4E]"
            >
              Which PIN do you want to buy?
            </label>
            <select
              id="general-pin-sector-select"
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value as GeneralPinSectorCode | '')}
              className="w-full px-4 py-3 rounded-xl border-2 border-[#0A4D2E]/30 bg-white text-sm font-black text-[#0A1D4E] focus:outline-none focus:ring-2 focus:ring-[#0A4D2E] cursor-pointer"
            >
              <option value="">-- Select a Sector (Required) --</option>
              {ADMIN_PIN_SECTOR_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] font-semibold text-slate-500">
              Please select the exact exam or CBT portal you want to unlock before payment.
            </p>
          </div>

          {!selectedSector ? (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-xs font-bold text-amber-950 flex items-start gap-2.5">
              <KeyRound className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Select a sector from the dropdown above (<strong>JAMB</strong>, <strong>NECO</strong>,{' '}
                <strong>WAEC</strong>, <strong>Post UTME Polytechnic</strong>,{' '}
                <strong>Post UTME University</strong>, or <strong>Job Interview &amp; CBT</strong>)
                to view the Admin price and continue to payment.
              </span>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-black text-[#0A4D2E]">
                    Selected Sector: {activeOption?.label}
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-800">
                    {activeOption?.scopeDescription}. Will NOT open other sectors.
                  </p>
                </div>
                {loadingPrice && <Loader2 className="w-4 h-4 animate-spin text-[#0A4D2E] shrink-0" />}
              </div>

              {priceError && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{priceError}</span>
                </div>
              )}

              {sectorPackages && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-black uppercase tracking-wider text-slate-600">
                      Admin {activeOption?.label} PIN Prices
                    </p>
                    {chosenPackage && (
                      <span className="text-sm font-black text-[#0A4D2E] tabular-nums">
                        ₦{chosenPackage.priceNgn.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
                    {sectorPackages.single.map((pkg) => {
                      const active = chosenPackage?.id === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPkgId(pkg.id)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            active
                              ? 'border-[#0A4D2E] bg-emerald-50 ring-2 ring-[#0A4D2E]/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">
                              Single PIN — {pkg.label}
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500">
                              1 Student / 1 Device • {pkg.durationDays} {pkg.durationDays === 1 ? 'Day' : 'Days'}
                            </p>
                          </div>
                          <span className="text-sm font-black text-[#0A4D2E] tabular-nums shrink-0">
                            ₦{pkg.priceNgn.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}

                    {sectorPackages.centre.map((pkg) => {
                      const active = chosenPackage?.id === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setSelectedPkgId(pkg.id)}
                          className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                            active
                              ? 'border-amber-600 bg-amber-50 ring-2 ring-amber-500/20'
                              : 'border-slate-200 bg-white hover:bg-slate-50'
                          }`}
                        >
                          <div>
                            <p className="text-xs sm:text-sm font-black text-[#0A1D4E]">
                              Centre PIN — {pkg.maxStudents} Students
                            </p>
                            <p className="text-[11px] font-semibold text-slate-500">
                              Tutorial Centre / School • {pkg.durationDays} Days
                            </p>
                          </div>
                          <span className="text-sm font-black text-amber-800 tabular-nums shrink-0">
                            ₦{pkg.priceNgn.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={!selectedSector || loadingPrice}
              onClick={() => {
                if (!selectedSector) return;
                onSelectSectorCheckout(selectedSector, chosenPackage?.id);
              }}
              className="flex-1 py-3.5 px-5 rounded-xl bg-[#0A4D2E] hover:bg-[#083D24] disabled:opacity-45 disabled:cursor-not-allowed text-white text-sm font-black flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <span>
                {activeOption
                  ? `Buy ${activeOption.label} PIN${chosenPackage ? ` (₦${chosenPackage.priceNgn.toLocaleString()})` : ''}`
                  : 'Select a Sector Above First'}
              </span>
              <ArrowRight className="w-4 h-4 text-[#FDE047]" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-3.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 pt-1">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Prices are synced directly from EFADO Admin settings.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
