-- =============================================================================
-- HIRESMART AI — ENTERPRISE DATABASE SCHEMA (MySQL 8.0+ Compatible)
-- Project: AI-Powered Smart Recruitment & Talent Management System
-- Hackathon: VCUBE HACK QUEST 1.0 (Problem 1)
-- =============================================================================

CREATE DATABASE IF NOT EXISTS hiresmart_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE hiresmart_db;

-- Disable foreign key checks for clean teardown & creation
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS community_post_reports;
DROP TABLE IF EXISTS community_post_likes;
DROP TABLE IF EXISTS community_comments;
DROP TABLE IF EXISTS community_posts;
DROP TABLE IF EXISTS application_status_history;
DROP TABLE IF EXISTS interview_reports;
DROP TABLE IF EXISTS interview_answers;
DROP TABLE IF EXISTS interview_questions;
DROP TABLE IF EXISTS interviews;
DROP TABLE IF EXISTS email_verifications;
DROP TABLE IF EXISTS resume_analysis;
DROP TABLE IF EXISTS resumes;
DROP TABLE IF EXISTS applications;
DROP TABLE IF EXISTS jobs;
DROP TABLE IF EXISTS recruiters;
DROP TABLE IF EXISTS candidates;
DROP TABLE IF EXISTS companies;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. USERS TABLE (Authentication & Base Role Management)
-- -----------------------------------------------------------------------------
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    role ENUM('ADMIN', 'RECRUITER', 'CANDIDATE') NOT NULL,
    google_subject VARCHAR(255) UNIQUE,
    is_verified BOOLEAN DEFAULT FALSE,
    status ENUM('ACTIVE', 'INACTIVE', 'SUSPENDED') DEFAULT 'ACTIVE',
    avatar_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. COMPANIES TABLE (Multi-Tenant Organization Records)
-- -----------------------------------------------------------------------------
CREATE TABLE companies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    website VARCHAR(255),
    description TEXT,
    logo_url VARCHAR(500),
    industry VARCHAR(100),
    location VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_companies_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. CANDIDATES TABLE (Candidate Profiles, Education, Skills, Portfolio)
