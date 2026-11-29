-- =============================================================================
-- HIRESMART AI — HACKATHON DEMONSTRATION SEED DATA (Java 25)
-- Passwords below are BCrypt hashes for: Password@123 ($2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2)
-- =============================================================================

USE hiresmart_db;

-- 1. USERS
INSERT INTO users (id, email, password_hash, full_name, role, is_verified, status) VALUES
(1, 'admin@hiresmart.ai', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'HireSmart SuperAdmin', 'ADMIN', TRUE, 'ACTIVE'),
(2, 'recruiter@techcorp.com', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'Sarah Jenkins', 'RECRUITER', TRUE, 'ACTIVE'),
(3, 'recruiter@cloudscale.io', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'Michael Chang', 'RECRUITER', TRUE, 'ACTIVE'),
(4, 'alex.johnson@email.com', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'Alex Johnson', 'CANDIDATE', TRUE, 'ACTIVE'),
(5, 'priya.sharma@email.com', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'Priya Sharma', 'CANDIDATE', TRUE, 'ACTIVE'),
(6, 'david.kim@email.com', '$2a$10$eAccYoNOz2F5DO7edAOAOO89.v9Hq1fK3hWJ9Y8u0N5v0O9v5N4a2', 'David Kim', 'CANDIDATE', TRUE, 'ACTIVE');

