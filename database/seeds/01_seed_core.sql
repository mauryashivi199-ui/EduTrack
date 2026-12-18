-- ============================================================================
-- EduTrack Seed Data: AKTU Lucknow Colleges + MGIMT Banthara-Lucknow
-- 7 Academic Courses: B.Tech, Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma, Nursing
-- Default demo password for all seeded accounts: Admin@12345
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
    ('M.G. Institute of Management & Technology, Banthara - Lucknow', 'mgimt', 'mgimt.edu.in', 'admin@mgimt.edu.in', 'active'),
    ('IET Lucknow (AKTU)', 'iet-lucknow', 'ietlucknow.ac.in', 'registrar@ietlucknow.ac.in', 'active'),
    ('BBDITM Lucknow (AKTU)', 'bbditm-lko', 'bbditm.ac.in', 'admin@bbditm.ac.in', 'active'),
    ('SRMCEM Lucknow (AKTU)', 'srmcem-lko', 'srmcem.ac.in', 'info@srmcem.ac.in', 'active'),
    ('Bansal Institute (BIET), Lucknow', 'biet-lko', 'bansaliet.in', 'admin@bansaliet.in', 'active'),
    ('Goel Institute (GITM), Lucknow', 'gitm-lko', 'goel.edu.in', 'registrar@goel.edu.in', 'pending')
ON CONFLICT (slug) DO NOTHING;

DO $$
DECLARE
    pwd_hash CONSTANT TEXT := '$2a$10$e4Bj5UFxP7/.PCg6r2Lsq.GzQ346X56ql5qjmM3SG0jgfvY1xffoe';
    r_super UUID;
    r_admin UUID;
    r_faculty UUID;
    r_student UUID;

    p_starter UUID;
    p_growth UUID;
    p_enterprise UUID;

    i_mgimt UUID;
    i_iet UUID;
    i_bbditm UUID;
    i_srmcem UUID;
    i_biet UUID;
    i_gitm UUID;

    u_sa UUID;
    u_tmp UUID;

    -- B.Tech Departments
    d_cse UUID; d_aiml UUID; d_it UUID; d_me UUID; d_ee UUID; d_ce UUID; d_ece UUID; d_bt UUID;
    -- Polytechnic Departments
    d_poly_ce UUID; d_poly_cs UUID; d_poly_ee UUID; d_poly_me UUID; d_poly_ch UUID;
    -- B.Ed Departments
    d_bed_sci UUID; d_bed_art UUID; d_bed_com UUID;
    -- B.Com Departments
    d_bcom_acc UUID; d_bcom_bnk UUID; d_bcom_tax UUID;
    -- D.Pharma & B.Pharma Departments
    d_dph_phm UUID; d_dph_chm UUID;
    d_bph_phm UUID; d_bph_col UUID; d_bph_cog UUID;
    -- Nursing Departments
    d_nur_med UUID; d_nur_com UUID; d_nur_obg UUID;

    sess_id UUID;

    -- Courses
    c_cse UUID; c_aiml UUID; c_it UUID; c_me UUID; c_ee UUID; c_ce UUID; c_bt UUID;
    c_poly_cs UUID; c_poly_ce UUID; c_bed UUID; c_bcom UUID; c_dph UUID; c_bph UUID; c_nur UUID;

    -- Classes & Sections
    cls_btech4 UUID; cls_poly3 UUID; cls_bed1 UUID; cls_bcom1 UUID; cls_dph1 UUID; cls_bph1 UUID; cls_nur1 UUID;
    sec_btech4 UUID; sec_poly3 UUID; sec_bed1 UUID; sec_bcom1 UUID; sec_dph1 UUID; sec_bph1 UUID; sec_nur1 UUID;

    -- Subjects (including exact MGIMT B.Tech 4th Year AI&ML / CSE subjects from printed timetable)
    sub_pm UUID; sub_ai_dl UUID; sub_iot UUID; sub_pdp UUID; sub_startup UUID; sub_mini UUID; sub_lab_ai UUID; sub_proj1 UUID;
    sub_poly_os UUID; sub_poly_db UUID;
    sub_bed_ped UUID; sub_bcom_acc UUID; sub_dph_phm UUID; sub_bph_col UUID; sub_nur_med UUID;

    -- Faculty
    fac_santosh UUID; fac_ananya UUID; fac_vivek UUID; fac_alok UUID; fac_manoj UUID; fac_neha UUID; fac_pharma UUID; fac_nursing UUID;

    -- Students
    stu_1 UUID; stu_2 UUID; stu_3 UUID; stu_4 UUID; stu_5 UUID; stu_6 UUID;
    stu_7 UUID; stu_8 UUID; stu_9 UUID; stu_10 UUID; stu_11 UUID; stu_12 UUID;

    att_s1 UUID; att_s2 UUID;
    exam_s1 UUID; exam_s2 UUID; exam_s3 UUID; exam_s4 UUID; exam_s5 UUID; exam_s6 UUID; exam_mid UUID;
    fs_btech UUID; fs_dph UUID; fs_nur UUID;
    tt_btech UUID; tt_poly UUID; tt_bed UUID; tt_bcom UUID; tt_dph UUID; tt_bph UUID; tt_nur UUID;
    day_i INTEGER;
    i_idx INTEGER;
    tmp_inst UUID;
    extra_insts UUID[];
