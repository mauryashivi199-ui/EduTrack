-- ============================================================================
-- EduTrack Initial Seed Data (Local Development & Testing)
-- ============================================================================

INSERT INTO roles (name, description) VALUES
    ('super_admin', 'Platform owner managing all institutions and plans'),
    ('institution_admin', 'Institution administrator managing a single college/school'),
    ('faculty', 'Faculty member managing attendance, marks, and assignments'),
    ('student', 'Student accessing attendance, marks, timetable, and reports')
ON CONFLICT (name) DO NOTHING;

INSERT INTO permissions (code, description) VALUES
    ('institutions:manage', 'Create, approve, and suspend institutions'),
    ('users:manage', 'Create and manage institution users'),
    ('students:manage', 'CRUD operations on student records'),
    ('faculty:manage', 'CRUD operations on faculty records'),
    ('attendance:write', 'Mark and update attendance'),
    ('attendance:read', 'View attendance reports'),
    ('exams:write', 'Create exams and enter marks'),
    ('exams:read', 'View exam results'),
    ('fees:manage', 'Manage fee structures and payments'),
    ('audit:read', 'View audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO subscription_plans (name, code, max_students, max_faculty, monthly_price_inr) VALUES
    ('Starter Campus', 'starter', 500, 50, 4999.00),
    ('Growth Campus', 'growth', 2500, 200, 14999.00),
    ('Enterprise University', 'enterprise', 20000, 1500, 49999.00)
ON CONFLICT (code) DO NOTHING;

INSERT INTO institutions (name, slug, domain, contact_email, status) VALUES
    ('MGIMT College', 'mgimt', 'mgimt.edutrack.local', 'admin@mgimt.edu.in', 'active'),
    ('Apex Institute of Technology', 'apex-tech', 'apex.edutrack.local', 'admin@apextech.edu.in', 'active')
ON CONFLICT (slug) DO NOTHING;
