-- ============================================================================
-- EduTrack Seed Data: AKTU Lucknow Colleges + MGIMT (AKTU 649 / BTE 2288)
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
    ('M.G. Institute of Management & Technology (MGIMT), Lucknow', 'mgimt', 'mgimt.edu.in', 'admin@mgimt.edu.in', 'active'),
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

    -- MGIMT Departments
    d_cse UUID;
    d_it UUID;
    d_ce UUID;
    d_me UUID;
    d_ee UUID;
    d_ece UUID;
    d_aiml UUID;
    d_ds UUID;
    d_mba UUID;
    d_mca UUID;
    d_bba UUID;
    d_bca UUID;
    d_poly UUID;

    sess_id UUID;
    c_cse UUID;
    c_it UUID;
    c_ce UUID;
    c_me UUID;
    c_ee UUID;
    c_ece UUID;
    c_aiml UUID;
    c_ds UUID;
    c_mba UUID;
    c_mca UUID;
    c_bba UUID;
    c_bca UUID;
    c_poly UUID;

    cls_cse5 UUID;
    cls_it5 UUID;
    cls_ce5 UUID;
    cls_me5 UUID;
    cls_ee5 UUID;
    cls_ece5 UUID;
    cls_aiml3 UUID;
    cls_ds3 UUID;
    cls_mba1 UUID;
    cls_mca1 UUID;
    cls_bca1 UUID;
    cls_poly3 UUID;
    sec_cse_a UUID;
    sec_cse_b UUID;
    sec_it_a UUID;
    sec_ce_a UUID;
    sec_me_a UUID;
    sec_ee_a UUID;

    sub_cloud UUID;
    sub_dbms UUID;
    sub_os UUID;
    sub_web UUID;
    sub_struct UUID;
    sub_thermo UUID;
    sub_power UUID;

    fac_1 UUID;
    fac_2 UUID;
    fac_3 UUID;
    fac_4 UUID;
    fac_5 UUID;

    stu_1 UUID;
    stu_2 UUID;
    stu_3 UUID;
    stu_4 UUID;
    stu_5 UUID;
    stu_6 UUID;
    stu_7 UUID;
    stu_8 UUID;
    stu_9 UUID;
    stu_10 UUID;

    att_s1 UUID;
    att_s2 UUID;
    att_s3 UUID;
    exam_mid UUID;
    exam_bte UUID;
    fs_btech UUID;
    tt_id UUID;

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

    -- Platform Super Admin
    SELECT id INTO u_sa FROM users WHERE institution_id IS NULL AND email = 'superadmin@edutrack.local';
    IF u_sa IS NULL THEN
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (NULL, 'Platform Super Admin', 'superadmin@edutrack.local', pwd_hash, 'active')
        RETURNING id INTO u_sa;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_sa, r_super, NULL);
    END IF;

    -- MGIMT Lucknow Full Engineering & Management Structure
    IF NOT EXISTS (SELECT 1 FROM departments WHERE institution_id = i_mgimt) THEN
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Computer Science & Engineering', 'CSE') RETURNING id INTO d_cse;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Information Technology', 'IT') RETURNING id INTO d_it;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Civil Engineering', 'CE') RETURNING id INTO d_ce;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Mechanical Engineering', 'ME') RETURNING id INTO d_me;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Electrical Engineering', 'EE') RETURNING id INTO d_ee;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Electronics & Communication', 'ECE') RETURNING id INTO d_ece;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Artificial Intelligence & ML', 'AIML') RETURNING id INTO d_aiml;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'CSE (Data Science)', 'DS') RETURNING id INTO d_ds;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Master of Business Admin', 'MBA') RETURNING id INTO d_mba;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Master of Computer Applications', 'MCA') RETURNING id INTO d_mca;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Bachelor of Business Admin', 'BBA') RETURNING id INTO d_bba;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Bachelor of Computer Applications', 'BCA') RETURNING id INTO d_bca;
        INSERT INTO departments (institution_id, name, code) VALUES (i_mgimt, 'Polytechnic Diploma (BTE)', 'POLY') RETURNING id INTO d_poly;

        INSERT INTO academic_sessions (institution_id, name, start_date, end_date, is_current)
        VALUES (i_mgimt, '2026-27 (AKTU Odd Sem)', '2026-08-01', '2027-01-31', TRUE)
        RETURNING id INTO sess_id;

        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_cse, 'B.Tech CSE', 'BTECH-CSE', 4) RETURNING id INTO c_cse;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_it, 'B.Tech IT', 'BTECH-IT', 4) RETURNING id INTO c_it;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ce, 'B.Tech Civil Engineering', 'BTECH-CE', 4) RETURNING id INTO c_ce;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_me, 'B.Tech Mechanical Engineering', 'BTECH-ME', 4) RETURNING id INTO c_me;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ee, 'B.Tech Electrical Engineering', 'BTECH-EE', 4) RETURNING id INTO c_ee;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ece, 'B.Tech Electronics & Comm.', 'BTECH-ECE', 4) RETURNING id INTO c_ece;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_aiml, 'B.Tech AI & ML', 'BTECH-AIML', 4) RETURNING id INTO c_aiml;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_ds, 'B.Tech Data Science', 'BTECH-DS', 4) RETURNING id INTO c_ds;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_mba, 'MBA Management', 'MBA-GEN', 2) RETURNING id INTO c_mba;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_mca, 'MCA Computing', 'MCA-GEN', 2) RETURNING id INTO c_mca;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bba, 'BBA Management', 'BBA-GEN', 3) RETURNING id INTO c_bba;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_bca, 'BCA Computer Applications', 'BCA-GEN', 3) RETURNING id INTO c_bca;
        INSERT INTO courses (institution_id, department_id, name, code, duration_years) VALUES (i_mgimt, d_poly, 'Diploma in Engineering (BTE 2288)', 'DIP-ENG', 3) RETURNING id INTO c_poly;

        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_cse, 'B.Tech CSE - Sem 5', 5) RETURNING id INTO cls_cse5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_it, 'B.Tech IT - Sem 5', 5) RETURNING id INTO cls_it5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_ce, 'B.Tech CE - Sem 5', 5) RETURNING id INTO cls_ce5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_me, 'B.Tech ME - Sem 5', 5) RETURNING id INTO cls_me5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_ee, 'B.Tech EE - Sem 5', 5) RETURNING id INTO cls_ee5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_ece, 'B.Tech ECE - Sem 5', 5) RETURNING id INTO cls_ece5;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_aiml, 'B.Tech AIML - Sem 3', 3) RETURNING id INTO cls_aiml3;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_ds, 'B.Tech DS - Sem 3', 3) RETURNING id INTO cls_ds3;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_mba, 'MBA - Sem 1', 1) RETURNING id INTO cls_mba1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_mca, 'MCA - Sem 1', 1) RETURNING id INTO cls_mca1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_bca, 'BCA - Sem 1', 1) RETURNING id INTO cls_bca1;
        INSERT INTO classes (institution_id, course_id, name, semester_or_year) VALUES (i_mgimt, c_poly, 'Diploma - Sem 3', 3) RETURNING id INTO cls_poly3;

        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_cse5, 'CSE-5A') RETURNING id INTO sec_cse_a;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_cse5, 'CSE-5B') RETURNING id INTO sec_cse_b;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_it5, 'IT-5A') RETURNING id INTO sec_it_a;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_ce5, 'CE-5A') RETURNING id INTO sec_ce_a;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_me5, 'ME-5A') RETURNING id INTO sec_me_a;
        INSERT INTO sections (institution_id, class_id, name) VALUES (i_mgimt, cls_ee5, 'EE-5A') RETURNING id INTO sec_ee_a;
        INSERT INTO sections (institution_id, class_id, name) VALUES
            (i_mgimt, cls_ece5, 'ECE-5A'),
            (i_mgimt, cls_aiml3, 'AIML-3A'),
            (i_mgimt, cls_ds3, 'DS-3A'),
            (i_mgimt, cls_mba1, 'MBA-1A'),
            (i_mgimt, cls_mca1, 'MCA-1A'),
            (i_mgimt, cls_bca1, 'BCA-1A'),
            (i_mgimt, cls_poly3, 'POLY-3A');

        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_cse, 'Cloud Computing & AWS', 'KCS-501', 4.0) RETURNING id INTO sub_cloud;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_cse, 'Database Management Systems', 'KCS-502', 4.0) RETURNING id INTO sub_dbms;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_cse, 'Operating Systems', 'KCS-503', 3.5) RETURNING id INTO sub_os;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_it, 'Web Technology & React', 'KIT-501', 4.0) RETURNING id INTO sub_web;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_ce, 'Structural Analysis', 'KCE-501', 4.0) RETURNING id INTO sub_struct;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_me, 'Applied Thermodynamics', 'KME-501', 4.0) RETURNING id INTO sub_thermo;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES (i_mgimt, c_ee, 'Power Systems Engineering', 'KEE-501', 4.0) RETURNING id INTO sub_power;
        INSERT INTO subjects (institution_id, course_id, name, code, credits) VALUES
            (i_mgimt, c_ece, 'Digital Signal Processing', 'KEC-501', 4.0),
            (i_mgimt, c_aiml, 'Machine Learning & Neural Nets', 'KAI-301', 4.0),
            (i_mgimt, c_ds, 'Big Data & Analytics', 'KDS-301', 4.0),
            (i_mgimt, c_mba, 'Financial & Strategic Management', 'KMB-101', 4.0),
            (i_mgimt, c_mca, 'Enterprise Java & Microservices', 'KCA-101', 4.0),
            (i_mgimt, c_bba, 'Business Economics', 'BBA-101', 3.0),
            (i_mgimt, c_bca, 'Data Structures in C++', 'BCA-101', 4.0),
            (i_mgimt, c_poly, 'Applied Mechanics & Workshop', 'BTE-301', 4.0);

        -- MGIMT Admin
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Dr. Rajesh Verma', 'admin@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_admin, i_mgimt);

        -- MGIMT Faculty (CSE, IT, CE, ME, EE)
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Ananya Tiwari', 'faculty@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_cse, 'MGIMT-CSE-101', 'HOD & Associate Professor (CSE)') RETURNING id INTO fac_1;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Vivek Srivastava', 'vivek.it@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_it, 'MGIMT-IT-102', 'Assistant Professor (IT)') RETURNING id INTO fac_2;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Er. Alok Dwivedi', 'alok.ce@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_ce, 'MGIMT-CE-103', 'Associate Professor (Civil)') RETURNING id INTO fac_3;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Manoj Bajpai', 'manoj.me@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_me, 'MGIMT-ME-104', 'Professor (Mechanical)') RETURNING id INTO fac_4;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Prof. Neha Saxena', 'neha.ee@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_faculty, i_mgimt);
        INSERT INTO faculty (institution_id, user_id, department_id, employee_code, designation)
        VALUES (i_mgimt, u_tmp, d_ee, 'MGIMT-EE-105', 'Assistant Professor (Electrical)') RETURNING id INTO fac_5;

        -- MGIMT Students across CSE, IT, CE, ME, EE, ECE, AIML, MBA
        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Aarav Mishra', 'student@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_cse, 'AKTU24649001') RETURNING id INTO stu_1;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Priya Tripathi', 'priya.cse@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_cse, 'AKTU24649002') RETURNING id INTO stu_2;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Shivangi Maurya', 'shivangi.cse@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_cse, 'AKTU24649003') RETURNING id INTO stu_3;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Rohan Awasthi', 'rohan.it@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_it, 'AKTU24649004') RETURNING id INTO stu_4;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Ankit Yadav', 'ankit.it@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_it, 'AKTU24649005') RETURNING id INTO stu_5;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Harshita Verma', 'harshita.ce@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_ce, 'AKTU24649006') RETURNING id INTO stu_6;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Utkarsh Singh', 'utkarsh.me@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_me, 'AKTU24649007') RETURNING id INTO stu_7;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Nikhil Dubey', 'nikhil.ee@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_ee, 'AKTU24649008') RETURNING id INTO stu_8;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Sneha Shukla', 'sneha.ece@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_ece, 'AKTU24649009') RETURNING id INTO stu_9;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Karan Bajpai', 'karan.mba@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_mba, 'AKTU24649010') RETURNING id INTO stu_10;

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Aditi Gupta', 'aditi.aiml@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_aiml, 'AKTU24649011');

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Devansh Chauhan', 'devansh.ds@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_ds, 'AKTU24649012');

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Muskan Tiwari', 'muskan.mca@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_mca, 'AKTU24649013');

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Yash Rastogi', 'yash.bca@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_bca, 'MGIMT24BCA014');

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Shruti Pandey', 'shruti.bba@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_bba, 'MGIMT24BBA015');

        INSERT INTO users (institution_id, name, email, password_hash, status)
        VALUES (i_mgimt, 'Saurabh Maurya', 'saurabh.poly@mgimt.edu.in', pwd_hash, 'active') RETURNING id INTO u_tmp;
        INSERT INTO user_roles (user_id, role_id, institution_id) VALUES (u_tmp, r_student, i_mgimt);
        INSERT INTO students (institution_id, user_id, department_id, enrollment_number)
        VALUES (i_mgimt, u_tmp, d_poly, 'BTE2288016');

        -- Attendance Sessions & Records (MGIMT only)
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_1, sub_cloud, sec_cse_a, CURRENT_DATE - 3, 'AWS VPC & Multi-Tenant Architecture') RETURNING id INTO att_s1;
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_1, sub_dbms, sec_cse_a, CURRENT_DATE - 2, 'PostgreSQL Row-Level Security (RLS)') RETURNING id INTO att_s2;
        INSERT INTO attendance_sessions (institution_id, faculty_id, subject_id, section_id, session_date, topic)
        VALUES (i_mgimt, fac_1, sub_os, sec_cse_b, CURRENT_DATE - 1, 'Docker Containers & Linux Namespaces') RETURNING id INTO att_s3;

        INSERT INTO attendance_records (institution_id, attendance_session_id, student_id, status) VALUES
            (i_mgimt, att_s1, stu_1, 'present'), (i_mgimt, att_s1, stu_2, 'present'), (i_mgimt, att_s1, stu_3, 'present'),
            (i_mgimt, att_s1, stu_4, 'present'), (i_mgimt, att_s1, stu_5, 'absent'),  (i_mgimt, att_s1, stu_6, 'present'),
            (i_mgimt, att_s1, stu_7, 'present'), (i_mgimt, att_s1, stu_8, 'present'), (i_mgimt, att_s1, stu_9, 'absent'),
            (i_mgimt, att_s1, stu_10, 'present'),
            (i_mgimt, att_s2, stu_1, 'present'), (i_mgimt, att_s2, stu_2, 'present'), (i_mgimt, att_s2, stu_3, 'present'),
            (i_mgimt, att_s2, stu_4, 'absent'),  (i_mgimt, att_s2, stu_5, 'present'), (i_mgimt, att_s2, stu_6, 'present'),
            (i_mgimt, att_s2, stu_7, 'absent'),  (i_mgimt, att_s2, stu_8, 'present'), (i_mgimt, att_s2, stu_9, 'present'),
            (i_mgimt, att_s2, stu_10, 'present'),
            (i_mgimt, att_s3, stu_1, 'present'), (i_mgimt, att_s3, stu_2, 'present'), (i_mgimt, att_s3, stu_3, 'present'),
            (i_mgimt, att_s3, stu_4, 'present'), (i_mgimt, att_s3, stu_5, 'absent'),  (i_mgimt, att_s3, stu_6, 'present'),
            (i_mgimt, att_s3, stu_7, 'present'), (i_mgimt, att_s3, stu_8, 'absent'),  (i_mgimt, att_s3, stu_9, 'present'),
            (i_mgimt, att_s3, stu_10, 'present');

        -- Exams & Results
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'AKTU PUT Mid-Semester Exam 2026', 'internal', CURRENT_DATE - 12, CURRENT_DATE - 6, TRUE)
        RETURNING id INTO exam_mid;
        INSERT INTO exams (institution_id, academic_session_id, name, exam_type, start_date, end_date, is_published)
        VALUES (i_mgimt, sess_id, 'BTE Diploma Sessional Exam (Code 2288)', 'sessional', CURRENT_DATE + 5, CURRENT_DATE + 10, FALSE)
        RETURNING id INTO exam_bte;

        INSERT INTO exam_results (institution_id, exam_id, student_id, subject_id, marks_obtained, max_marks, grade) VALUES
            (i_mgimt, exam_mid, stu_1, sub_cloud, 46, 50, 'A+'),
            (i_mgimt, exam_mid, stu_1, sub_dbms, 44, 50, 'A+'),
            (i_mgimt, exam_mid, stu_1, sub_os, 42, 50, 'A'),
            (i_mgimt, exam_mid, stu_2, sub_cloud, 45, 50, 'A+'),
            (i_mgimt, exam_mid, stu_3, sub_cloud, 48, 50, 'O');

        -- Assignments
        INSERT INTO assignments (institution_id, faculty_id, subject_id, section_id, title, description, due_at) VALUES
            (i_mgimt, fac_1, sub_cloud, sec_cse_a, 'Terraform AWS VPC Lab', 'Provision 2-tier VPC in ap-south-1 with ALB and RDS security groups.', NOW() + INTERVAL '5 days'),
            (i_mgimt, fac_1, sub_dbms, sec_cse_a, 'PostgreSQL RLS Isolation Lab', 'Demonstrate tenant_isolation_policy blocking cross-college queries.', NOW() + INTERVAL '8 days'),
            (i_mgimt, fac_2, sub_web, sec_it_a, 'React Multi-Tenant Portal', 'Build responsive role-based dashboard for AKTU colleges.', NOW() + INTERVAL '10 days');

        -- Full Weekly Timetable
        INSERT INTO timetables (institution_id, academic_session_id, section_id, effective_from)
        VALUES (i_mgimt, sess_id, sec_cse_a, CURRENT_DATE - 30)
        RETURNING id INTO tt_id;

        INSERT INTO timetable_entries (institution_id, timetable_id, day_of_week, start_time, end_time, subject_id, faculty_id, room_number) VALUES
            (i_mgimt, tt_id, 1, '09:30', '10:30', sub_cloud, fac_1, 'MGIMT-CS-301'),
            (i_mgimt, tt_id, 1, '10:30', '11:30', sub_dbms, fac_1, 'MGIMT-CS-301'),
            (i_mgimt, tt_id, 2, '09:30', '10:30', sub_os, fac_2, 'MGIMT-LAB-2'),
            (i_mgimt, tt_id, 3, '11:45', '12:45', sub_web, fac_2, 'MGIMT-IT-201'),
            (i_mgimt, tt_id, 4, '09:30', '10:30', sub_struct, fac_3, 'MGIMT-CE-102'),
            (i_mgimt, tt_id, 5, '10:30', '11:30', sub_thermo, fac_4, 'MGIMT-ME-105'),
            (i_mgimt, tt_id, 6, '11:45', '12:45', sub_power, fac_5, 'MGIMT-EE-108');

        -- Fees
        INSERT INTO fee_structures (institution_id, course_id, academic_session_id, title, amount, due_date)
        VALUES (i_mgimt, c_cse, sess_id, 'AKTU Sem 5 Tuition & Lab Fee', 48500.00, CURRENT_DATE + 15)
        RETURNING id INTO fs_btech;

        INSERT INTO student_fees (institution_id, student_id, fee_structure_id, amount_due, amount_paid, status) VALUES
            (i_mgimt, stu_1, fs_btech, 48500.00, 48500.00, 'paid'),
            (i_mgimt, stu_2, fs_btech, 48500.00, 48500.00, 'paid'),
            (i_mgimt, stu_3, fs_btech, 48500.00, 35000.00, 'partial'),
            (i_mgimt, stu_4, fs_btech, 48500.00, 25000.00, 'partial'),
            (i_mgimt, stu_5, fs_btech, 48500.00, 0.00, 'pending');

        -- Notifications
        INSERT INTO notifications (institution_id, title, message) VALUES
            (i_mgimt, 'AKTU Odd Sem Exam Form (Code 649)', 'All B.Tech (CSE, IT, CE, ME, EE) and MBA students at MGIMT Lucknow must verify AKTU exam forms before Friday.'),
            (i_mgimt, 'BTE Diploma Practical Schedule (Code 2288)', 'Polytechnic practical viva schedule has been released by BTE Department.'),
            (i_mgimt, 'AWS & DevOps Campus Workshop', 'Hands-on Docker, Terraform & CI/CD workshop in Seminar Hall B this Saturday at 10:00 AM.');

        -- Faculty Subject Allocations & Student Enrollments
        INSERT INTO faculty_subjects (institution_id, faculty_id, subject_id, section_id, academic_session_id) VALUES
            (i_mgimt, fac_1, sub_cloud, sec_cse_a, sess_id),
            (i_mgimt, fac_1, sub_dbms, sec_cse_a, sess_id),
            (i_mgimt, fac_2, sub_web, sec_it_a, sess_id),
            (i_mgimt, fac_3, sub_struct, sec_ce_a, sess_id),
            (i_mgimt, fac_4, sub_thermo, sec_me_a, sess_id),
            (i_mgimt, fac_5, sub_power, sec_ee_a, sess_id);

        INSERT INTO student_enrollments (institution_id, student_id, academic_session_id, class_id, section_id) VALUES
            (i_mgimt, stu_1, sess_id, cls_cse5, sec_cse_a),
            (i_mgimt, stu_2, sess_id, cls_cse5, sec_cse_a),
            (i_mgimt, stu_3, sess_id, cls_cse5, sec_cse_b),
            (i_mgimt, stu_4, sess_id, cls_it5, sec_it_a),
            (i_mgimt, stu_6, sess_id, cls_ce5, sec_ce_a),
            (i_mgimt, stu_7, sess_id, cls_me5, sec_me_a),
            (i_mgimt, stu_8, sess_id, cls_ee5, sec_ee_a);

        -- Sample Submission & Audit Logs
        INSERT INTO submissions (institution_id, assignment_id, student_id, remarks, score)
        SELECT i_mgimt, a.id, stu_2, 'Completed Terraform VPC & ALB setup in ap-south-1', 19
        FROM assignments a WHERE a.institution_id = i_mgimt AND a.title = 'Terraform AWS VPC Lab' LIMIT 1;

        INSERT INTO audit_logs (institution_id, actor_user_id, action, resource_type, metadata) VALUES
            (i_mgimt, u_sa, 'institution.approved', 'institution', '{"slug":"mgimt","aktuCode":"649"}'::jsonb),
            (i_mgimt, u_sa, 'subscription.activated', 'subscription', '{"plan":"growth"}'::jsonb);
    END IF;

    -- Sibling AKTU Lucknow Colleges (strictly isolated via PostgreSQL RLS)
    extra_insts := ARRAY[i_iet, i_bbditm, i_srmcem, i_biet];
    FOREACH tmp_inst IN ARRAY extra_insts LOOP
        IF NOT EXISTS (SELECT 1 FROM students WHERE institution_id = tmp_inst) THEN
            INSERT INTO departments (institution_id, name, code) VALUES
                (tmp_inst, 'Computer Science & Engineering', 'CSE'),
                (tmp_inst, 'Information Technology', 'IT'),
                (tmp_inst, 'Civil Engineering', 'CE'),
                (tmp_inst, 'Mechanical Engineering', 'ME'),
                (tmp_inst, 'Electrical Engineering', 'EE');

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
