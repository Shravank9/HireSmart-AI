import React, { useEffect, useState } from 'react';
import { X, PlusCircle, IndianRupee, MapPin, Building, GraduationCap, Briefcase, Users } from 'lucide-react';
import { Job } from '../../types';

interface CreateJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobCreated: (job: Job) => Promise<void> | void;
  editingJob?: Job | null;
}

const BRANCH_BATCH_OPTIONS = [
  'Any Branch / All Batches (CSE, IT, ECE, EEE, Mech, Civil)',
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Artificial Intelligence & Data Science (AI/DS)',
  'Mechanical Engineering',
  'Civil Engineering',
  'MCA / BCA / B.Sc Computer Science',
  '2024 Batch Graduates',
  '2025 Batch Graduates',
  '2026 Batch Graduates',
  'Core Software & Product Engineering',
  'Other (Specify Branch / Batch)'
];

const LOCATION_OPTIONS = [
  'Hyderabad, Telangana',
  'Bengaluru, Karnataka',
  'Pune, Maharashtra',
  'Mumbai, Maharashtra',
  'Delhi NCR (Noida / Gurugram)',
  'Chennai, Tamil Nadu',
  'Kolkata, West Bengal',
  'Ahmedabad, Gujarat',
  'Kochi / Trivandrum, Kerala',
  'Remote (Work from Anywhere)',
  'Hybrid (Office + Remote)',
  'Other (Specify City / Location)'
];

const EXPERIENCE_OPTIONS = [
  'Fresher / Entry Level (0-1 yrs)',
  'Junior Developer (1-3 yrs)',
  'Mid-Level Engineer (3-5 yrs)',
  'Senior Engineer (5-8 yrs)',
  'Lead / Staff Architect (8+ yrs)',
  'Other (Specify Experience)'
];

