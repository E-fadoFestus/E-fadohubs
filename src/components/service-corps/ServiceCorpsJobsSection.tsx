import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  Flag,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Upload,
  Users,
  X,
  XCircle
} from 'lucide-react';
import type { UserProfile } from '../../types';
import type {
  JobApplication,
  OfficeJobPost,
  ServiceCorpsWorker,
  UploadedFileRef
} from '../../types/serviceCorps';
import {
  applyForOfficeJob,
  fetchJobApplicants,
  fetchMyJobApplications,
  fetchMyPostedJobs,
  postOfficeJob,
  reportOfficeJob,
  searchOfficeJobs,
  updateApplicationStatus,
  uploadServiceCorpsFile
} from './serviceCorpsApi';

interface Props {
  user: UserProfile;
  myWorkerProfile: ServiceCorpsWorker | null;
  onOpenChatThread: (threadId: string) => void;
  showToast: (msg: string, tone?: 'info' | 'error') => void;
}

export const ServiceCorpsJobsSection: React.FC<Props> = ({
  user,
  myWorkerProfile,
  onOpenChatThread,
  showToast
}) => {
  const [subView, setSubView] = useState<'ALL' | 'MY_POSTED' | 'MY_APPLICATIONS'>('ALL');
  const [jobs, setJobs] = useState<OfficeJobPost[]>([]);
  const [myPostedJobs, setMyPostedJobs] = useState<OfficeJobPost[]>([]);
  const [myApplications, setMyApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [q, setQ] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');

  // Post Job Modal
  const [showPostModal, setShowPostModal] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [companyLogoUrl, setCompanyLogoUrl] = useState('');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duties, setDuties] = useState('');
  const [requirements, setRequirements] = useState('');
  const [salary, setSalary] = useState('');
  const [jobLocation, setJobLocation] = useState('Warri, Delta State');
  const [jobType, setJobType] = useState<OfficeJobPost['jobType']>('Full-Time');
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewPlaceOrLink, setInterviewPlaceOrLink] = useState('');
  const [deadline, setDeadline] = useState('');
  const [postingJob, setPostingJob] = useState(false);

  // Apply Now Modal (Free - Auto sends CV & Profile)
  const [applyTargetJob, setApplyTargetJob] = useState<OfficeJobPost | null>(null);
  const [applyCvFile, setApplyCvFile] = useState<UploadedFileRef | null>(myWorkerProfile?.cvFile || null);
  const [uploadingApplyCv, setUploadingApplyCv] = useState(false);
  const [coverNote, setCoverNote] = useState('');
  const [submittingApply, setSubmittingApply] = useState(false);

  // Applicants Drawer (Employer)
  const [selectedJobForApplicants, setSelectedJobForApplicants] = useState<OfficeJobPost | null>(null);
  const [applicants, setApplicants] = useState<JobApplication[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [inviteNote, setInviteNote] = useState('');
  const [inviteDate, setInviteDate] = useState('');
  const [invitePlace, setInvitePlace] = useState('');
  const [updatingAppId, setUpdatingAppId] = useState<string | null>(null);

  // Report Job Modal
  const [reportTargetJob, setReportTargetJob] = useState<OfficeJobPost | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  useEffect(() => {
    if (myWorkerProfile?.cvFile && !applyCvFile) {
      setApplyCvFile(myWorkerProfile.cvFile);
    }
  }, [myWorkerProfile]);

  const loadJobsFeed = async () => {
    setLoading(true);
    try {
      const res = await searchOfficeJobs({
        q: q.trim() || undefined,
        location: locationFilter.trim() || undefined,
        jobType: jobTypeFilter
      });
      setJobs(res.jobs || []);
    } catch (err: any) {
      showToast(err?.message || 'Could not load office jobs.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadMyJobsData = async () => {
    if (!user?.uid) return;
    try {
      const [postedRes, appsRes] = await Promise.all([
        fetchMyPostedJobs().catch(() => ({ jobs: [] })),
        fetchMyJobApplications().catch(() => ({ applications: [] }))
      ]);
      setMyPostedJobs(postedRes.jobs || []);
      setMyApplications(appsRes.applications || []);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadJobsFeed();
    loadMyJobsData();
  }, [user?.uid]);

  const handleUploadCompanyLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'company_logo');
      setCompanyLogoUrl(uploaded.url);
      showToast('Company logo uploaded!');
    } catch (err: any) {
      showToast(err?.message || 'Could not upload company logo.', 'error');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handlePostJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPostingJob(true);
    try {
      const res = await postOfficeJob({
        companyName: companyName.trim(),
        companyLogoUrl: companyLogoUrl.trim(),
        title: title.trim(),
        description: description.trim(),
        duties: duties.trim(),
        requirements: requirements.trim(),
        salary: salary.trim(),
        location: jobLocation.trim(),
        jobType,
        interviewDate: interviewDate.trim(),
        interviewPlaceOrLink: interviewPlaceOrLink.trim(),
        deadline: deadline.trim()
      });
      setShowPostModal(false);
      setCompanyName('');
      setCompanyLogoUrl('');
      setTitle('');
      setDescription('');
      setDuties('');
      setRequirements('');
      setSalary('');
      setInterviewDate('');
      setInterviewPlaceOrLink('');
      setDeadline('');
      showToast(`Office Job "${res.job.title}" published live!`);
      await Promise.all([loadJobsFeed(), loadMyJobsData()]);
    } catch (err: any) {
      showToast(err?.message || 'Could not post office job.', 'error');
    } finally {
      setPostingJob(false);
    }
  };

  const handleUploadApplyCv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingApplyCv(true);
    try {
      const uploaded = await uploadServiceCorpsFile(file, 'cv');
      setApplyCvFile(uploaded);
      showToast('CV uploaded and attached!');
    } catch (err: any) {
      showToast(err?.message || 'Could not upload CV.', 'error');
    } finally {
      setUploadingApplyCv(false);
      e.target.value = '';
    }
  };

  const handleSubmitApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTargetJob) return;
    setSubmittingApply(true);
    try {
      const res = await applyForOfficeJob(applyTargetJob.id, {
        coverNote: coverNote.trim(),
        cvFile: applyCvFile
      });
      showToast(res.message || 'Application + CV sent for free!');
      setApplyTargetJob(null);
      setCoverNote('');
      await Promise.all([loadJobsFeed(), loadMyJobsData()]);
    } catch (err: any) {
      showToast(err?.message || 'Could not submit application.', 'error');
    } finally {
      setSubmittingApply(false);
    }
  };

  const handleOpenApplicants = async (job: OfficeJobPost) => {
    setSelectedJobForApplicants(job);
    setInviteDate(job.interviewDate || '');
    setInvitePlace(job.interviewPlaceOrLink || '');
    setInviteNote('');
    setLoadingApplicants(true);
    try {
      const res = await fetchJobApplicants(job.id);
      setApplicants(res.applicants || []);
    } catch (err: any) {
      showToast(err?.message || 'Could not fetch applicants.', 'error');
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleDecision = async (
    app: JobApplication,
    status: 'INTERVIEW_INVITED' | 'HIRED' | 'REJECTED'
  ) => {
    setUpdatingAppId(app.id);
    try {
      const res = await updateApplicationStatus(app.id, {
        status,
        note: inviteNote.trim() || undefined,
        interviewDate: inviteDate.trim() || selectedJobForApplicants?.interviewDate || undefined,
        interviewPlaceOrLink: invitePlace.trim() || selectedJobForApplicants?.interviewPlaceOrLink || undefined
      });
      setApplicants((prev) => prev.map((a) => (a.id === app.id ? res.application : a)));
      showToast(
        status === 'INTERVIEW_INVITED'
          ? 'Interview Invite sent & EFADO Chat opened!'
          : status === 'HIRED'
            ? `${app.applicantName} marked as HIRED!`
            : `Updated ${app.applicantName} status to REJECTED.`
      );
      if (status === 'INTERVIEW_INVITED' && res.chatThreadId) {
        onOpenChatThread(res.chatThreadId);
      }
    } catch (err: any) {
      showToast(err?.message || 'Could not update application status.', 'error');
    } finally {
      setUpdatingAppId(null);
    }
  };

  const handleReportJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTargetJob) return;
    setSubmittingReport(true);
    try {
      const res = await reportOfficeJob(reportTargetJob.id, reportReason.trim());
      showToast(res.message || 'Report submitted to EFADO Trust Desk.');
      setReportTargetJob(null);
      setReportReason('');
    } catch (err: any) {
      showToast(err?.message || 'Could not submit report.', 'error');
    } finally {
      setSubmittingReport(false);
    }
  };

  const displayedJobs = subView === 'MY_POSTED' ? myPostedJobs : jobs;

  return (
    <div className="space-y-5 text-black">
      {/* Top Banner + Employer CTA */}
      <div className="bg-gradient-to-r from-[#FAF5FF] via-white to-[#FDF2F8] rounded-3xl border border-pink-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-[11px] font-black">
            <Building2 className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>Section 3 · Office &amp; Company Jobs</span>
          </div>
          <h3 className="text-base sm:text-xl font-black text-black">
            Real Company Vacancies · 100% Free to Apply
          </h3>
          <p className="text-xs text-black/75 font-medium">
            Employers post real jobs with Interview Date &amp; Place. Job Seekers click Apply Now to auto-send their CV &amp; Profile.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPostModal(true)}
          className="px-5 py-3 rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs sm:text-sm font-black shadow-md flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Post Office Job (Employer)</span>
        </button>
      </div>

      {/* View Switcher + Search Filters */}
      <div className="bg-white rounded-3xl border border-pink-200 p-4 space-y-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSubView('ALL')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-colors ${
                subView === 'ALL' ? 'bg-[#2563EB] text-white' : 'bg-purple-50 text-black border border-pink-200'
              }`}
            >
              All Vacancies ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('MY_POSTED');
                loadMyJobsData();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-colors ${
                subView === 'MY_POSTED' ? 'bg-[#7C3AED] text-white' : 'bg-purple-50 text-black border border-pink-200'
              }`}
            >
              My Posted Jobs ({myPostedJobs.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSubView('MY_APPLICATIONS');
                loadMyJobsData();
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-colors ${
                subView === 'MY_APPLICATIONS' ? 'bg-[#EC4899] text-white' : 'bg-purple-50 text-black border border-pink-200'
              }`}
            >
              My Applications ({myApplications.length})
            </button>
          </div>
        </div>

        {subView === 'ALL' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadJobsFeed();
            }}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1"
          >
            <div className="sm:col-span-5 relative">
              <Search className="w-4 h-4 text-black/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search job title, company, or duty..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-pink-200 text-xs font-semibold text-black"
              />
            </div>
            <div className="sm:col-span-3 relative">
              <MapPin className="w-4 h-4 text-black/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="City / State / Remote..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-pink-200 text-xs font-semibold text-black"
              />
            </div>
            <div className="sm:col-span-2">
              <select
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-pink-200 text-xs font-bold text-black bg-white"
              >
                <option value="All">All Job Types</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black"
              >
                Search Jobs
              </button>
            </div>
          </form>
        )}
      </div>

      {/* MY APPLICATIONS LIST */}
      {subView === 'MY_APPLICATIONS' ? (
        <div className="space-y-3">
          {myApplications.length === 0 ? (
            <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center space-y-2">
              <Briefcase className="w-8 h-8 text-[#7C3AED] mx-auto" />
              <p className="text-sm font-black text-black">You have not applied to any Office Job yet.</p>
              <button
                type="button"
                onClick={() => setSubView('ALL')}
                className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black"
              >
                Browse Open Office Jobs
              </button>
            </div>
          ) : (
            myApplications.map((app) => (
              <div
                key={app.id}
                className="bg-white rounded-2xl border border-pink-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-black text-black">{app.jobTitle}</h4>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[10px] font-black ${
                        app.status === 'HIRED'
                          ? 'bg-green-100 text-[#16A34A]'
                          : app.status === 'INTERVIEW_INVITED'
                            ? 'bg-amber-100 text-black'
                            : app.status === 'REJECTED'
                              ? 'bg-red-100 text-[#DC2626]'
                              : 'bg-blue-100 text-[#2563EB]'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-black/70">
                    {app.companyName} · Applied {new Date(app.createdAt).toLocaleDateString()}
                  </div>
                  {app.interviewDate && (
                    <div className="text-[11px] font-bold text-[#7C3AED]">
                      Interview: {app.interviewDate} {app.interviewPlaceOrLink ? `· ${app.interviewPlaceOrLink}` : ''}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {app.cvFile && (
                    <a
                      href={app.cvFile.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-xl bg-purple-50 border border-pink-200 text-xs font-black text-[#2563EB]"
                    >
                      Sent CV
                    </a>
                  )}
                  {app.chatThreadId && (
                    <button
                      type="button"
                      onClick={() => onOpenChatThread(app.chatThreadId!)}
                      className="px-3.5 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-black flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Interview Chat</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      ) : loading ? (
        <div className="bg-white rounded-3xl border border-pink-200 p-10 text-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#2563EB] mx-auto mb-2" />
          <p className="text-xs font-bold text-black/65">Loading verified company vacancies...</p>
        </div>
      ) : displayedJobs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-pink-200 p-8 text-center space-y-3">
          <Building2 className="w-9 h-9 text-[#EC4899] mx-auto" />
          <div className="text-sm font-black text-black">
            {subView === 'MY_POSTED' ? 'You have not posted any Office Job yet.' : 'No Office & Company Jobs match this filter yet.'}
          </div>
          <p className="text-xs text-black/65 max-w-md mx-auto">
            Employers can post real company vacancies with logo, salary, duties, and interview details in under 60 seconds.
          </p>
          <button
            type="button"
            onClick={() => setShowPostModal(true)}
            className="px-5 py-2.5 rounded-xl bg-[#F59E0B] text-black text-xs font-black"
          >
            Post the First Vacancy
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedJobs.map((job) => {
            const isEmployer = user?.uid && job.employerId === user.uid;
            return (
              <div
                key={job.id}
                className="bg-white rounded-3xl border border-pink-200 p-5 space-y-3.5 shadow-sm flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Row: Company Logo + Title + Salary */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      {job.companyLogoUrl ? (
                        <img
                          src={job.companyLogoUrl}
                          alt={job.companyName}
                          className="w-12 h-12 rounded-2xl object-cover border border-pink-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#7C3AED] text-white flex items-center justify-center font-black text-lg shrink-0">
                          {job.companyName.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h4 className="text-sm sm:text-base font-black text-black leading-tight">{job.title}</h4>
                        <div className="text-xs font-extrabold text-[#2563EB]">{job.companyName}</div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-black/70 mt-1">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#EC4899]" /> {job.location}
                          </span>
                          <span>·</span>
                          <span className="px-2 py-0.5 rounded-md bg-purple-50 border border-pink-200 font-bold text-black">
                            {job.jobType}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-amber-100 text-black text-xs font-black">
                        {job.salary || 'Competitive'}
                      </div>
                      <div className="text-[10px] font-bold text-black/55 mt-1">
                        {job.applicantsCount || 0} applicant{(job.applicantsCount || 0) === 1 ? '' : 's'}
                      </div>
                    </div>
                  </div>

                  {/* Description / Duties / Requirements */}
                  <p className="text-xs text-black/80 leading-relaxed">{job.description}</p>
                  {job.duties && (
                    <div className="p-2.5 rounded-xl bg-purple-50/70 border border-pink-100 text-[11px]">
                      <span className="font-black text-[#7C3AED]">Duties: </span>
                      <span className="text-black/85">{job.duties}</span>
                    </div>
                  )}
                  {job.requirements && (
                    <div className="p-2.5 rounded-xl bg-pink-50/70 border border-pink-100 text-[11px]">
                      <span className="font-black text-[#2563EB]">Requirements: </span>
                      <span className="text-black/85">{job.requirements}</span>
                    </div>
                  )}

                  {/* Interview Date & Place/Link + Deadline */}
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold text-black/75">
                    {job.interviewDate && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-[#1D4ED8]">
                        <Calendar className="w-3 h-3" /> Interview: {job.interviewDate}
                      </span>
                    )}
                    {job.interviewPlaceOrLink && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-50 text-[#7C3AED]">
                        Venue/Link: {job.interviewPlaceOrLink}
                      </span>
                    )}
                    {job.deadline && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-black">
                        <Clock className="w-3 h-3" /> Deadline: {job.deadline}
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-pink-100">
                  <div className="flex items-center gap-2">
                    {!isEmployer && (
                      job.hasApplied ? (
                        <span className="px-3.5 py-2 rounded-xl bg-green-100 text-[#16A34A] text-xs font-black inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Applied ({job.myApplicationStatus || 'SENT'})</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setApplyTargetJob(job)}
                          className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black shadow-sm flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Apply Now (Free · Auto-Send CV)</span>
                        </button>
                      )
                    )}

                    {isEmployer && (
                      <button
                        type="button"
                        onClick={() => handleOpenApplicants(job)}
                        className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>View Applicants ({job.applicantsCount || 0})</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setReportTargetJob(job)}
                    className="px-3 py-2 rounded-xl bg-white border border-pink-200 text-black/75 hover:text-[#DC2626] text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* POST OFFICE JOB MODAL */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#FAF5FF] border border-pink-200 rounded-3xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl text-black">
            <div className="sticky top-0 z-10 bg-gradient-to-r from-[#1D4ED8] to-[#2563EB] text-white px-5 py-4 flex items-center justify-between rounded-t-3xl">
              <div>
                <h3 className="text-base font-black">Post an Office or Company Job</h3>
                <p className="text-[11px] text-blue-100">Saves directly to EFADO Service Corps backend · Free for applicants</p>
              </div>
              <button type="button" onClick={() => setShowPostModal(false)} className="p-2 rounded-xl bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePostJobSubmit} className="p-5 space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-white border border-pink-200">
                {companyLogoUrl ? (
                  <img src={companyLogoUrl} alt="Company logo" className="w-14 h-14 rounded-xl object-cover border border-pink-200" />
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center text-[#7C3AED]">
                    <Building2 className="w-6 h-6" />
                  </div>
                )}
                <div className="space-y-1">
                  <div className="text-xs font-black text-black">Company Logo (Optional)</div>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F59E0B] text-black text-xs font-black cursor-pointer">
                    {uploadingLogo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>{uploadingLogo ? 'Uploading...' : 'Upload Company Logo'}</span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleUploadCompanyLogo} />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-black mb-1">Company Name *</label>
                  <input
                    required
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Delta Prime Logistics Ltd"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Job Title *</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Front Desk Accountant"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Monthly Salary / Pay *</label>
                  <input
                    required
                    type="text"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. ₦150,000 - ₦220,000 / month"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Office Location *</label>
                  <input
                    required
                    type="text"
                    value={jobLocation}
                    onChange={(e) => setJobLocation(e.target.value)}
                    placeholder="e.g. Warri, Delta State"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Work Type</label>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Interview Date</label>
                  <input
                    type="text"
                    value={interviewDate}
                    onChange={(e) => setInterviewDate(e.target.value)}
                    placeholder="e.g. Next Monday, 10:00 AM"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-black mb-1">Interview Place or Online Link</label>
                  <input
                    type="text"
                    value={interviewPlaceOrLink}
                    onChange={(e) => setInterviewPlaceOrLink(e.target.value)}
                    placeholder="e.g. Office Suite 4, Warri or Meet Link"
                    className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-semibold text-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">Job Description *</label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what your company does and who you are hiring..."
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-medium text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">Daily Duties *</label>
                <textarea
                  required
                  rows={2}
                  value={duties}
                  onChange={(e) => setDuties(e.target.value)}
                  placeholder="List main responsibilities..."
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-medium text-black"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">Requirements / Qualifications *</label>
                <textarea
                  required
                  rows={2}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Skills, years of experience, certificates needed..."
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 bg-white text-xs font-medium text-black"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPostModal(false)}
                  className="px-4 py-2 rounded-xl bg-white border border-pink-200 text-xs font-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postingJob}
                  className="px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#D97706] text-black text-xs font-black flex items-center gap-2"
                >
                  {postingJob ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>Publish Job Vacancy</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* APPLY NOW MODAL (100% FREE, AUTO-SENDS CV & PROFILE) */}
      {applyTargetJob && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white border border-pink-200 rounded-3xl w-full max-w-lg p-5 space-y-4 shadow-2xl text-black">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="px-2.5 py-0.5 rounded-lg bg-green-100 text-[#16A34A] text-[10px] font-black">
                  FREE APPLICATION · ZERO FEES
                </span>
                <h4 className="text-base font-black text-black mt-1">Apply for {applyTargetJob.title}</h4>
                <p className="text-xs font-bold text-[#2563EB]">{applyTargetJob.companyName}</p>
              </div>
              <button type="button" onClick={() => setApplyTargetJob(null)} className="p-1.5 rounded-xl bg-purple-50">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitApplication} className="space-y-3.5">
              <div className="p-3.5 rounded-2xl bg-purple-50 border border-pink-200 space-y-2">
                <div className="text-xs font-black text-black flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#7C3AED]" />
                  <span>CV &amp; Profile Auto-Attachment</span>
                </div>
                {applyCvFile ? (
                  <div className="flex items-center justify-between gap-2 bg-white p-2.5 rounded-xl border border-pink-200">
                    <span className="text-xs font-bold text-[#2563EB] truncate">{applyCvFile.fileName}</span>
                    <span className="text-[10px] font-black text-[#16A34A]">READY</span>
                  </div>
                ) : (
                  <p className="text-[11px] text-black/70">
                    No saved CV found yet — upload your CV below (optional, your EFADO Profile &amp; Skills still attach automatically).
                  </p>
                )}
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#2563EB] text-white text-xs font-black cursor-pointer">
                  {uploadingApplyCv ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{applyCvFile ? 'Upload Different CV' : 'Upload CV (PDF/DOC/Image)'}</span>
                  <input type="file" accept=".pdf,.doc,.docx,image/*" className="hidden" onChange={handleUploadApplyCv} />
                </label>
              </div>

              <div>
                <label className="block text-xs font-black text-black mb-1">Short Cover Note to Employer (Optional)</label>
                <textarea
                  rows={3}
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                  placeholder="Tell the employer why you fit this role..."
                  className="w-full px-3 py-2 rounded-xl border border-pink-200 text-xs font-medium text-black"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyTargetJob(null)}
                  className="px-4 py-2 rounded-xl bg-purple-50 text-xs font-black"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingApply}
                  className="px-5 py-2.5 rounded-xl bg-[#F59E0B] text-black text-xs font-black flex items-center gap-1.5"
                >
                  {submittingApply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>Send Application &amp; CV Now</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EMPLOYER APPLICANTS DRAWER */}
      {selectedJobForApplicants && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="bg-[#FAF5FF] border border-pink-200 rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl text-black">
            <div className="sticky top-0 z-10 bg-gradient-to-r from-[#1D4ED8] to-[#7C3AED] text-white px-5 py-4 flex items-center justify-between rounded-t-3xl">
              <div>
                <h3 className="text-base font-black">Applicants for {selectedJobForApplicants.title}</h3>
                <p className="text-[11px] text-blue-100">{selectedJobForApplicants.companyName}</p>
              </div>
              <button type="button" onClick={() => setSelectedJobForApplicants(null)} className="p-2 rounded-xl bg-white/15">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Interview Details Overrides */}
              <div className="bg-white rounded-2xl border border-pink-200 p-3.5 space-y-2">
                <div className="text-xs font-black text-[#2563EB]">Interview Invite Details (Optional before clicking Invite)</div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={inviteDate}
                    onChange={(e) => setInviteDate(e.target.value)}
                    placeholder="Interview Date & Time"
                    className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={invitePlace}
                    onChange={(e) => setInvitePlace(e.target.value)}
                    placeholder="Address or Video Link"
                    className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold"
                  />
                  <input
                    type="text"
                    value={inviteNote}
                    onChange={(e) => setInviteNote(e.target.value)}
                    placeholder="Personal message to candidate"
                    className="px-3 py-2 rounded-xl border border-pink-200 text-xs font-semibold"
                  />
                </div>
              </div>

              {loadingApplicants ? (
                <div className="text-center py-8 text-xs font-bold text-black/60">Loading applicants...</div>
              ) : applicants.length === 0 ? (
                <div className="bg-white rounded-2xl border border-pink-200 p-8 text-center text-xs font-bold text-black/65">
                  No applications received for this job yet.
                </div>
              ) : (
                applicants.map((app) => (
                  <div key={app.id} className="bg-white rounded-2xl border border-pink-200 p-4 space-y-3 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.applicantPhoto || '/efado_logo_192.jpg'}
                          alt={app.applicantName}
                          className="w-12 h-12 rounded-xl object-cover border border-pink-200"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-black text-black">{app.applicantName}</span>
                            <span className="px-2 py-0.5 rounded-md bg-purple-100 text-[10px] font-black text-[#7C3AED]">
                              {app.status}
                            </span>
                          </div>
                          <div className="text-xs font-semibold text-black/70">{app.applicantHeadline || 'EFADO Candidate'}</div>
                          <div className="text-[11px] text-black/60">
                            {app.locationText} · {app.yearsExperience} yrs exp · {app.applicantPhone || app.applicantEmail}
                          </div>
                        </div>
                      </div>

                      {app.cvFile && (
                        <a
                          href={app.cvFile.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-50 border border-pink-200 text-xs font-black text-[#2563EB] shrink-0"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Open Candidate CV</span>
                        </a>
                      )}
                    </div>

                    {app.applicantSkills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {app.applicantSkills.map((sk) => (
                          <span key={sk} className="px-2.5 py-0.5 rounded-lg bg-pink-50 border border-pink-200 text-[11px] font-bold">
                            {sk}
                          </span>
                        ))}
                      </div>
                    )}

                    {app.coverNote && (
                      <p className="text-xs text-black/80 bg-purple-50/50 p-2.5 rounded-xl border border-pink-100">
                        {app.coverNote}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        disabled={updatingAppId === app.id}
                        onClick={() => handleDecision(app, 'INTERVIEW_INVITED')}
                        className="px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Invite for Interview &amp; Open Chat</span>
                      </button>
                      <button
                        type="button"
                        disabled={updatingAppId === app.id}
                        onClick={() => handleDecision(app, 'HIRED')}
                        className="px-3.5 py-2 rounded-xl bg-[#16A34A] hover:bg-green-700 text-white text-xs font-black flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Hired</span>
                      </button>
                      <button
                        type="button"
                        disabled={updatingAppId === app.id}
                        onClick={() => handleDecision(app, 'REJECTED')}
                        className="px-3.5 py-2 rounded-xl bg-white border border-red-200 text-[#DC2626] text-xs font-black flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Rejected</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* REPORT JOB MODAL */}
      {reportTargetJob && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3">
          <div className="bg-white border border-pink-200 rounded-3xl w-full max-w-md p-5 space-y-3 shadow-2xl text-black">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-black text-[#DC2626]">
                <ShieldCheck className="w-4 h-4" />
                <span>Report Suspicious Job Listing</span>
              </div>
              <button type="button" onClick={() => setReportTargetJob(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-black/75">
              Job: <span className="font-black">{reportTargetJob.title}</span> ({reportTargetJob.companyName})
            </p>
            <form onSubmit={handleReportJob} className="space-y-3">
              <textarea
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Tell EFADO why this job looks fake or asks applicants for money..."
                className="w-full px-3 py-2 rounded-xl border border-pink-200 text-xs font-medium"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setReportTargetJob(null)} className="px-4 py-2 rounded-xl bg-purple-50 text-xs font-black">
                  Cancel
                </button>
                <button type="submit" disabled={submittingReport} className="px-4 py-2 rounded-xl bg-[#DC2626] text-white text-xs font-black">
                  {submittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