-- 2. COMPANIES
INSERT INTO companies (id, name, website, description, logo_url, industry, location) VALUES
(1, 'TechCorp Innovations', 'https://techcorp.example.com', 'Enterprise cloud computing and AI software development pioneer.', 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?auto=format&fit=crop&w=200&q=80', 'Enterprise Software', 'San Francisco, CA / Remote'),
(2, 'CloudScale Systems', 'https://cloudscale.example.com', 'Next-generation DevOps, Kubernetes, and distributed streaming solutions.', 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=200&q=80', 'Cloud Infrastructure', 'Austin, TX / Hybrid');

-- 3. CANDIDATES
INSERT INTO candidates (id, user_id, phone, title, location, bio, education_json, skills_json, experience_json, projects_json, certifications_json, linkedin_url, github_url) VALUES
(1, 4, '+1 (555) 234-5678', 'Senior Full-Stack Java 25 & React Developer', 'San Francisco, CA', 
 'Passionate full-stack software engineer with 5 years experience building distributed microservices and reactive SPAs using Java 25.',
 JSON_ARRAY(JSON_OBJECT('degree', 'B.S. in Computer Science', 'institution', 'UC Berkeley', 'year', '2021')),
 JSON_ARRAY('Java 25', 'Spring Boot', 'Spring Security', 'React.js', 'TypeScript', 'MySQL', 'Docker', 'AWS', 'Tailwind CSS', 'REST APIs'),
 JSON_ARRAY(JSON_OBJECT('role', 'Software Engineer', 'company', 'Apex Solutions', 'years', '2021-Present', 'highlights', 'Built high-throughput payment microservice processing 10k req/sec.')),
 JSON_ARRAY(JSON_OBJECT('title', 'Distributed Task Scheduler', 'tech', 'Java 25, Spring Boot, Redis', 'link', 'https://github.com/alexj/scheduler')),
 JSON_ARRAY('AWS Certified Solutions Architect', 'Oracle Certified Java Professional'),
 'https://linkedin.com/in/alex-johnson-dev', 'https://github.com/alexj-dev'),

(2, 5, '+1 (555) 345-6789', 'AI & Machine Learning Engineer', 'Seattle, WA',
 'Specialized in Natural Language Processing, LLM fine-tuning, RAG pipelines, and high-performance Python backends.',
 JSON_ARRAY(JSON_OBJECT('degree', 'M.S. in Artificial Intelligence', 'institution', 'University of Washington', 'year', '2023')),
 JSON_ARRAY('Python', 'PyTorch', 'LangChain', 'FastAPI', 'Spring Boot', 'Vector Databases', 'Docker', 'PostgreSQL'),
 JSON_ARRAY(JSON_OBJECT('role', 'ML Research Associate', 'company', 'DeepAI Labs', 'years', '2023-Present', 'highlights', 'Implemented enterprise RAG search reducing latency by 45%.')),
 JSON_ARRAY(JSON_OBJECT('title', 'Resume NLP Matcher', 'tech', 'Python, Transformers, ChromaDB', 'link', 'https://github.com/priyasharma/nlp-matcher')),
 JSON_ARRAY('TensorFlow Developer Certificate', 'DeepLearning.AI Specialization'),
 'https://linkedin.com/in/priya-sharma-ai', 'https://github.com/priya-ai');

-- 4. RECRUITERS
INSERT INTO recruiters (id, user_id, company_id, department, title, phone) VALUES
(1, 2, 1, 'Engineering Talent Acquisition', 'Lead Technical Recruiter', '+1 (555) 876-5432'),
(2, 3, 2, 'People & Culture', 'Senior Technical Recruiter', '+1 (555) 987-6543');

-- 5. JOBS
INSERT INTO jobs (id, company_id, recruiter_id, title, department, description, location, employment_type, experience_level, min_salary, max_salary, required_skills, status, approval_status, vacancies_count) VALUES
(1, 1, 1, 'Senior Java 25 Spring Boot Engineer', 'Core Backend',
 'We are seeking a seasoned Java backend engineer to lead our microservices transformation using Java 25. You will architect robust, fault-tolerant REST APIs, design relational data models, and integrate AI agent features.',
 'San Francisco, CA / Remote', 'FULL_TIME', 'Senior (4+ years)', 135000.00, 175000.00,
 JSON_ARRAY('Java 25', 'Spring Boot', 'Spring Security', 'MySQL', 'Docker', 'REST APIs', 'Cloudflare R2 / AWS S3'), 'ACTIVE', 'APPROVED', 3),

(2, 1, 1, 'Full-Stack React & Spring Developer', 'Product Engineering',
 'Seeking a dual-threat full stack developer to ship candidate-facing analytics dashboards and recruitment workflows using React, Tailwind CSS, Java 25, and Spring Boot.',
 'San Francisco, CA / Hybrid', 'FULL_TIME', 'Mid-Level (2-4 years)', 110000.00, 145000.00,
 JSON_ARRAY('React.js', 'JavaScript', 'Tailwind CSS', 'Java 25', 'Spring Boot', 'REST APIs'), 'ACTIVE', 'APPROVED', 2),

(3, 2, 2, 'AI & NLP Integration Engineer', 'AI Research',
 'Join our pioneering AI team to develop production generative AI agents, automated resume parsing pipelines, and speech-to-text interview analytics engines.',
 'Austin, TX / Remote', 'FULL_TIME', 'Senior (3+ years)', 140000.00, 185000.00,
 JSON_ARRAY('Python', 'FastAPI', 'Spring Boot', 'LLMs', 'Vector Databases', 'PyTorch'), 'ACTIVE', 'APPROVED', 1),

(4, 2, 2, 'Cloud Infrastructure & DevOps Engineer', 'Platform Reliability',
 'Manage high-availability Kubernetes clusters, Cloudflare R2 edge storage caches, and automated CI/CD deployment pipelines.',
 'Remote / Worldwide', 'FULL_TIME', 'Mid-Level (2+ years)', 115000.00, 150000.00,
 JSON_ARRAY('Docker', 'Kubernetes', 'AWS/Cloudflare', 'Terraform', 'CI/CD'), 'ACTIVE', 'PENDING_APPROVAL', 4);

-- 6. RESUMES (Stored in Cloudflare R2 object storage with links stored in MySQL)
INSERT INTO resumes (id, candidate_id, original_filename, storage_key, storage_url, file_size, content_type, extracted_text) VALUES
(1, 1, 'Alex_Johnson_Resume_2026.pdf', 'resumes/cand_1_alex_johnson_7f8a9b.pdf', 
 'https://pub-hiresmart-r2.cloudflarestorage.com/resumes/cand_1_alex_johnson_7f8a9b.pdf', 
 245890, 'application/pdf', 
 'Alex Johnson\nFull-Stack Java 25 & React Developer\nEmail: alex.johnson@email.com\nPhone: (555) 234-5678\nLocation: San Francisco, CA\n\nPROFESSIONAL SUMMARY:\nSeasoned Software Engineer with 5+ years of experience in Java 25, Spring Boot, Spring Security, microservices architecture, and modern React SPAs. Experienced in MySQL optimization, Docker containerization, and Cloudflare R2 cloud storage.');

-- 7. RESUME_ANALYSIS
INSERT INTO resume_analysis (id, resume_id, summary, technical_skills, soft_skills, education_summary, experience_summary, strengths, gaps_missing_info, suggested_improvements, potential_job_roles, raw_ai_response) VALUES
(1, 1, 
 'Strong full-stack candidate with extensive Java 25 Spring Boot backend engineering and React.js modern frontend development experience.',
 JSON_ARRAY('Java 25', 'Spring Boot', 'Spring Data JPA', 'Spring Security', 'React.js', 'Tailwind CSS', 'MySQL', 'Docker', 'Cloudflare R2', 'REST APIs'),
 JSON_ARRAY('System Design', 'Agile Collaboration', 'Technical Leadership', 'Problem Solving'),
 'B.S. in Computer Science from UC Berkeley (GPA 3.8/4.0)',
 '5+ years building distributed Java microservices and React SPAs at Apex Solutions.',
 JSON_ARRAY('Excellent alignment with Java 25 Spring Boot backend core stack', 'Demonstrated production experience handling 10k req/sec', 'Strong full-stack breadth covering React and Tailwind'),
 JSON_ARRAY('Could highlight automated test coverage metrics (JUnit 5, Mockito)', 'Mention Kubernetes cluster orchestration in production if applicable'),
 JSON_ARRAY('Add quantitative impact metrics to project descriptions', 'Include a designated section for CI/CD pipeline automation and code quality tools'),
 JSON_ARRAY('Senior Java Backend Engineer', 'Full-Stack Software Engineer', 'Lead Spring Boot Architect'),
 '{"status": "SUCCESS", "analysis_engine": "HireSmart Gemini AI"}');

-- 8. APPLICATIONS
INSERT INTO applications (id, job_id, candidate_id, resume_id, status, match_score, skills_match_score, experience_match_score, education_match_score, match_explanation, matched_skills, missing_skills) VALUES
(1, 1, 1, 1, 'SHORTLISTED', 94.50, 96.00, 92.00, 95.00,
 'Exceptional match! Candidate exceeds core requirements for Java 25, Spring Boot, Spring Security, MySQL, and cloud storage integration. 5 years of verified professional experience.',
 JSON_ARRAY('Java 25', 'Spring Boot', 'Spring Security', 'MySQL', 'Docker', 'REST APIs', 'Cloudflare R2'),
 JSON_ARRAY('Kubernetes production clustering'));