-- -----------------------------------------------------------------------------
CREATE TABLE candidates (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    phone VARCHAR(30),
    title VARCHAR(150) COMMENT 'e.g. Senior Full-Stack Engineer',
    location VARCHAR(150),
    bio TEXT,
    education_json JSON COMMENT 'Array of degrees, universities, graduation years',
    skills_json JSON COMMENT 'Array of verified skills',
    experience_json JSON COMMENT 'Array of past positions, companies, years',
    projects_json JSON COMMENT 'Array of notable projects and links',
    certifications_json JSON COMMENT 'Array of certifications',
    linkedin_url VARCHAR(255),
    github_url VARCHAR(255),
    portfolio_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_candidate_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. RECRUITERS TABLE (Company Membership & Recruiter Metadata)
-- -----------------------------------------------------------------------------
CREATE TABLE recruiters (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    company_id BIGINT NOT NULL,
    department VARCHAR(100),
    title VARCHAR(100) DEFAULT 'Technical Recruiter',
    phone VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_recruiter_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_recruiter_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE RESTRICT,
    INDEX idx_recruiters_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. JOBS TABLE (Job Postings & Target Requirements)
-- -----------------------------------------------------------------------------
CREATE TABLE jobs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_id BIGINT NOT NULL,
    recruiter_id BIGINT NOT NULL,
    title VARCHAR(200) NOT NULL,
    department VARCHAR(100),
    description LONGTEXT NOT NULL,
    location VARCHAR(150) NOT NULL,
    employment_type ENUM('FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'REMOTE') DEFAULT 'FULL_TIME',
    experience_level VARCHAR(50) DEFAULT 'Mid-Senior',
    min_salary DECIMAL(12, 2),
    max_salary DECIMAL(12, 2),
    currency VARCHAR(10) DEFAULT 'INR',
    required_skills JSON NOT NULL COMMENT 'JSON array of required technical & soft skills',
    status ENUM('PENDING', 'ACTIVE', 'PAUSED', 'CLOSED', 'DRAFT', 'REJECTED') DEFAULT 'PENDING',
    approval_status ENUM('PENDING_APPROVAL', 'APPROVED', 'REJECTED') DEFAULT 'PENDING_APPROVAL',
    vacancies_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE CASCADE,
    CONSTRAINT fk_jobs_recruiter FOREIGN KEY (recruiter_id) REFERENCES recruiters (id) ON DELETE RESTRICT,
    INDEX idx_jobs_company (company_id),
    INDEX idx_jobs_status (status),
    INDEX idx_jobs_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. RESUMES TABLE (Cloudflare R2 Object Storage Metadata & Extracted Text)
-- -----------------------------------------------------------------------------
CREATE TABLE resumes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    candidate_id BIGINT NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    storage_key VARCHAR(500) NOT NULL COMMENT 'Cloudflare R2 object key (e.g. resumes/cand_12_uuid.pdf)',
    storage_url VARCHAR(1000) NOT NULL COMMENT 'Cloudflare R2 CDN URL or presigned access link',
    file_size BIGINT NOT NULL,
    content_type VARCHAR(100) DEFAULT 'application/pdf',
    extracted_text LONGTEXT NOT NULL COMMENT 'Parsed text via Apache PDFBox',
    upload_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resumes_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE,
    INDEX idx_resumes_candidate (candidate_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. RESUME_ANALYSIS TABLE (AI Analysis: Skills, Gaps, Strengths & Suggestions)
-- -----------------------------------------------------------------------------
CREATE TABLE resume_analysis (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    resume_id BIGINT NOT NULL UNIQUE,
    summary TEXT,
    technical_skills JSON COMMENT 'Array of extracted technical competencies',
    soft_skills JSON COMMENT 'Array of extracted interpersonal competencies',
    education_summary TEXT,
    experience_summary TEXT,
    strengths JSON COMMENT 'Array of identified core candidate strengths',
    gaps_missing_info JSON COMMENT 'Identified resume weaknesses or missing credentials',
    suggested_improvements JSON COMMENT 'Actionable resume enhancement bullet points',
    potential_job_roles JSON COMMENT 'AI-recommended job title matches',
    raw_ai_response LONGTEXT,
    analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_analysis_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 8. APPLICATIONS TABLE (Pipeline: Applied -> Review -> Shortlist -> Interview -> Offer)
-- -----------------------------------------------------------------------------
CREATE TABLE applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    resume_id BIGINT NOT NULL,
    status ENUM('APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'REJECTED') DEFAULT 'APPLIED',
    rejection_reason VARCHAR(500),
    match_score DECIMAL(5, 2) DEFAULT 0.00 COMMENT 'AI Matching Score 0 - 100%',
    skills_match_score DECIMAL(5, 2) DEFAULT 0.00,
    experience_match_score DECIMAL(5, 2) DEFAULT 0.00,
    education_match_score DECIMAL(5, 2) DEFAULT 0.00,
    match_explanation TEXT COMMENT 'Explainable AI scoring rationale',
    matched_skills JSON,
    missing_skills JSON,
    resume_consent_at TIMESTAMP NULL,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_job_candidate (job_id, candidate_id),
    CONSTRAINT fk_applications_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT fk_applications_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE,
    CONSTRAINT fk_applications_resume FOREIGN KEY (resume_id) REFERENCES resumes (id) ON DELETE RESTRICT,
    INDEX idx_applications_job (job_id),
    INDEX idx_applications_candidate (candidate_id),
    INDEX idx_applications_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 9. EMAIL_VERIFICATIONS TABLE (OTP Codes & Password Reset Tokens)
-- -----------------------------------------------------------------------------
CREATE TABLE email_verifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    purpose ENUM('REGISTRATION', 'PASSWORD_RESET') NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    attempts_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_otp (email, otp_code, purpose)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 10. INTERVIEWS TABLE (Scheduled Technical, HR & AI Mock Sessions)
-- -----------------------------------------------------------------------------
CREATE TABLE interviews (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    recruiter_id BIGINT,
    candidate_id BIGINT NOT NULL,
    scheduled_time DATETIME NOT NULL,
    meeting_link VARCHAR(500),
    interview_type ENUM('AI_MOCK', 'TECHNICAL', 'HR', 'FINAL') DEFAULT 'AI_MOCK',
    status ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED') DEFAULT 'SCHEDULED',
    feedback TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_interviews_application FOREIGN KEY (application_id) REFERENCES applications (id) ON DELETE CASCADE,
    CONSTRAINT fk_interviews_recruiter FOREIGN KEY (recruiter_id) REFERENCES recruiters (id) ON DELETE SET NULL,
    CONSTRAINT fk_interviews_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE,
    INDEX idx_interviews_candidate (candidate_id),
    INDEX idx_interviews_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 11. INTERVIEW_QUESTIONS TABLE (AI Generated Questions per Job / Mock)
-- -----------------------------------------------------------------------------
CREATE TABLE interview_questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    job_id BIGINT,
    interview_id BIGINT,
    question_text TEXT NOT NULL,
    category ENUM('TECHNICAL', 'CODING', 'HR', 'SCENARIO') DEFAULT 'TECHNICAL',
    difficulty ENUM('EASY', 'MEDIUM', 'HARD') DEFAULT 'MEDIUM',
    sample_answer TEXT,
    order_index INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_questions_job FOREIGN KEY (job_id) REFERENCES jobs (id) ON DELETE CASCADE,
    CONSTRAINT fk_questions_interview FOREIGN KEY (interview_id) REFERENCES interviews (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 12. INTERVIEW_ANSWERS TABLE (Candidate Video/Audio Submissions & Transcripts)
-- -----------------------------------------------------------------------------
CREATE TABLE interview_answers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_id BIGINT NOT NULL,
    question_id BIGINT NOT NULL,
    candidate_id BIGINT NOT NULL,
    video_storage_url VARCHAR(1000) COMMENT 'Cloudflare R2 video recording URL',
    audio_storage_url VARCHAR(1000) COMMENT 'Cloudflare R2 audio stream URL',
    transcript_text LONGTEXT COMMENT 'Speech-to-text converted response transcript',
    score DECIMAL(5, 2) DEFAULT 0.00,
    ai_feedback TEXT,
    answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_answers_interview FOREIGN KEY (interview_id) REFERENCES interviews (id) ON DELETE CASCADE,
    CONSTRAINT fk_answers_question FOREIGN KEY (question_id) REFERENCES interview_questions (id) ON DELETE CASCADE,
    CONSTRAINT fk_answers_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 13. INTERVIEW_REPORTS TABLE (Comprehensive AI Performance Evaluation)
-- -----------------------------------------------------------------------------
CREATE TABLE interview_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    interview_id BIGINT NOT NULL UNIQUE,
    candidate_id BIGINT NOT NULL,
    technical_score DECIMAL(5, 2) NOT NULL,
    clarity_score DECIMAL(5, 2) NOT NULL,
    relevance_score DECIMAL(5, 2) NOT NULL,
    overall_score DECIMAL(5, 2) NOT NULL,
    strengths JSON COMMENT 'Array of identified strong answers',
    areas_for_improvement JSON COMMENT 'Array of identified weak technical domains',
    question_feedback_json JSON COMMENT 'Detailed question-by-question rating breakdown',
    summary TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reports_interview FOREIGN KEY (interview_id) REFERENCES interviews (id) ON DELETE CASCADE,
    CONSTRAINT fk_reports_candidate FOREIGN KEY (candidate_id) REFERENCES candidates (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 14. APPLICATION_STATUS_HISTORY TABLE (Audit Trail of Pipeline Transitions)
-- -----------------------------------------------------------------------------
CREATE TABLE application_status_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    application_id BIGINT NOT NULL,
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    changed_by_user_id BIGINT,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_application FOREIGN KEY (application_id) REFERENCES applications (id) ON DELETE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_history_application (application_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 15. AUDIT_LOGS TABLE (Security, Multi-Tenant Compliance & Action Logging)
-- -----------------------------------------------------------------------------
CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT,
    company_id BIGINT,
    action VARCHAR(100) NOT NULL COMMENT 'e.g. USER_LOGIN, RESUME_UPLOAD, JOB_POST_CREATE',
    entity_type VARCHAR(50),
    entity_id BIGINT,
    ip_address VARCHAR(45),
    details JSON,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT fk_audit_company FOREIGN KEY (company_id) REFERENCES companies (id) ON DELETE SET NULL,
    INDEX idx_audit_timestamp (timestamp),
    INDEX idx_audit_company (company_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 16. COMMUNITY_POSTS TABLE (Career Discussions and Shared Advice)
-- -----------------------------------------------------------------------------
CREATE TABLE community_posts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(40) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PUBLISHED',
    media_key VARCHAR(500),
    media_content_type VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_community_post_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_community_posts_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 17. COMMUNITY_COMMENTS TABLE (Post Discussions)
-- -----------------------------------------------------------------------------
CREATE TABLE community_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    author_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_community_comment_post FOREIGN KEY (post_id) REFERENCES community_posts (id) ON DELETE CASCADE,
    CONSTRAINT fk_community_comment_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_community_comments_post_created (post_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 18. COMMUNITY_POST_LIKES TABLE (One Like per User and Post)
-- -----------------------------------------------------------------------------
CREATE TABLE community_post_likes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_community_like_post FOREIGN KEY (post_id) REFERENCES community_posts (id) ON DELETE CASCADE,
    CONSTRAINT fk_community_like_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uk_community_like_post_user UNIQUE (post_id, user_id),
    INDEX idx_community_likes_post (post_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 19. COMMUNITY_POST_REPORTS TABLE (Admin Moderation Queue)
-- -----------------------------------------------------------------------------
CREATE TABLE community_post_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    post_id BIGINT NOT NULL,
    reporter_id BIGINT NOT NULL,
    reason VARCHAR(40) NOT NULL,
    details VARCHAR(1000),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    moderator_note VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    CONSTRAINT fk_community_report_post FOREIGN KEY (post_id) REFERENCES community_posts (id) ON DELETE CASCADE,
    CONSTRAINT fk_community_reporter FOREIGN KEY (reporter_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uk_community_report_post_user UNIQUE (post_id, reporter_id),
    INDEX idx_community_reports_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