BEGIN
    SELECT id INTO r_super FROM roles WHERE name = 'super_admin';
    SELECT id INTO r_admin FROM roles WHERE name = 'institution_admin';
    SELECT id INTO r_faculty FROM roles WHERE name = 'faculty';
    SELECT id INTO r_student FROM roles WHERE name = 'student';

    SELECT id INTO p_starter FROM subscription_plans WHERE code = 'starter';
    SELECT id INTO p_growth FROM subscription_plans WHERE code = 'growth';
    SELECT id INTO p_enterprise FROM subscription_plans WHERE code = 'enterprise';

    SELECT id INTO i_mgimt FROM institutions WHERE slug = 'mgimt';
    SELECT id INTO i_iet FROM institutions WHERE slug = 'iet-lucknow';
    SELECT id INTO i_bbditm FROM institutions WHERE slug = 'bbditm-lko';
    SELECT id INTO i_srmcem FROM institutions WHERE slug = 'srmcem-lko';
    SELECT id INTO i_biet FROM institutions WHERE slug = 'biet-lko';
    SELECT id INTO i_gitm FROM institutions WHERE slug = 'gitm-lko';

    IF NOT EXISTS (SELECT 1 FROM subscriptions WHERE institution_id = i_mgimt) THEN
        INSERT INTO subscriptions (institution_id, plan_id, status) VALUES
            (i_mgimt, p_growth, 'active'),
            (i_iet, p_enterprise, 'active'),
            (i_bbditm, p_growth, 'active'),
            (i_srmcem, p_growth, 'active'),
            (i_biet, p_starter, 'active'),
            (i_gitm, p_starter, 'trial');
    END IF;

    SELECT id INTO u_sa FROM users WHERE institution_id IS NULL AND email = 'superadmin@edutrack.local';
    IF u_sa IS NULL THEN
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (NULL, 'Platform Super Admin', 'superadmin@edutrack.local', pwd_hash, 'active') RETURNING id INTO u_sa;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_sa, r_super, NULL);
    END IF;

    IF NOT EXISTS (SELECT 1 FROM departments WHERE institution_id = i_mgimt) THEN
        -- 1. B.Tech Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Computer Science & Engineering (CSE)', 'CSE') RETURNING id INTO d_cse;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'CSE (Artificial Intelligence & ML)', 'AIML') RETURNING id INTO d_aiml;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Information Technology (IT)', 'IT') RETURNING id INTO d_it;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Mechanical Engineering (ME)', 'ME') RETURNING id INTO d_me;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Electrical Engineering (EE)', 'EE') RETURNING id INTO d_ee;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Civil Engineering (CE)', 'CE') RETURNING id INTO d_ce;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Electronics & Communication (EC)', 'EC') RETURNING id INTO d_ece;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Tech', 'Biotechnology (BT)', 'BT') RETURNING id INTO d_bt;

        -- 2. Polytechnic (BTE Code 2288) Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Polytechnic', 'Civil Engineering (Polytechnic)', 'POLY-CE') RETURNING id INTO d_poly_ce;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Polytechnic', 'Computer Science (Polytechnic)', 'POLY-CS') RETURNING id INTO d_poly_cs;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Polytechnic', 'Electrical Engineering (Polytechnic)', 'POLY-EE') RETURNING id INTO d_poly_ee;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Polytechnic', 'Mechanical Engineering (Polytechnic)', 'POLY-ME') RETURNING id INTO d_poly_me;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Polytechnic', 'Chemical Engineering (Polytechnic)', 'POLY-CH') RETURNING id INTO d_poly_ch;

        -- 3. B.Ed Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Ed', 'Science & Mathematics Pedagogy', 'BED-SCI') RETURNING id INTO d_bed_sci;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Ed', 'Arts & Humanities Pedagogy', 'BED-ART') RETURNING id INTO d_bed_art;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Ed', 'Commerce & Social Studies', 'BED-COM') RETURNING id INTO d_bed_com;

        -- 4. B.Com Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Com', 'Accounting & Finance', 'BCOM-ACC') RETURNING id INTO d_bcom_acc;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Com', 'Banking & Insurance', 'BCOM-BNK') RETURNING id INTO d_bcom_bnk;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Com', 'Taxation & Auditing', 'BCOM-TAX') RETURNING id INTO d_bcom_tax;

        -- 5. D.Pharma Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'D.Pharma', 'Pharmaceutics (Diploma)', 'DPH-PHM') RETURNING id INTO d_dph_phm;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'D.Pharma', 'Pharmaceutical Chemistry', 'DPH-CHM') RETURNING id INTO d_dph_chm;

        -- 6. B.Pharma Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Pharma', 'Pharmaceutics (B.Pharma)', 'BPH-PHM') RETURNING id INTO d_bph_phm;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Pharma', 'Pharmacology & Toxicology', 'BPH-COL') RETURNING id INTO d_bph_col;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'B.Pharma', 'Pharmacognosy', 'BPH-COG') RETURNING id INTO d_bph_cog;

        -- 7. Nursing Departments
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Nursing', 'Medical-Surgical Nursing', 'NUR-MED') RETURNING id INTO d_nur_med;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Nursing', 'Community Health Nursing', 'NUR-COM') RETURNING id INTO d_nur_com;
        INSERT INTO departments (institution_id, program_name, name, code) VALUES (i_mgimt, 'Nursing', 'Obstetrics & Gynecology', 'NUR-OBG') RETURNING id INTO d_nur_obg;

        -- Academic Session
        INSERT INTO academic_sessions (institution_id, name, start_date, end_date, is_current)
        VALUES (i_mgimt, '2025-26 / 2026-27 (AKTU & BTE)', '2026-07-15', '2027-05-30', TRUE)
        RETURNING id INTO sess_id;

        -- Courses mapped to each Program
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_aiml, 'B.Tech 4th Year (CSE / AI&ML)', 'BTECH-AIML', 4) RETURNING id INTO c_aiml;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_cse, 'B.Tech CSE', 'BTECH-CSE', 4) RETURNING id INTO c_cse;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_it, 'B.Tech IT', 'BTECH-IT', 4) RETURNING id INTO c_it;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_me, 'B.Tech Mechanical Engineering', 'BTECH-ME', 4) RETURNING id INTO c_me;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ee, 'B.Tech Electrical Engineering', 'BTECH-EE', 4) RETURNING id INTO c_ee;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ce, 'B.Tech Civil Engineering', 'BTECH-CE', 4) RETURNING id INTO c_ce;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bt, 'B.Tech Biotechnology', 'BTECH-BT', 4) RETURNING id INTO c_bt;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_poly_cs, 'Polytechnic Diploma (Computer Science)', 'POLY-CS', 3) RETURNING id INTO c_poly_cs;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_poly_ce, 'Polytechnic Diploma (Civil Engg)', 'POLY-CE', 3) RETURNING id INTO c_poly_ce;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bed_sci, 'Bachelor of Education (B.Ed)', 'BED-2Y', 2) RETURNING id INTO c_bed;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bcom_acc, 'Bachelor of Commerce (B.Com)', 'BCOM-3Y', 3) RETURNING id INTO c_bcom;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_dph_phm, 'Diploma in Pharmacy (D.Pharma)', 'DPHARMA-2Y', 2) RETURNING id INTO c_dph;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bph_phm, 'Bachelor of Pharmacy (B.Pharma)', 'BPHARMA-4Y', 4) RETURNING id INTO c_bph;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_nur_med, 'B.Sc Nursing & Healthcare', 'NURSING-4Y', 4) RETURNING id INTO c_nur;

        -- Classes & Sections
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_aiml, 'B.Tech 4th Year (CSE / AI&ML)', 4) RETURNING id INTO cls_btech4;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_poly_cs, 'Polytechnic 2nd Year (CS)', 2) RETURNING id INTO cls_poly3;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_bed, 'B.Ed 1st Year', 1) RETURNING id INTO cls_bed1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_bcom, 'B.Com 1st Year', 1) RETURNING id INTO cls_bcom1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_dph, 'D.Pharma 1st Year', 1) RETURNING id INTO cls_dph1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_bph, 'B.Pharma 1st Year', 1) RETURNING id INTO cls_bph1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_nur, 'B.Sc Nursing 1st Year', 1) RETURNING id INTO cls_nur1;

        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_btech4, 'B.Tech 4th Yr (CSE / AI&ML)') RETURNING id INTO sec_btech4;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_poly3, 'Polytechnic CS-A') RETURNING id INTO sec_poly3;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_bed1, 'B.Ed Sec-A') RETURNING id INTO sec_bed1;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_bcom1, 'B.Com Sec-A') RETURNING id INTO sec_bcom1;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_dph1, 'D.Pharma Sec-A') RETURNING id INTO sec_dph1;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_bph1, 'B.Pharma Sec-A') RETURNING id INTO sec_bph1;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_nur1, 'Nursing Sec-A') RETURNING id INTO sec_nur1;

        -- Subjects (Exact MGIMT B.Tech 4th Year CSE/AI&ML Printed Timetable + Other Courses)
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Project Management (PM)', 'BOE070', 4.0) RETURNING id INTO sub_pm;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Artificial Intelligence / Deep Learning', 'BCS701/BAI701', 4.0) RETURNING id INTO sub_ai_dl;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Internet of Things (IoT)', 'BCS070', 4.0) RETURNING id INTO sub_iot;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Personality Development (PDP)', 'PDP', 2.0) RETURNING id INTO sub_pdp;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Startup & Entrepreneurial Assessment', 'BCS754', 2.0) RETURNING id INTO sub_startup;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Mini Project / Internship Assessment', 'BCS752', 2.0) RETURNING id INTO sub_mini;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'LAB AI / LAB DL', 'BCS751/BAI751', 2.0) RETURNING id INTO sub_lab_ai;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_aiml, 'Project I', 'BCS753', 4.0) RETURNING id INTO sub_proj1;

        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_poly_cs, 'Operating Systems (Poly)', 'BTE-301', 4.0) RETURNING id INTO sub_poly_os;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_poly_cs, 'DBMS & SQL Lab', 'BTE-302', 4.0) RETURNING id INTO sub_poly_db;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_bed, 'Childhood & Pedagogy', 'BED-101', 4.0) RETURNING id INTO sub_bed_ped;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_bcom, 'Corporate Accounting', 'BCOM-101', 4.0) RETURNING id INTO sub_bcom_acc;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_dph, 'Pharmaceutics I', 'DPH-101', 4.0) RETURNING id INTO sub_dph_phm;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_bph, 'Human Anatomy & Pharmacology', 'BPH-101', 4.0) RETURNING id INTO sub_bph_col;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_nur, 'Anatomy & Nursing Foundations', 'NUR-101', 4.0) RETURNING id INTO sub_nur_med;

        -- MGIMT Admin
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Dr. Rajesh Verma', 'admin@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_admin, i_mgimt);

        -- MGIMT Faculty (including Mr. Santosh Chaudhary from MGIMT printed timetable!)
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Ananya Tiwari', 'faculty@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_aiml, 'MGIMT-FAC-101', 'HOD (CSE / AI&ML)') RETURNING id INTO fac_ananya;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Mr. Santosh Chaudhary', 'santosh.c@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_cse, 'MGIMT-FAC-102', 'Senior Faculty (PM & IoT)') RETURNING id INTO fac_santosh;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Vivek Srivastava', 'vivek.it@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_poly_cs, 'MGIMT-FAC-103', 'Lecturer (Polytechnic CS)') RETURNING id INTO fac_vivek;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Er. Alok Dwivedi', 'alok.ce@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_ce, 'MGIMT-FAC-104', 'Associate Professor (Civil)') RETURNING id INTO fac_alok;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Manoj Bajpai', 'manoj.me@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_me, 'MGIMT-FAC-105', 'Professor (Mechanical)') RETURNING id INTO fac_manoj;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Neha Saxena', 'neha.ee@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_ee, 'MGIMT-FAC-106', 'Assistant Professor (Electrical)') RETURNING id INTO fac_neha;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Dr. Kavita Joshi', 'kavita.pharma@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_bph_phm, 'MGIMT-FAC-107', 'HOD Pharmacy (B.Pharma & D.Pharma)') RETURNING id INTO fac_pharma;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Dr. Sunita Sharma', 'sunita.nur@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_nur_med, 'MGIMT-FAC-108', 'Principal Nursing & B.Ed') RETURNING id INTO fac_nursing;

        -- MGIMT Students across ALL 7 Programs (with real Admission Dates for Passout Batch)
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Shivangi Maurya', 'student@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_aiml, 'AKTU23649001', DATE '2023-08-14') RETURNING id INTO stu_1;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Aarav Mishra', 'aarav.cse@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_cse, 'AKTU23649002', DATE '2023-08-14') RETURNING id INTO stu_2;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Rohan Awasthi', 'rohan.it@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_it, 'AKTU23649003', DATE '2023-08-14') RETURNING id INTO stu_3;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Harshita Verma', 'harshita.ce@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_ce, 'AKTU23649004', DATE '2023-08-14') RETURNING id INTO stu_4;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Utkarsh Singh', 'utkarsh.me@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_me, 'AKTU23649005', DATE '2023-08-14') RETURNING id INTO stu_5;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Nikhil Dubey', 'nikhil.ee@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_ee, 'AKTU23649006', DATE '2023-08-14') RETURNING id INTO stu_6;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Saurabh Yadav', 'saurabh.poly@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number, admission_date)
        VALUES (i_mgimt, u_tmp, d_poly_cs, 'BTE2288007', DATE '2024-08-10') RETURNING id INTO stu_7;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Priya Tripathi', 'priya.bed@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_bed_sci, 'MGIMT25BED008') RETURNING id INTO stu_8;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Karan Bajpai', 'karan.bcom@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_bcom_acc, 'MGIMT25BCOM009') RETURNING id INTO stu_9;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Anjali Gupta', 'anjali.dph@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_dph_phm, 'MGIMT25DPH010') RETURNING id INTO stu_10;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Divya Chauhan', 'divya.bph@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_bph_phm, 'AKTU25BPH011') RETURNING id INTO stu_11;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Sneha Shukla', 'sneha.nur@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_nur_med, 'MGIMT25NUR012') RETURNING id INTO stu_12;

        -- Attendance Sessions & Records
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_santosh, sub_pm, sec_btech4, CURRENT_DATE - 2, 'Project Lifecycle & Risk Management') RETURNING id INTO att_s1;
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_ananya, sub_ai_dl, sec_btech4, CURRENT_DATE - 1, 'Neural Networks & Deep Learning') RETURNING id INTO att_s2;

        INSERT INTO attendance_records (institution_id, attendance_session_id, student_id, status) VALUES
            (i_mgimt, att_s1, stu_1, 'present'), (i_mgimt, att_s1, stu_2, 'present'), (i_mgimt, att_s1, stu_3, 'present'),
            (i_mgimt, att_s1, stu_4, 'present'), (i_mgimt, att_s1, stu_5, 'absent'),  (i_mgimt, att_s1, stu_6, 'present'),
            (i_mgimt, att_s1, stu_7, 'present'), (i_mgimt, att_s1, stu_8, 'present'), (i_mgimt, att_s1, stu_9, 'present'),
            (i_mgimt, att_s1, stu_10, 'present'),(i_mgimt, att_s1, stu_11, 'present'),(i_mgimt, att_s1, stu_12, 'present'),
            (i_mgimt, att_s2, stu_1, 'present'), (i_mgimt, att_s2, stu_2, 'present'), (i_mgimt, att_s2, stu_3, 'absent'),
            (i_mgimt, att_s2, stu_4, 'present'), (i_mgimt, att_s2, stu_5, 'present'), (i_mgimt, att_s2, stu_6, 'absent'),
            (i_mgimt, att_s2, stu_7, 'present'), (i_mgimt, att_s2, stu_8, 'present'), (i_mgimt, att_s2, stu_9, 'present'),
            (i_mgimt, att_s2, stu_10, 'present'),(i_mgimt, att_s2, stu_11, 'present'),(i_mgimt, att_s2, stu_12, 'present');

        -- Exact MGIMT B.Tech 4th Year (CSE / AI&ML) Printed Timetable (Mon-Sat, Periods I-V)
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from)
        VALUES (i_mgimt, sess_id, sec_btech4, DATE '2026-07-15') RETURNING id INTO tt_btech;

        FOR day_i IN 1..6 LOOP
            -- Period I (9:05-10:05): PM BOE070 (Mr. Santosh Chaudhary)
            INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number)
            VALUES (i_mgimt, tt_btech, day_i, '09:05', '10:05', sub_pm, fac_santosh, 'B.Tech Block-1');
            -- Period II (10:05-11:05): AI BCS701 / DL BAI701
            INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number)
            VALUES (i_mgimt, tt_btech, day_i, '10:05', '11:05', sub_ai_dl, fac_ananya, 'B.Tech Block-1');
            -- Period III (11:05-12:05): IoT BCS070
            INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number)
            VALUES (i_mgimt, tt_btech, day_i, '11:05', '12:05', sub_iot, fac_santosh, 'B.Tech Block-1');
            -- Period V (01:00-02:00): Project I BCS753
            INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number)
            VALUES (i_mgimt, tt_btech, day_i, '13:00', '14:00', sub_proj1, fac_ananya, 'AI&ML Project Lab');
        END LOOP;

        -- Period IV (12:05-1:00) exact daily schedule from MGIMT timetable
        INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number) VALUES
            (i_mgimt, tt_btech, 1, '12:05', '13:00', sub_pdp, fac_ananya, 'Seminar Room'),
            (i_mgimt, tt_btech, 2, '12:05', '13:00', sub_pdp, fac_ananya, 'Seminar Room'),
            (i_mgimt, tt_btech, 3, '12:05', '13:00', sub_startup, fac_santosh, 'E-Cell Hall'),
            (i_mgimt, tt_btech, 4, '12:05', '13:00', sub_startup, fac_santosh, 'E-Cell Hall'),
            (i_mgimt, tt_btech, 5, '12:05', '13:00', sub_mini, fac_ananya, 'AI&ML Lab'),
            (i_mgimt, tt_btech, 6, '12:05', '13:00', sub_lab_ai, fac_ananya, 'AI/DL Lab');

        -- Separate Timetables for Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma, Nursing
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_poly3, DATE '2026-07-15') RETURNING id INTO tt_poly;
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_bed1, DATE '2026-07-15') RETURNING id INTO tt_bed;
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_bcom1, DATE '2026-07-15') RETURNING id INTO tt_bcom;
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_dph1, DATE '2026-07-15') RETURNING id INTO tt_dph;
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_bph1, DATE '2026-07-15') RETURNING id INTO tt_bph;
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from) VALUES (i_mgimt, sess_id, sec_nur1, DATE '2026-07-15') RETURNING id INTO tt_nur;

        FOR day_i IN 1..6 LOOP
            INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number) VALUES
                (i_mgimt, tt_poly, day_i, '09:05', '10:05', sub_poly_os, fac_vivek, 'Poly-CS-1'),
                (i_mgimt, tt_poly, day_i, '10:05', '11:05', sub_poly_db, fac_vivek, 'Poly-Lab'),
                (i_mgimt, tt_bed,  day_i, '09:05', '10:05', sub_bed_ped, fac_nursing, 'B.Ed-Room-2'),
                (i_mgimt, tt_bcom, day_i, '09:05', '10:05', sub_bcom_acc, fac_santosh, 'Mgmt-102'),
                (i_mgimt, tt_dph,  day_i, '09:05', '10:05', sub_dph_phm, fac_pharma, 'Pharma-Lab-1'),
                (i_mgimt, tt_bph,  day_i, '10:05', '11:05', sub_bph_col, fac_pharma, 'Pharma-Hall'),
                (i_mgimt, tt_nur,  day_i, '09:05', '10:05', sub_nur_med, fac_nursing, 'Nursing-Ward-1');
        END LOOP;

        -- Semester-Wise AKTU University Exams (Sem 1 to Sem 7) + Results
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 1 University Exam', 'semester', DATE '2023-12-18', DATE '2024-01-05', TRUE) RETURNING id INTO exam_s1;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 2 University Exam', 'semester', DATE '2024-05-20', DATE '2024-06-10', TRUE) RETURNING id INTO exam_s2;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 3 University Exam', 'semester', DATE '2024-12-16', DATE '2025-01-04', TRUE) RETURNING id INTO exam_s3;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 4 University Exam', 'semester', DATE '2025-05-19', DATE '2025-06-08', TRUE) RETURNING id INTO exam_s4;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 5 University Exam', 'semester', DATE '2025-12-15', DATE '2026-01-03', TRUE) RETURNING id INTO exam_s5;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 6 University Exam', 'semester', DATE '2026-05-18', DATE '2026-06-06', TRUE) RETURNING id INTO exam_s6;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU Semester 7 PUT / Internal Exam', 'internal', CURRENT_DATE - 10, CURRENT_DATE - 4, TRUE)
        RETURNING id INTO exam_mid;

        INSERT INTO exam_results (institution_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade) VALUES
            (i_mgimt, exam_s1, stu_1, sub_pm, 82, 100, 'A'),
            (i_mgimt, exam_s1, stu_1, sub_iot, 86, 100, 'A+'),
            (i_mgimt, exam_s2, stu_1, sub_ai_dl, 88, 100, 'A+'),
            (i_mgimt, exam_s2, stu_1, sub_poly_os, 84, 100, 'A'),
            (i_mgimt, exam_s3, stu_1, sub_poly_db, 89, 100, 'A+'),
            (i_mgimt, exam_s3, stu_1, sub_proj1, 91, 100, 'O'),
            (i_mgimt, exam_s4, stu_1, sub_ai_dl, 87, 100, 'A+'),
            (i_mgimt, exam_s4, stu_1, sub_iot, 85, 100, 'A+'),
            (i_mgimt, exam_s5, stu_1, sub_pm, 90, 100, 'O'),
            (i_mgimt, exam_s5, stu_1, sub_startup, 88, 100, 'A+'),
            (i_mgimt, exam_s6, stu_1, sub_ai_dl, 92, 100, 'O'),
            (i_mgimt, exam_s6, stu_1, sub_mini, 94, 100, 'O'),
            (i_mgimt, exam_mid, stu_1, sub_pm, 47, 50, 'A+'),
            (i_mgimt, exam_mid, stu_1, sub_ai_dl, 48, 50, 'O'),
            (i_mgimt, exam_mid, stu_1, sub_iot, 45, 50, 'A+'),
            (i_mgimt, exam_s6, stu_2, sub_ai_dl, 85, 100, 'A+'),
            (i_mgimt, exam_mid, stu_2, sub_ai_dl, 44, 50, 'A+');

        INSERT INTO assignments (institution_id, faculty_id, subject_id, section_id, title, description, due_at) VALUES
            (i_mgimt, fac_ananya, sub_ai_dl, sec_btech4, 'Deep Learning CNN Model Lab', 'Train & evaluate image classifier for BCS751/BAI751.', NOW() + INTERVAL '5 days'),
            (i_mgimt, fac_santosh, sub_pm, sec_btech4, 'Project Management WBS Report', 'Prepare Work Breakdown Structure & PERT chart for BOE070.', NOW() + INTERVAL '7 days');

        INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
        VALUES (i_mgimt, c_aiml, sess_id, 'B.Tech Annual Tuition & Lab Fee', 62000.00, CURRENT_DATE + 15) RETURNING id INTO fs_btech;
        INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
        VALUES (i_mgimt, c_dph, sess_id, 'D.Pharma Annual Fee', 45000.00, CURRENT_DATE + 15) RETURNING id INTO fs_dph;
        INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
        VALUES (i_mgimt, c_nur, sess_id, 'B.Sc Nursing Clinical & Tuition Fee', 58000.00, CURRENT_DATE + 15) RETURNING id INTO fs_nur;

        INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status) VALUES
            (i_mgimt, stu_1, fs_btech, 62000.00, 62000.00, 'paid'),
            (i_mgimt, stu_2, fs_btech, 62000.00, 40000.00, 'partial'),
            (i_mgimt, stu_10, fs_dph, 45000.00, 45000.00, 'paid'),
            (i_mgimt, stu_12, fs_nur, 58000.00, 30000.00, 'partial');

        INSERT INTO faculty_subjects (institution_id, faculty_id, subject_id, section_id, academic_session_id) VALUES
            (i_mgimt, fac_santosh, sub_pm, sec_btech4, sess_id),
            (i_mgimt, fac_santosh, sub_iot, sec_btech4, sess_id),
            (i_mgimt, fac_ananya, sub_ai_dl, sec_btech4, sess_id),
            (i_mgimt, fac_ananya, sub_proj1, sec_btech4, sess_id),
            (i_mgimt, fac_vivek, sub_poly_os, sec_poly3, sess_id),
            (i_mgimt, fac_pharma, sub_dph_phm, sec_dph1, sess_id),
            (i_mgimt, fac_nursing, sub_nur_med, sec_nur1, sess_id);

        INSERT INTO notifications (institution_id, title, message) VALUES
            (i_mgimt, '[AKTU Circular] Odd Semester Exam Form & Carry Over Schedule (2026-27)', 'Dr. APJ AKTU Lucknow has released examination form filling dates for B.Tech, B.Pharma, MBA, and MCA. Verify subjects on erp.aktu.ac.in before deadline.'),
            (i_mgimt, '[AKTU Circular] OneView Result & SGPA/CGPA Update', 'Even & Odd semester OneView results are live. Enter your AKTU Roll Number in Exam Results -> OneView Lookup to view semester-wise SGPA.'),
            (i_mgimt, '[BTEUP Notice] Polytechnic Practical & Sessional Schedule (Code 2288)', 'BTEUP Lucknow has announced practical viva and sessional marks upload window for Diploma Engineering.'),
            (i_mgimt, '[MGIMT Campus] Banthara-Lucknow Class Timetable Published', 'Updated Time Table (W.E.F. 15/07/2026) is now live for B.Tech, Polytechnic, B.Ed, B.Com, D.Pharma, B.Pharma & Nursing.');

        INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, metadata) VALUES
            (i_mgimt, u_sa, 'institution.approved', 'institution', '{"slug":"mgimt","aktuCode":"649","bteCode":"2288"}'::jsonb);
    END IF;

    -- Sibling AKTU Lucknow Colleges
    extra_insts := ARRAY[i_iet, i_bbditm, i_srmcem, i_biet];
    FOREACH tmp_inst IN ARRAY extra_insts LOOP
        IF NOT EXISTS (SELECT 1 FROM students WHERE institution_id = tmp_inst) THEN
            INSERT INTO departments (institution_id, program_name, name, code) VALUES
                (tmp_inst, 'B.Tech', 'Computer Science & Engineering', 'CSE'),
                (tmp_inst, 'B.Tech', 'Information Technology', 'IT');
            INSERT INTO users (institution_id, name, email, password_hash, status)
            VALUES (tmp_inst, 'Campus Admin', 'admin@campus.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
            INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_admin, tmp_inst);
            FOR i_idx IN 1..4 LOOP
                INSERT INTO users (institution_id, name, email, password_hash, status)
                VALUES (tmp_inst, 'Student ' || i_idx, 'stu' || i_idx || '@campus.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
                INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, tmp_inst);
                INSERT INTO students (institution_id, user_id, enrollment_number)
                VALUES (tmp_inst, u_tmp, 'AKTU-' || left(tmp_inst::text, 4) || '-' || i_idx);
            END LOOP;
            INSERT INTO users (institution_id, name, email, password_hash, status)
            VALUES (tmp_inst, 'Senior Faculty', 'faculty@campus.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
            INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, tmp_inst);
            INSERT INTO faculty (institution_id, user_id, employee_code, designation)
            VALUES (tmp_inst, u_tmp, 'FAC-' || left(tmp_inst::text, 4) || '-01', 'Professor');
        END IF;
    END LOOP;
END $$;
