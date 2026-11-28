import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Camera,
  CheckCircle2,
  FileText,
  Globe,
  Hammer,
  Loader2,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X
} from 'lucide-react';
import type {
  PricingUnit,
  ServiceCorpsSection,
  ServiceCorpsWorker,
  SkillCategoryGroup,
  UploadedFileRef,
  WorkerPortfolioItem
} from '../../types/serviceCorps';
import {
  addCustomSkill,
  formatNaira,
  saveWorkerProfile,
  uploadServiceCorpsFile
} from './serviceCorpsApi';
import { SERVICE_CORPS_LOCATIONS_SUGGESTIONS } from './ServiceCorpsSkillCatalog';

interface ServiceCorpsRegistrationModalProps {
  existingWorker: ServiceCorpsWorker | null;
  defaultSection: ServiceCorpsSection;
  skillGroups: SkillCategoryGroup[];
  customSkills: Array<{ skill: string; section: ServiceCorpsSection }>;
  userName: string;
  userPhone?: string;
  onSkillAdded: (skill: string, section: ServiceCorpsSection) => void;
  onSaved: (worker: ServiceCorpsWorker) => void;
  onClose: () => void;
}

export const ServiceCorpsRegistrationModal: React.FC<ServiceCorpsRegistrationModalProps> = ({
  existingWorker,
  defaultSection,
  skillGroups,
  customSkills,
  userName,
  userPhone,
  onSkillAdded,
  onSaved,
  onClose
}) => {
  const [section, setSection] = useState<ServiceCorpsSection>(existingWorker?.section || defaultSection);
  const [name, setName] = useState(existingWorker?.name || userName || '');
  const [phone, setPhone] = useState(existingWorker?.phone || userPhone || '');
  const [photoUrl, setPhotoUrl] = useState(existingWorker?.photoUrl || '');
  const [country, setCountry] = useState(existingWorker?.location?.country || 'Nigeria');
  const [state, setState] = useState(existingWorker?.location?.state || 'Delta State');
  const [city, setCity] = useState(existingWorker?.location?.city || 'Warri');
  const [village, setVillage] = useState(existingWorker?.location?.village || '');
  const [address, setAddress] = useState(existingWorker?.location?.address || '');
  const [scope, setScope] = useState<'Local' | 'International' | 'Both'>(existingWorker?.location?.scope || 'Both');

  const [selectedSkills, setSelectedSkills] = useState<string[]>(existingWorker?.skills || []);
  const [skillFilter, setSkillFilter] = useState('');
  const [newSkillText, setNewSkillText] = useState('');
  const [addingSkill, setAddingSkill] = useState(false);

  const [yearsExperience, setYearsExperience] = useState<number>(existingWorker?.yearsExperience ?? 2);
  const [headline, setHeadline] = useState(existingWorker?.headline || '');
  const [about, setAbout] = useState(existingWorker?.about || '');
  const [whatYouCanDoText, setWhatYouCanDoText] = useState((existingWorker?.whatYouCanDo || []).join('\n'));
  const [whatYouHaveDoneText, setWhatYouHaveDoneText] = useState((existingWorker?.whatYouHaveDoneBefore || []).join('\n'));

  const [pricingUnit, setPricingUnit] = useState<PricingUnit>(existingWorker?.pricingUnit || 'PER_JOB');
  const [rateNgn, setRateNgn] = useState<string>(existingWorker?.rateNgn ? String(existingWorker.rateNgn) : '15000');

  const [cvFile, setCvFile] = useState<UploadedFileRef | null>(existingWorker?.cvFile || null);
  const [certificates, setCertificates] = useState<UploadedFileRef[]>(existingWorker?.certificates || []);
  const [portfolio, setPortfolio] = useState<WorkerPortfolioItem[]>(existingWorker?.portfolio || []);
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [portfolioDesc, setPortfolioDesc] = useState('');

  const [payoutPreference, setPayoutPreference] = useState<'wallet' | 'bank'>(existingWorker?.payoutPreference || 'wallet');
  const [bankName, setBankName] = useState(existingWorker?.bankName || '');
  const [accountName, setAccountName] = useState(existingWorker?.accountName || '');
  const [accountNumber, setAccountNumber] = useState('');

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const relevantGroups = [
    ...skillGroups.filter((g) => g.section === section),
    ...skillGroups.filter((g) => g.section !== section)
  ];

  const customForList = customSkills.filter(
    (cs) => !skillFilter.trim() || cs.skill.toLowerCase().includes(skillFilter.trim().toLowerCase())
  );

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleAddCustomSkill = async () => {
    const clean = newSkillText.trim();
    if (clean.length < 2) {
      setErrorMsg('Enter a skill name (at least 2 letters) before adding.');
      return;
    }
    setAddingSkill(true);
    setErrorMsg(null);
    try {
      const res = await addCustomSkill(clean, section);
      onSkillAdded(res.skill, res.section);
      if (!selectedSkills.includes(res.skill)) {
        setSelectedSkills((prev) => [...prev, res.skill]);
      }
      setNewSkillText('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not add custom skill.');
    } finally {
      setAddingSkill(false);
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot('avatar');
    setErrorMsg(null);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'avatar');
      setPhotoUrl(uploaded.url);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not upload profile photo.');
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleUploadCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot('cv');
    setErrorMsg(null);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'cv');
      setCvFile(uploaded);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not upload CV.');
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleUploadCert = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot('cert');
    setErrorMsg(null);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'certificate');
      setCertificates((prev) => [...prev, uploaded]);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not upload certificate.');
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleUploadPortfolio = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlot('portfolio');
    setErrorMsg(null);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'portfolio');
      const item: WorkerPortfolioItem = {
        id: `PF-${Date.now()}`,
        title: portfolioTitle.trim() || `${selectedSkills[0] || 'Work'} Project`,
        description: portfolioDesc.trim() || 'Completed work proof',
        imageUrl: uploaded.url,
        fileId: uploaded.fileId,
        uploadedAt: new Date().toISOString()
      };
      setPortfolio((prev) => [...prev, item]);
      setPortfolioTitle('');
      setPortfolioDesc('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not upload portfolio photo.');
    } finally {
      setUploadingSlot(null);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!photoUrl) {
      setErrorMsg('Upload a real profile headshot photo first (clients verify your face on arrival).');
      return;
    }
    if (selectedSkills.length === 0) {
      setErrorMsg('Click at least 1 skill from the skill list (or add your own skill).');
      return;
    }
    if (Number(rateNgn || 0) <= 0) {
      setErrorMsg('Enter a valid service rate in NGN.');
      return;
    }

    setSaving(true);
    try {
      const res = await saveWorkerProfile({
        section,
        name: name.trim(),
        phone: phone.trim(),
        photoUrl,
        location: {
          country: country.trim() || 'Nigeria',
          state: state.trim(),
          city: city.trim(),
          village: village.trim(),
          address: address.trim(),
          scope
        },
        skills: selectedSkills,
        yearsExperience: Number(yearsExperience || 0),
        headline: headline.trim(),
        about: about.trim(),
        whatYouCanDo: whatYouCanDoText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        whatYouHaveDoneBefore: whatYouHaveDoneText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        cvFile,
        certificates,
        portfolio,
        pricingUnit,
        rateNgn: Number(rateNgn),
        payoutPreference,
        bankName,
        accountName,
        accountNumber
      });
      onSaved(res.worker);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not save worker profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#FAF5FF] border border-pink-200 rounded-3xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl text-black">
        {/* Top Modal Bar */}
        <div className="sticky top-0 z-20 bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white px-5 py-4 flex items-center justify-between gap-3 rounded-t-3xl">
          <div>
            <h2 className="text-base sm:text-lg font-black tracking-tight">
              {existingWorker ? 'Edit Your Worker / Freelancer Profile' : 'Register as Worker or Freelancer'}
            </h2>
            <p className="text-[11px] sm:text-xs text-blue-100 font-medium">
              All photos, CV, certificates &amp; portfolio save directly to EFADO backend storage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white shrink-0"
            aria-label="Close registration"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-bold text-[#DC2626]">
              {errorMsg}
            </div>
          )}

          {/* Section Picker: Artisans vs Freelancers */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 space-y-2.5">
            <label className="text-xs font-black text-black">Which Section Are You Joining?</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSection('ARTISAN')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                  section === 'ARTISAN'
                    ? 'border-[#2563EB] bg-gradient-to-r from-purple-50 to-pink-50 shadow-sm'
                    : 'border-pink-100 bg-white hover:border-pink-300'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                  <Hammer className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-black">Section 1: Artisans &amp; Home Services</div>
                  <div className="text-[11px] text-black/65">Plumber, Electrician, Mechanic, Farmer, Cook, Welder...</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSection('FREELANCER')}
                className={`p-3.5 rounded-2xl border-2 text-left transition-all flex items-center gap-3 ${
                  section === 'FREELANCER'
                    ? 'border-[#7C3AED] bg-gradient-to-r from-purple-50 to-pink-50 shadow-sm'
                    : 'border-pink-100 bg-white hover:border-pink-300'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-black text-black">Section 2: Freelancers Online</div>
                  <div className="text-[11px] text-black/65">Web Developer, Graphic Designer, Video Editor, Writer...</div>
                </div>
              </button>
            </div>
          </div>

          {/* Photo + Identity + Phone + Location */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-black text-black flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#2563EB]" />
              <span>1. Face Photo, Name, Phone &amp; Location</span>
            </h3>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-pink-200">
              <div className="w-24 h-24 rounded-2xl bg-white border-2 border-[#F59E0B] overflow-hidden flex items-center justify-center shrink-0">
                {photoUrl ? (
                  <img src={photoUrl} alt="Worker Headshot" className="w-full h-full object-cover" />
                ) : (
                  <Camera className="w-8 h-8 text-purple-300" />
                )}
              </div>
              <div className="space-y-2 text-center sm:text-left flex-1">
                <p className="text-xs font-extrabold text-black">
                  Clear Front Face Photo (Shown on Arrival Verification)
                </p>
                <p className="text-[11px] text-black/70">
                  Customers match your face photo with your 6-digit Secret Arrival Code before work starts.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black cursor-pointer">
                  {uploadingSlot === 'avatar' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{photoUrl ? 'Change Face Photo' : 'Upload Face Photo'}</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUploadPhoto} />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Full Name / Trade Name *</label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Chukwudi Okafor"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  Phone Number * <span className="text-[10px] font-bold text-[#2563EB]">(Hidden until customer pays Escrow)</span>
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 08031234567"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Country *</label>
                <input
                  required
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Nigeria"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">State / Region *</label>
                <input
                  required
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Delta State"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">City / Town / LGA *</label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Warri"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Village / Community / Remote Scope</label>
                <input
                  type="text"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  placeholder="e.g. Effurun or Worldwide Remote"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Quick Location Fill</label>
                <select
                  value=""
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) return;
                    const parts = val.split(',').map((p) => p.trim());
                    if (parts.length >= 2) {
                      setCity(parts[0]);
                      setState(parts[1]);
                    } else {
                      setCity(val);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black"
                >
                  <option value="">Choose popular area...</option>
                  {SERVICE_CORPS_LOCATIONS_SUGGESTIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Work Coverage</label>
                <select
                  value={scope}
                  onChange={(e) => setScope(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black"
                >
                  <option value="Both">Local On-Site &amp; Global Remote</option>
                  <option value="Local">Local / Town / Village Only</option>
                  <option value="International">International / Remote Only</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-extrabold text-black mb-1">Workshop / Street Landmark (Optional)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Airport Road, opposite EFADO Office, Warri"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 bg-white text-sm font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          </div>

          {/* Clickable Full Skills List + Search + Add My Skill */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-black flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#7C3AED]" />
                <span>2. Click Your Skills ({selectedSkills.length} Selected)</span>
              </h3>
              <span className="text-[11px] font-bold text-[#2563EB]">Urban + Rural + Local + World</span>
            </div>

            {selectedSkills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-2.5 rounded-xl bg-purple-50 border border-pink-200">
                {selectedSkills.map((sk) => (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(sk)}
                    className="px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-xs font-extrabold flex items-center gap-1"
                  >
                    <span>{sk}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-black/45 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  placeholder="Search skill (e.g. Plumber, Welder, Web)..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkillText}
                  onChange={(e) => setNewSkillText(e.target.value)}
                  placeholder="Skill not listed? Type your skill..."
                  className="flex-1 px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black focus:outline-none focus:border-[#7C3AED]"
                />
                <button
                  type="button"
                  disabled={addingSkill}
                  onClick={handleAddCustomSkill}
                  className="px-3 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black flex items-center gap-1 shrink-0"
                >
                  {addingSkill ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                  <span>Add My Skill</span>
                </button>
              </div>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
              {customForList.length > 0 && (
                <div>
                  <div className="text-[11px] font-black text-[#7C3AED] mb-1.5">Community Added Skills</div>
                  <div className="flex flex-wrap gap-1.5">
                    {customForList.map((cs) => {
                      const active = selectedSkills.includes(cs.skill);
                      return (
                        <button
                          key={cs.skill}
                          type="button"
                          onClick={() => toggleSkill(cs.skill)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                            active
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : 'bg-purple-50 text-black border-pink-200 hover:border-[#2563EB]'
                          }`}
                        >
                          {active ? '✓ ' : ''}
                          {cs.skill}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {relevantGroups.map((group) => {
                const matching = group.skills.filter(
                  (s) => !skillFilter.trim() || s.toLowerCase().includes(skillFilter.trim().toLowerCase())
                );
                if (matching.length === 0) return null;
                return (
                  <div key={group.id}>
                    <div className="text-[11px] font-black text-black/75 mb-1.5">
                      {group.name} · <span className="text-[#2563EB]">{group.regionTag}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {matching.map((skill) => {
                        const active = selectedSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() => toggleSkill(skill)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                              active
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-gradient-to-r from-purple-50/70 to-pink-50/70 text-black border-pink-200 hover:border-[#2563EB]'
                            }`}
                          >
                            {active ? '✓ ' : ''}
                            {skill}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Experience, Pricing, About, What You Can Do, Past Work */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 sm:p-5 space-y-3.5">
            <h3 className="text-sm font-black text-black">3. Experience, Pricing &amp; LinkedIn Profile Bio</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Years Experience *</label>
                <input
                  required
                  type="number"
                  min={0}
                  max={60}
                  value={yearsExperience}
                  onChange={(e) => setYearsExperience(Number(e.target.value || 0))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm font-semibold text-black"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">Price Type *</label>
                <select
                  value={pricingUnit}
                  onChange={(e) => setPricingUnit(e.target.value as PricingUnit)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm font-semibold text-black"
                >
                  <option value="PER_JOB">Per Job</option>
                  <option value="PER_DAY">Per Day</option>
                  <option value="PER_HOUR">Per Hour</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  Starting Rate (₦) * <span className="text-black/55 font-normal">({formatNaira(Number(rateNgn || 0))})</span>
                </label>
                <input
                  required
                  type="number"
                  min={100}
                  value={rateNgn}
                  onChange={(e) => setRateNgn(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm font-semibold text-black tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-black mb-1">Short Headline (like LinkedIn)</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Master Industrial Plumber & Borehole Piping Specialist"
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm font-semibold text-black"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-black mb-1">About Yourself *</label>
              <textarea
                required
                rows={3}
                value={about}
                onChange={(e) => setAbout(e.target.value)}
                placeholder="Describe your training, reliability, tools you own, and how you treat customer work..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-sm font-medium text-black"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  What You Can Do <span className="text-[10px] text-black/60 font-normal">(1 item per line)</span>
                </label>
                <textarea
                  rows={4}
                  value={whatYouCanDoText}
                  onChange={(e) => setWhatYouCanDoText(e.target.value)}
                  placeholder={'Fix burst pipes & leaks\nInstall solar water heaters\nComplete bathroom plumbing'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-xs font-medium text-black"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-black mb-1">
                  What You Have Done Before <span className="text-[10px] text-black/60 font-normal">(1 project per line)</span>
                </label>
                <textarea
                  rows={4}
                  value={whatYouHaveDoneText}
                  onChange={(e) => setWhatYouHaveDoneText(e.target.value)}
                  placeholder={'Wired 4-bedroom duplex in Effurun (2025)\nBuilt hotel solar backup in Lagos (2024)'}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-pink-200 text-xs font-medium text-black"
                />
              </div>
            </div>
          </div>

          {/* CV + Certificates + Portfolio Uploads */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 sm:p-5 space-y-4">
            <h3 className="text-sm font-black text-black flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#EC4899]" />
              <span>4. CV, Certificates &amp; Portfolio Photos (Uploaded to Backend)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* CV Upload */}
              <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-pink-200 space-y-2">
                <div className="text-xs font-black text-black">CV / Resume (PDF, DOC, or Image)</div>
                {cvFile ? (
                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-pink-200">
                    <a
                      href={cvFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#2563EB] underline truncate"
                    >
                      {cvFile.fileName}
                    </a>
                    <button
                      type="button"
                      onClick={() => setCvFile(null)}
                      className="text-red-600 p-1"
                      aria-label="Remove CV"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-black/65">Required for Office Jobs auto-apply &amp; Verified Badge boost.</p>
                )}
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold cursor-pointer">
                  {uploadingSlot === 'cv' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{cvFile ? 'Replace CV' : 'Upload CV File'}</span>
                  <input type="file" accept=".pdf,.doc,.docx,image/*" className="hidden" onChange={handleUploadCv} />
                </label>
              </div>

              {/* Certificates Upload */}
              <div className="p-3.5 rounded-2xl bg-pink-50/70 border border-pink-200 space-y-2">
                <div className="text-xs font-black text-black">Certificates / Trade Licenses ({certificates.length})</div>
                {certificates.length > 0 && (
                  <div className="space-y-1.5">
                    {certificates.map((cert, idx) => (
                      <div key={cert.fileId || idx} className="flex items-center justify-between gap-2 bg-white p-2 rounded-xl border border-pink-200">
                        <a href={cert.url} target="_blank" rel="noreferrer" className="text-xs font-bold text-[#2563EB] underline truncate">
                          {cert.fileName}
                        </a>
                        <button
                          type="button"
                          onClick={() => setCertificates((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-red-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#7C3AED] text-white text-xs font-bold cursor-pointer">
                  {uploadingSlot === 'cert' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Award className="w-3.5 h-3.5" />}
                  <span>Add Certificate</span>
                  <input type="file" accept=".pdf,.doc,.docx,image/*" className="hidden" onChange={handleUploadCert} />
                </label>
              </div>
            </div>

            {/* Portfolio Photos */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-50 to-pink-50 border border-pink-200 space-y-3">
              <div className="text-xs font-black text-black">Portfolio Work Photos ({portfolio.length})</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={portfolioTitle}
                  onChange={(e) => setPortfolioTitle(e.target.value)}
                  placeholder="Project title (e.g. Roof Solar Install)"
                  className="px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                />
                <input
                  type="text"
                  value={portfolioDesc}
                  onChange={(e) => setPortfolioDesc(e.target.value)}
                  placeholder="Short project note"
                  className="px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                />
                <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black cursor-pointer">
                  {uploadingSlot === 'portfolio' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>Upload Work Photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleUploadPortfolio} />
                </label>
              </div>

              {portfolio.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {portfolio.map((pf) => (
                    <div key={pf.id} className="bg-white rounded-xl border border-pink-200 overflow-hidden relative">
                      <img src={pf.imageUrl} alt={pf.title} className="w-full h-24 object-cover" />
                      <div className="p-2">
                        <div className="text-[11px] font-black text-black truncate">{pf.title}</div>
                        <div className="text-[10px] text-black/65 truncate">{pf.description}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPortfolio((prev) => prev.filter((x) => x.id !== pf.id))}
                        className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/70 text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Payout Setup */}
          <div className="bg-white rounded-2xl border border-pink-200 p-4 space-y-3">
            <div className="text-xs font-black text-black flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
              <span>5. Escrow Payout Destination</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPayoutPreference('wallet')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border ${
                  payoutPreference === 'wallet'
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-purple-50 text-black border-pink-200'
                }`}
              >
                EFADO Wallet (Instant Release)
              </button>
              <button
                type="button"
                onClick={() => setPayoutPreference('bank')}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border ${
                  payoutPreference === 'bank'
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-purple-50 text-black border-pink-200'
                }`}
              >
                Bank Account + EFADO Wallet
              </button>
            </div>

            {payoutPreference === 'bank' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <input
                  type="text"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="Bank Name"
                  className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black"
                />
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Account Name"
                  className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black"
                />
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder={existingWorker?.accountNumberMasked || '10-digit Account Number'}
                  className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold text-black tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-white border border-pink-200 text-black text-xs font-black"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(uploadingSlot)}
              className="px-6 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs sm:text-sm font-black shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{existingWorker ? 'Save Profile Changes' : 'Publish Worker Profile Live'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
