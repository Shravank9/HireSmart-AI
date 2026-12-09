export type UserRole = 'ADMIN' | 'RECRUITER' | 'CANDIDATE';

export interface User {
  id: number;
  email: string;
  fullName: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  companyName?: string;
  companyWebsite?: string;
  institution?: string;
  degree?: string;
  graduationYear?: string;
  cgpa?: string;
  role: UserRole;
  isVerified: boolean;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  avatarUrl?: string;
}

export interface EducationDetail {
  degree: string;
  institution: string;
  graduationYear: string;
  cgpa?: string;
}

export interface ExperienceDetail {
  id: string;
  role: string;
  company: string;
  duration: string;
  location: string;
  description: string;
}

export interface ProjectDetail {
  id: string;
  title: string;
  tech: string;
  description: string;
  githubUrl?: string;
  liveUrl?: string;
}

export interface CertificationDetail {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  credentialUrl?: string;
}

export interface AchievementDetail {
  id: string;
  title: string;
  year: string;
  description: string;
}

export interface CandidateProfile {
  userId: number;
  email: string;
  fullName: string;
  phone?: string;
  title?: string;
  location?: string;
  bio?: string;
  education: EducationDetail[];
  skills: string[];
  experiences: ExperienceDetail[];
  projects: ProjectDetail[];
  certifications: CertificationDetail[];
  achievements: AchievementDetail[];
  preferredJobRoles: string[];
  preferredLocations: string[];
  expectedSalary?: number;
  careerInterests?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
}

export type CandidateProfileUpdate = Omit<CandidateProfile, 'userId' | 'email'>;

export interface RecruiterProfile {
  userId: number;
  email: string;
  fullName: string;
  phone?: string;
  designation?: string;
  department?: string;
  companyName: string;
  companyEmail?: string;
  companyWebsite?: string;
  companyDescription?: string;
  industry?: string;
  companyLocation?: string;
  companyLogoUrl?: string;
}

export type RecruiterProfileUpdate = Omit<RecruiterProfile, 'userId' | 'email'>;

export interface Job {
  id: number;
  title: string;
  department: string;
  description: string;
  location: string;
  employmentType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP' | 'REMOTE';
  experienceLevel: string;
  minSalary: number;
  maxSalary: number;
  currency: string;
  requiredSkills: string[];
  status: 'PENDING' | 'ACTIVE' | 'PAUSED' | 'CLOSED' | 'DRAFT' | 'REJECTED' | 'SUSPENDED';
  approvalStatus: 'PENDING' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED'; // Admin verification status
  rejectionReason?: string;
  companyId: number;
  companyName: string;
  companyLogo?: string;
  companyWebsite?: string;
  postedAt: string;
  vacanciesCount?: number;
  // Note: Recruiter personal name/phone are strictly hidden from job seekers for privacy
}

export interface Resume {
  id: number;
  candidateId: number;
  originalFilename: string;
  storageKey?: string;
  storageUrl: string;
  fileSize: number;
  contentType: string;
  extractedText: string;
  uploadTimestamp: string;
}

export interface ResumeAnalysis {
  candidateName: string;
  contactInfo: string;
  summary: string;
  technicalSkills: string[];
  softSkills: string[];
  educationSummary: string;
  experienceSummary: string;
  strengths: string[];
  gapsMissingInfo: string[];
  suggestedImprovements: string[];
  potentialJobRoles: string[];
  atsScore?: number;
  atsScoreBreakdown?: {
    contactAndHeader?: number;
    sectionCompleteness?: number;
    skillsDensity?: number;
    impactAndReadability?: number;
  };
  missingSections?: string[];
  atsDisclaimer?: string;
}

export interface JobMatchResult {
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  projectsScore: number;
  educationScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  explanation: string;
  recommendation: string;
}

export interface Application {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  resumeId: number;
  resumeStorageUrl: string;
  status: 'APPLIED' | 'UNDER_REVIEW' | 'SHORTLISTED' | 'INTERVIEW_SCHEDULED' | 'INTERVIEWED' | 'SELECTED' | 'REJECTED';
  matchScore: number;
  skillsMatchScore: number;
  experienceMatchScore: number;
  educationMatchScore: number;
  matchExplanation: string;
  matchedSkills: string[];
  missingSkills: string[];
  appliedAt: string;
}

export interface InterviewQuestion {
  question: string;
  category: 'TECHNICAL' | 'CODING' | 'HR' | 'SCENARIO' | 'BEHAVIORAL';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  sampleAnswer?: string;
}

export interface InterviewEvaluation {
  technicalScore: number;
  clarityScore: number;
  relevanceScore: number;
  overallScore: number;
  strengths: string[];
  areasForImprovement: string[];
  summary: string;
}

export interface Company {
  id: number;
  name: string;
  website: string;
  description: string;
  industry: string;
  location: string;
  logoUrl?: string;
  activeJobsCount?: number;
  approvalStatus?: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
}

export interface InAppNotification {
  id: number;
  type: string;
  title: string;
  message: string;
  targetPath?: string | null;
  read: boolean;
  createdAt: string;
}

export interface CommunityPost {
  id: number;
  content: string;
  category:
    | 'DISCUSSION'
    | 'CAREER_ADVICE'
    | 'INTERVIEW_TIPS'
    | 'JOB_SEARCH'
    | 'PROJECT_SHOWCASE'
    | 'PLACEMENT_EXPERIENCE'
    | 'CAREER_UPDATE'
    | 'INTERNSHIP_EXPERIENCE';
  status: string;
  mediaUrl?: string | null;
  mediaUrls?: string[];
  authorId: number;
  authorName: string;
  authorRole: UserRole;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  saveCount?: number;
  shareCount?: number;
  likedByMe: boolean;
  savedByMe?: boolean;
  authorFollowedByMe?: boolean;
}

export interface CommunityComment {
  id: number;
  postId: number;
  parentCommentId?: number | null;
  authorId: number;
  authorName: string;
  authorRole: UserRole;
  content: string;
  createdAt: string;
}

export interface PublicCommunityProfile {
  userId: number;
  fullName: string;
  role: UserRole;
  headline: string;
  organization: string;
  location: string;
  skills: string[];
  about: string;
  followersCount: number;
  followingCount: number;
  followedByMe: boolean;
  recentPosts: CommunityPost[];
}

export interface CommunityReport {
  id: number;
  postId: number;
  postContent: string;
  postStatus: string;
  reporterId: number;
  reporterName: string;
  reason: string;
  details?: string | null;
  createdAt: string;
}
