# HireSmart AI — Database Architecture & Entity Relationship Diagram (ERD)

This document provides the complete relational architecture for **HireSmart AI**, adhering to the hackathon enterprise specification across **15 normalized relational tables**.

```mermaid
erDiagram
    users ||--o| candidates : "has candidate profile"
    users ||--o| recruiters : "has recruiter profile"
    companies ||--o{ recruiters : "employs"
    companies ||--o{ jobs : "posts"
    recruiters ||--o{ jobs : "manages"
    jobs ||--o{ applications : "receives"
    candidates ||--o{ applications : "submits"
    candidates ||--o{ resumes : "uploads"
    resumes ||--o| resume_analysis : "analyzed by AI"
    applications ||--o| resumes : "references"
    applications ||--o{ interviews : "schedules"
    interviews ||--o{ interview_questions : "contains"
    interviews ||--o{ interview_answers : "records"
    interviews ||--o| interview_reports : "evaluates"
    applications ||--o{ application_status_history : "tracks"
    users ||--o{ audit_logs : "triggers"

    users {
        BIGINT id PK
        VARCHAR email UK
        VARCHAR password_hash
        VARCHAR full_name
        ENUM role "ADMIN, RECRUITER, CANDIDATE"
        BOOLEAN is_verified
        ENUM status "ACTIVE, INACTIVE, SUSPENDED"
        TIMESTAMP created_at
    }

    companies {
        BIGINT id PK
        VARCHAR name UK
        VARCHAR website
        TEXT description
        VARCHAR industry
        VARCHAR location
    }

    candidates {
        BIGINT id PK
        BIGINT user_id FK
        VARCHAR phone
        VARCHAR title
        VARCHAR location
        JSON skills_json
        JSON education_json
        JSON experience_json
    }

    recruiters {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT company_id FK
        VARCHAR department
        VARCHAR title
    }

    jobs {
        BIGINT id PK
        BIGINT company_id FK
        BIGINT recruiter_id FK
        VARCHAR title
        LONGTEXT description
        ENUM employment_type
        DECIMAL min_salary
        DECIMAL max_salary
        JSON required_skills
        ENUM status "ACTIVE, PAUSED, CLOSED"
    }

    resumes {
        BIGINT id PK
        BIGINT candidate_id FK
        VARCHAR original_filename
        VARCHAR storage_key "Cloudflare R2 Key"
        VARCHAR storage_url "Cloudflare R2 CDN URL"
        BIGINT file_size
        LONGTEXT extracted_text "Extracted via PDFBox"
        TIMESTAMP upload_timestamp
    }

    resume_analysis {
        BIGINT id PK
        BIGINT resume_id FK
        TEXT summary
        JSON technical_skills
        JSON soft_skills
        JSON strengths
        JSON gaps_missing_info
        JSON suggested_improvements
        JSON potential_job_roles
    }

    applications {
        BIGINT id PK
        BIGINT job_id FK
        BIGINT candidate_id FK
        BIGINT resume_id FK
        ENUM status "APPLIED, UNDER_REVIEW, SHORTLISTED, INTERVIEW_SCHEDULED, INTERVIEWED, SELECTED, REJECTED"
        DECIMAL match_score
        TEXT match_explanation
        JSON matched_skills
        JSON missing_skills
    }

    interviews {
        BIGINT id PK
        BIGINT application_id FK
        BIGINT candidate_id FK
        BIGINT recruiter_id FK
        DATETIME scheduled_time
        VARCHAR meeting_link
        ENUM interview_type "AI_MOCK, TECHNICAL, HR"
        ENUM status "SCHEDULED, IN_PROGRESS, COMPLETED"
    }

    interview_questions {
        BIGINT id PK
        BIGINT job_id FK
        BIGINT interview_id FK
        TEXT question_text
        ENUM category "TECHNICAL, CODING, HR, SCENARIO"
        ENUM difficulty "EASY, MEDIUM, HARD"
    }

    interview_answers {
        BIGINT id PK
        BIGINT interview_id FK
        BIGINT question_id FK
        BIGINT candidate_id FK
        VARCHAR video_storage_url "Cloudflare R2 URL"
        LONGTEXT transcript_text
        DECIMAL score
        TEXT ai_feedback
    }

    interview_reports {
        BIGINT id PK
        BIGINT interview_id FK
        BIGINT candidate_id FK
        DECIMAL technical_score
        DECIMAL clarity_score
        DECIMAL relevance_score
        DECIMAL overall_score
        JSON strengths
        JSON areas_for_improvement
        TEXT summary
    }

    application_status_history {
        BIGINT id PK
        BIGINT application_id FK
        VARCHAR previous_status
        VARCHAR new_status
        BIGINT changed_by_user_id FK
        TEXT notes
        TIMESTAMP created_at
    }

    audit_logs {
        BIGINT id PK
        BIGINT user_id FK
        BIGINT company_id FK
        VARCHAR action
        VARCHAR entity_type
        BIGINT entity_id
        JSON details
        TIMESTAMP timestamp
    }
```

---

## 🔒 Cloudflare R2 Storage Architecture & Zero-Bloat Relational Storage

1. **PDF Storage Outside MySQL**: Resumes are uploaded to **Cloudflare R2** object storage (10 GB free tier with zero egress bandwidth costs).
2. **Metadata & Text in MySQL**:
   - `storage_key`: e.g. `resumes/cand_1_alex_johnson_7f8a9b.pdf`
   - `storage_url`: e.g. `https://pub-hiresmart-r2.cloudflarestorage.com/resumes/...`
   - `extracted_text`: Raw plain text parsed using **Apache PDFBox** for instant search and AI token processing.
3. **Data Integrity**: MySQL records hold only the CDN/presigned URL and storage keys. Heavy binary blobs never pollute database buffer pools.