export const CreateJobModal: React.FC<CreateJobModalProps> = ({
  isOpen,
  onClose,
  onJobCreated,
  editingJob = null
}) => {
  let initialCompany = '';
  try {
    const savedUserStr = localStorage.getItem('hiresmart_user');
    if (savedUserStr) {
      const u = JSON.parse(savedUserStr);
      if (u.companyName) initialCompany = u.companyName;
    }
  } catch {}

  const [title, setTitle] = useState('');
  const [companyName, setCompanyName] = useState(initialCompany);
  const [vacanciesCount, setVacanciesCount] = useState('10');
  const [department, setDepartment] = useState(BRANCH_BATCH_OPTIONS[0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [location, setLocation] = useState(LOCATION_OPTIONS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [employmentType, setEmploymentType] = useState<Job['employmentType']>('FULL_TIME');
  const [experienceLevel, setExperienceLevel] = useState(EXPERIENCE_OPTIONS[0]);
  const [customExperienceLevel, setCustomExperienceLevel] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [maxSalary, setMaxSalary] = useState('');
  const [skillsInput, setSkillsInput] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingJob) {
      setTitle(editingJob.title || '');
      setCompanyName(editingJob.companyName || initialCompany);
      setVacanciesCount(String(editingJob.vacanciesCount || 1));
      const dept = editingJob.department || BRANCH_BATCH_OPTIONS[0];
      if (BRANCH_BATCH_OPTIONS.includes(dept)) {
        setDepartment(dept);
        setCustomDepartment('');
      } else {
        setDepartment('Other (Specify Branch / Batch)');
        setCustomDepartment(dept);
      }
      const loc = editingJob.location || LOCATION_OPTIONS[0];
      if (LOCATION_OPTIONS.includes(loc)) {
        setLocation(loc);
        setCustomLocation('');
      } else {
        setLocation('Other (Specify City / Location)');
        setCustomLocation(loc);
      }
      setEmploymentType(editingJob.employmentType || 'FULL_TIME');
      const exp = editingJob.experienceLevel || EXPERIENCE_OPTIONS[0];
      if (EXPERIENCE_OPTIONS.includes(exp)) {
        setExperienceLevel(exp);
        setCustomExperienceLevel('');
      } else {
        setExperienceLevel('Other (Specify Experience)');
        setCustomExperienceLevel(exp);
      }
      setMinSalary(editingJob.minSalary ? String(editingJob.minSalary) : '');
      setMaxSalary(editingJob.maxSalary ? String(editingJob.maxSalary) : '');
      setSkillsInput(Array.isArray(editingJob.requiredSkills) ? editingJob.requiredSkills.join(', ') : '');
      setDescription(editingJob.description || '');
    } else {
      setTitle('');
      setCompanyName(initialCompany);
      setVacanciesCount('10');
      setDepartment(BRANCH_BATCH_OPTIONS[0]);
      setCustomDepartment('');
      setLocation(LOCATION_OPTIONS[0]);
      setCustomLocation('');
      setEmploymentType('FULL_TIME');
      setExperienceLevel(EXPERIENCE_OPTIONS[0]);
      setCustomExperienceLevel('');
      setMinSalary('');
      setMaxSalary('');
      setSkillsInput('');
      setDescription('');
    }
  }, [isOpen, editingJob]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalCompany = companyName.trim() || 'Hiring Organization';
    const finalDepartment = department === 'Other (Specify Branch / Batch)'
      ? (customDepartment.trim() || 'General Engineering')
      : department;

    const finalLocation = location === 'Other (Specify City / Location)'
      ? (customLocation.trim() || 'Hyderabad, Telangana')
      : location;

    const finalExperience = experienceLevel === 'Other (Specify Experience)'
      ? (customExperienceLevel.trim() || 'Fresher (0-1 yrs)')
      : experienceLevel;

    const skills = skillsInput.split(',').map(s => s.trim()).filter(Boolean);

    let recruiterCompanyId = 1;
    try {
      const savedUserStr = localStorage.getItem('hiresmart_user');
      if (savedUserStr) {
        const u = JSON.parse(savedUserStr);
        if (u.companyId) recruiterCompanyId = u.companyId;
      }
    } catch {}

    const parsedMinSalary = parseFloat(minSalary) || 300000;
    const parsedMaxSalary = parseFloat(maxSalary) || (parsedMinSalary > 0 ? parsedMinSalary * 1.5 : 600000);
    const parsedVacancies = parseInt(vacanciesCount) || 1;

    const autoDesc = description.trim() || 
      `${title.trim()} opening at ${finalCompany} for ${parsedVacancies} vacancy(ies) in ${finalLocation}. Department: ${finalDepartment}. Required skills: ${skills.join(', ') || 'Core capabilities'}.`;

    const newJob: Job = {
      id: editingJob ? editingJob.id : Date.now(),
      title: title.trim(),
      department: finalDepartment,
      description: autoDesc,
      location: finalLocation,
      employmentType,
      experienceLevel: finalExperience,
      minSalary: parsedMinSalary,
      maxSalary: parsedMaxSalary,
      currency: 'INR',
      vacanciesCount: parsedVacancies,
      requiredSkills: skills.length > 0 ? skills : ['Core Skills'],
      status: 'PENDING',
      approvalStatus: 'PENDING_APPROVAL',
      companyId: recruiterCompanyId,
      companyName: finalCompany,
      postedAt: new Date().toISOString()
    };

    await onJobCreated(newJob);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative custom-scrollbar">
        <button
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2 border border-blue-100">
            <PlusCircle className="w-3.5 h-3.5 text-blue-600" /> Recruiter Studio
          </span>
          <h2 className="text-2xl font-bold text-slate-900">
            Create New Job Posting
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Post a new vacancy. It will immediately be submitted for SuperAdmin verification and candidate matching.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Job Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Job Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Java Backend Developer"
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
            />
          </div>

          {/* Hiring Company & Vacancies Count Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Building className="w-3.5 h-3.5 text-blue-600" />
                Hiring Organization / Company *
              </label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="e.g. Vcube, TechCorp Innovations"
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                Number of Vacancies / Openings *
              </label>
              <input
                type="number"
                min="1"
                required
                value={vacanciesCount}
                onChange={(e) => setVacanciesCount(e.target.value)}
                placeholder="e.g. 10"
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
              />
            </div>
          </div>

          {/* Department / Branch & Location Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Department / Eligible Branches / Batches */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                Department / Eligible Batches
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium cursor-pointer"
              >
                {BRANCH_BATCH_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              {/* Conditional "Other" Input Box for Branch / Batch */}
              {department === 'Other (Specify Branch / Batch)' && (
                <div className="mt-2.5 animate-fade-in">
                  <label className="block text-xs font-semibold text-blue-700 mb-1">
                    Specify Branch, Batch, or Department *
                  </label>
                  <input
                    type="text"
                    required
                    value={customDepartment}
                    onChange={(e) => setCustomDepartment(e.target.value)}
                    placeholder="e.g. Mechanical 2025 Batch / Cloud DevOps"
                    className="w-full p-2.5 rounded-xl border border-blue-300 bg-blue-50/50 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                  />
                </div>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600" />
                Job Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium cursor-pointer"
              >
                {LOCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              {/* Conditional "Other" Input Box for Location */}
              {location === 'Other (Specify City / Location)' && (
                <div className="mt-2.5 animate-fade-in">
                  <label className="block text-xs font-semibold text-blue-700 mb-1">
                    Specify City or Work Location *
                  </label>
                  <input
                    type="text"
                    required
                    value={customLocation}
                    onChange={(e) => setCustomLocation(e.target.value)}
                    placeholder="e.g. Chandigarh, Jaipur, Indore, or Abroad"
                    className="w-full p-2.5 rounded-xl border border-blue-300 bg-blue-50/50 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Employment Type & Experience Level Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Employment Type
              </label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as any)}
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium cursor-pointer"
              >
                <option value="FULL_TIME">Full-Time</option>
                <option value="PART_TIME">Part-Time</option>
                <option value="CONTRACT">Contract</option>
                <option value="REMOTE">Remote</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                Experience Level
              </label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium cursor-pointer"
              >
                {EXPERIENCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              {/* Conditional "Other" Input Box for Experience Level */}
              {experienceLevel === 'Other (Specify Experience)' && (
                <div className="mt-2.5 animate-fade-in">
                  <label className="block text-xs font-semibold text-blue-700 mb-1">
                    Specify Experience Requirement *
                  </label>
                  <input
                    type="text"
                    required
                    value={customExperienceLevel}
                    onChange={(e) => setCustomExperienceLevel(e.target.value)}
                    placeholder="e.g. 2-4 yrs or Internship"
                    className="w-full p-2.5 rounded-xl border border-blue-300 bg-blue-50/50 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Salary Range Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-blue-600" /> Min Annual Salary (₹ INR)
              </label>
              <input
                type="number"
                value={minSalary}
                onChange={(e) => setMinSalary(e.target.value)}
                placeholder="e.g. 300000"
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
              />
              {minSalary && parseFloat(minSalary) > 0 && (
                <span className="text-xs text-blue-600 font-semibold mt-1 block">
                  Approx: ₹{(parseFloat(minSalary) / 100000).toFixed(1)} LPA
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <IndianRupee className="w-3.5 h-3.5 text-blue-600" /> Max Annual Salary (₹ INR)
              </label>
              <input
                type="number"
                value={maxSalary}
                onChange={(e) => setMaxSalary(e.target.value)}
                placeholder="e.g. 600000"
                className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
              />
              {maxSalary && parseFloat(maxSalary) > 0 && (
                <span className="text-xs text-blue-600 font-semibold mt-1 block">
                  Approx: ₹{(parseFloat(maxSalary) / 100000).toFixed(1)} LPA
                </span>
              )}
            </div>
          </div>

          {/* Required Skills */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Required Skills (comma separated)
            </label>
            <input
              type="text"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
              placeholder="e.g. Java, Spring Boot, MySQL, REST APIs"
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 font-medium"
            />
          </div>

          {/* Job Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Job Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional: Provide job overview, key responsibilities, and qualifications..."
              className="w-full p-3 rounded-xl border border-slate-300 text-slate-900 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 resize-none leading-relaxed font-medium"
            />
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" /> Publish Job Vacancy
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
