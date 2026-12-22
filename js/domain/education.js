/* ==========================================================================
   ChemLabX 4.0.0-foundation — Education Domain Foundation (TASK-011)
   Pure, UI-free, offline-first domain over the existing CHLDB persistence
   boundary: Teacher/Student profiles, Course, Class, Assignment (with
   lesson/experiment/quiz content references) and Submission.

   Scope fixed to the TASK-011 contract:
   - Identity stays as-is: a Teacher/Student PROFILE (keys 'teachers' /
     'students') is linked 1:1 to an existing CHLDB.users record by user.id.
     No new account system, no new login.
   - Courses are lightweight profile-style records (key 'courses'); a class
     may reference several courseIds (prototype only).
   - Class, Assignment and Submission REUSE the existing CHLDB collections
     (`classes`, `assignments`, `submissions`) so the delivered records stay
     page-compatible (teacherId code studentIds / teacherId title type target
     dueDate / studentId status submittedAt). Domain-only fields are ADDED
     (teacherIds[], courseIds[], lessonRefs[]…, status, orgId:null,
     entityVersion); never removed.
   - orgId is always null and inert. Non-null orgId input is REJECTED
     (this phase has no org identity; no org semantics are fabricated).
   - Lifecycle is archive-only: no destructive deletes of domain records.

   Authorization: NO new permission atoms are added to js/domain/
   authorization.js. Every mutation/read re-checks the existing canonical
   roles (admin/teacher/student/user) with CHL.authorization.normalizeRole
   and fails closed. The actor's real CHLDB.users role is preferred whenever
   the actor id resolves to a stored user (anti-spoof); otherwise the
   provided role string is normalized exactly like CHLAuth.guest() does.
   Like the rest of the client-side app, this is correctness hardening, not
   a server-grade control (see authorization.js security boundary).

   Change Journal: Class / Assignment / Submission writes are recorded as
   'upsert' changes (CHL.changeJournal.record) at the domain write boundary.
   Teacher / Student / Course profiles are NOT journalable in TASK-011: the
   journal ENTITY_TYPES contract is ['result','submission','assignment',
   'class'] and changing it is out of scope — the gap is deliberate and
   documented (spec section 19). A journal failure NEVER breaks a domain
   write; it stays observable via changeJournal.status().failures.

   Fail-closed (all invalid input THROWS EducationError):
   - unknown/missing entity, malformed input, empty required bilingual text
   - duplicate id, duplicate class/course code, duplicate profile
   - non-canonical status, non-null orgId
   - unknown content reference (when the content pack is loaded locally)
   - unauthorized actor, unlinked/unprofiled identity, invalid resultRef

   TASK-012 Security Hardening:
   - F1: All read APIs enforce authorization and data scope (fail-closed)
   - F2: submitAssignment validates enrollment (student in class.studentIds)
   - F3: submissionsForStudent scopes teacher access to owned classes only
   - F4: validateRefs fails closed when content packs unavailable
   - F5: Consistent authorization at domain boundary
   ========================================================================== */
(function () {
    'use strict';

    var CHL = window.CHL = window.CHL || {};
    var RULES_VERSION = 'prototype-education-v1';
    var ENTITY_TYPES = ['teacher', 'student', 'course', 'class', 'assignment', 'submission'];

    var DB = window.CHLDB;

    function fail(msg) { throw new Error('EducationError: ' + msg); }
    function requireDB() { if (!DB) fail('storage unavailable'); }
    function now() { return Date.now(); }
    function deepCopy(v) {
        if (v === null || v === undefined) return v;
        try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; }
    }
    function text(v) { return (v === undefined || v === null) ? '' : String(v).trim(); }
    function arrayOf(v) { return Array.isArray(v) ? deepCopy(v) : []; }
    /* Multi-tenancy is out of scope: any non-null orgId input is rejected
       (fail closed) instead of being silently dropped. */
    function rejectOrgId(opts) {
        if (opts && opts.orgId !== undefined && opts.orgId !== null) {
            fail('orgId is not supported in this phase');
        }
    }

    function provenance() {
        try {
            if (CHL && typeof CHL.provenance === 'function') {
                return CHL.provenance({ eduRules: RULES_VERSION });
            }
        } catch (e) {}
        return null;
    }

    /* ---- status vocabulary (fail-closed on anything else) ---- */
    var STATUS = {
        teacher: ['active', 'archived'],
        student: ['active', 'archived'],
        course: ['active', 'archived'],
        class: ['active', 'archived'],
        assignment: ['draft', 'published', 'archived'],
        submission: ['submitted', 'returned']
    };
    function isValidStatus(entityType, status) {
        return !!STATUS[entityType] && STATUS[entityType].indexOf(status) !== -1;
    }

    /* ================= actor context ================= */
    var _actor = null;
    function setActor(actor) { var prev = _actor; _actor = actor || null; return prev; }
    function actor() { return _actor; }
    function actorId() { return (_actor && _actor.id) ? String(_actor.id) : null; }

    /* Resolve the acting role. The stored user's role is the ONLY authority.
       A caller-supplied role is NEVER trusted. If the actor ID does not resolve
       to a stored user, access is denied (fail closed). Unknown roles never
       normalize to admin or teacher. Guest is an explicit least-privilege state
       (role 'user') when actor.guest === true. */
    function roleOf(actorU) {
        var a = actorU || _actor;
        if (!a) return null;
        var role = null;
        if (a.id && DB && DB.users) {
            var u = DB.users.getById(a.id);
            if (u && typeof u.role === 'string') role = u.role;
        }
        /* NO fallback to a.role - stored user role is the ONLY authority */
        /* Exception: explicit guest actor gets least-privilege 'user' role */
        if (role === null) {
            if (a && a.guest === true) return 'user';
            return null; /* actor not found in DB and not a guest -> deny */
        }
        var A = CHL.authorization;
        if (A && typeof A.normalizeRole === 'function') return A.normalizeRole(role);
        return ['admin', 'teacher', 'student', 'user'].indexOf(role) !== -1 ? role : 'user';
    }
    function requireRole(allowed) {
        var role = roleOf();
        if (!role || allowed.indexOf(role) === -1) {
            fail('forbidden for role "' + (role || 'none') + '"');
        }
        return role;
    }

    /* ================= authorization helpers ================= */
    function resolveRole(actorU) {
        var a = actorU || _actor;
        if (!a) return null;
        var role = null;
        if (a.id && DB && DB.users) {
            var u = DB.users.getById(a.id);
            if (u && typeof u.role === 'string') role = u.role;
        }
        /* NO fallback to a.role - stored user role is the ONLY authority */
        /* Exception: explicit guest actor gets least-privilege 'user' role */
        if (role === null) {
            if (a && a.guest === true) return 'user';
            return null; /* actor not found in DB and not a guest -> deny */
        }
        var A = CHL.authorization;
        if (A && typeof A.normalizeRole === 'function') return A.normalizeRole(role);
        return ['admin', 'teacher', 'student', 'user'].indexOf(role) !== -1 ? role : 'user';
    }

    function isAdminRole(role) { return role === 'admin'; }
    function isTeacherRole(role) { return role === 'teacher'; }
    function isStudentRole(role) { return role === 'student'; }

    /* Scope check: is the actor allowed to read this teacher profile? */
    function canReadTeacher(targetUserId, role, aId) {
        if (isAdminRole(role)) return true;
        if (isTeacherRole(role) && aId === targetUserId) return true;
        return false;
    }

    /* Scope check: is the actor allowed to read this student profile? */
    function canReadStudent(targetUserId, role, aId) {
        if (isAdminRole(role)) return true;
        if (isStudentRole(role) && aId === targetUserId) return true;
        if (isTeacherRole(role)) {
            /* Teachers can read student profiles only if the student is enrolled
               in at least one class they own. */
            var classes = DB.classes.list();
            for (var i = 0; i < classes.length; i++) {
                var cls = classes[i];
                var tids = cls.teacherIds || [];
                if (tids.indexOf(aId) !== -1) {
                    var sids = cls.studentIds || [];
                    if (sids.indexOf(targetUserId) !== -1) return true;
                }
            }
        }
        return false;
    }

    /* Scope check: is the actor allowed to read this course? */
    function canReadCourse(role, aId) {
        if (isAdminRole(role)) return true;
        if (isTeacherRole(role) || isStudentRole(role)) return true; /* courses are reference data */
        return false;
    }

    /* Scope check: is the actor allowed to read this class? */
    function canReadClass(cls, role, aId) {
        if (!cls) return false;
        if (isAdminRole(role)) return true;
        if (isTeacherRole(role)) {
            var tids = cls.teacherIds || [];
            return tids.indexOf(aId) !== -1;
        }
        if (isStudentRole(role)) {
            var sids = cls.studentIds || [];
            return sids.indexOf(aId) !== -1;
        }
        return false;
    }

    /* Scope check: is the actor allowed to read this assignment? */
    function canReadAssignment(asg, role, aId) {
        if (!asg) return false;
        if (isAdminRole(role)) return true;
        var cls = classById(asg.classId);
        if (!cls) return false;
        if (isTeacherRole(role)) {
            var tids = cls.teacherIds || [];
            return tids.indexOf(aId) !== -1;
        }
        if (isStudentRole(role)) {
            /* Students can only read published assignments for classes they are enrolled in. */
            if (asg.status !== 'published') return false;
            var sids = cls.studentIds || [];
            return sids.indexOf(aId) !== -1;
        }
        return false;
    }

    /* Scope check: is the actor allowed to read this submission? */
    function canReadSubmission(sub, role, aId) {
        if (!sub) return false;
        if (isAdminRole(role)) return true;
        if (isStudentRole(role) && sub.studentId === aId) return true;
        if (isTeacherRole(role)) {
            var cls = classById(sub.classId);
            if (!cls) return false;
            var tids = cls.teacherIds || [];
            return tids.indexOf(aId) !== -1;
        }
        return false;
    }

    /* Scope check: is the actor allowed to list submissions for this class? */
    function canListSubmissionsForClass(cls, role, aId) {
        if (!cls) return false;
        if (isAdminRole(role)) return true;
        if (isTeacherRole(role)) {
            var tids = cls.teacherIds || [];
            return tids.indexOf(aId) !== -1;
        }
        return false;
    }

    /* Scope check: is the actor allowed to list submissions for this assignment? */
    function canListSubmissionsForAssignment(asg, role, aId) {
        if (!asg) return false;
        var cls = classById(asg.classId);
        return canListSubmissionsForClass(cls, role, aId);
    }

    /* Scope check: is the actor allowed to list submissions for this student? */
    function canListSubmissionsForStudent(targetStudentId, role, aId) {
        if (isAdminRole(role)) return true;
        if (isStudentRole(role) && aId === targetStudentId) return true;
        if (isTeacherRole(role)) {
            /* Teacher can only read submissions from students enrolled in classes they own. */
            var classes = DB.classes.list();
            for (var i = 0; i < classes.length; i++) {
                var cls = classes[i];
                var tids = cls.teacherIds || [];
                if (tids.indexOf(aId) !== -1) {
                    var sids = cls.studentIds || [];
                    if (sids.indexOf(targetStudentId) !== -1) return true;
                }
            }
        }
        return false;
    }

    /* ================= storage helpers ================= */
    function profiles(name) {
        requireDB();
        var m = DB.get(name, {});
        return (m && typeof m === 'object') ? m : {};
    }
    function saveProfile(name, rec) {
        var m = deepCopy(profiles(name));
        m[rec.id] = rec;
        DB.set(name, m);
        return rec;
    }
    function profileById(name, id) {
        var rec = profiles(name)[String(id)];
        return rec ? deepCopy(rec) : null;
    }
    function profileList(name) {
        var m = profiles(name);
        return Object.keys(m).map(function (k) { return deepCopy(m[k]); });
    }

    /* Record lifecycle: entityVersion starts at 1, monotonic; orgId is
       always null; timestamps are stamped at each write. */
    function baseRecord(extra) {
        var rec = deepCopy(extra || {});
        if (rec.orgId !== undefined && rec.orgId !== null) fail('orgId is not supported in this phase');
        rec.orgId = null;
        rec.entityVersion = (typeof rec.entityVersion === 'number') ? rec.entityVersion : 1;
        if (!rec.createdAt) rec.createdAt = now();
        rec.updatedAt = now();
        if (!rec.provenance) rec.provenance = provenance();
        return rec;
    }
    function bump(rec) {
        var copy = deepCopy(rec);
        copy.entityVersion = ((typeof copy.entityVersion === 'number') ? copy.entityVersion : 0) + 1;
        copy.updatedAt = now();
        return copy;
    }
    function generateId() {
        requireDB();
        return DB.uid();
    }
    function assertFreshId(coll, id) {
        if (typeof id !== 'string' || !id) fail('record id required');
        if (coll.getById(id)) fail('duplicate id "' + id + '"');
    }

    /* ================= change journal (class/assignment/submission ONLY) == */
    function journal(entityType, entityId, actor) {
        try {
            var CJ = CHL.changeJournal;
            if (CJ && typeof CJ.record === 'function' &&
                CJ.ENTITY_TYPES && CJ.ENTITY_TYPES.indexOf(entityType) !== -1) {
                CJ.record(entityType, entityId, 'upsert', { id: entityId }, actor || null);
            }
        } catch (e) { /* journal failure never breaks the domain write */ }
    }

    /* ================= content-reference validation (TASK-012 F4: fail-closed) ================= */
    function contentLoaded(name) {
        return !!(CHL.content && CHL.content.isLoaded && CHL.content.isLoaded(name));
    }
    function validateRefs(opts) {
        var lessonRefs = arrayOf(opts.lessonRefs);
        var experimentRefs = arrayOf(opts.experimentRefs);
        var quizRefs = arrayOf(opts.quizRefs);
        if (lessonRefs.length + experimentRefs.length + quizRefs.length === 0) {
            fail('assignment requires at least one content reference');
        }
        var checks = [
            ['lessons', lessonRefs],
            ['experiments', experimentRefs],
            ['quiz', quizRefs]
        ];
        for (var i = 0; i < checks.length; i++) {
            var pack = checks[i][0];
            var refs = checks[i][1];
            if (refs.length === 0) continue;
            if (!contentLoaded(pack)) {
                fail('content pack "' + pack + '" not loaded; cannot validate references');
            }
            var keys = CHL.content.keys(pack).map(String);
            for (var j = 0; j < refs.length; j++) {
                if (keys.indexOf(String(refs[j])) === -1) {
                    fail('unknown ' + pack + ' reference "' + refs[j] + '"');
                }
            }
        }
        return { lessonRefs: lessonRefs, experimentRefs: experimentRefs, quizRefs: quizRefs };
    }
    function deriveType(refs) {
        if (refs.experimentRefs.length) return { type: 'lab', target: String(refs.experimentRefs[0]) };
        if (refs.lessonRefs.length) return { type: 'lesson', target: String(refs.lessonRefs[0]) };
        return { type: 'quiz', target: String(refs.quizRefs[0] || '') };
    }

    /* ================= teacher / student / course profiles =============== */
    function linkedUser(userId, role) {
        requireDB();
        var u = DB.users.getById(userId);
        if (!u) fail('user record "' + userId + '" does not exist');
        if (u.role !== role) fail('user "' + userId + '" is not a ' + role);
        return u;
    }

    function createTeacher(opts) {
        requireRole(['admin']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var userId = text(opts.userId);
        if (!userId) fail('teacher userId required');
        if (profileById('teachers', userId)) fail('teacher profile already exists for "' + userId + '"');
        var u = linkedUser(userId, 'teacher');
        var rec = baseRecord({
            id: userId,
            userId: userId,
            name: u.name || '',
            nameEn: u.nameEn || '',
            email: u.email || '',
            role: 'teacher',
            status: 'active',
            school: opts.school != null ? String(opts.school) : '',
            schoolEn: opts.schoolEn != null ? String(opts.schoolEn) : ''
        });
        return saveProfile('teachers', rec);
    }
    function getTeacher(userId) {
        var role = resolveRole();
        if (!role || !canReadTeacher(userId, role, actorId())) fail('forbidden: cannot read teacher profile');
        return profileById('teachers', userId);
    }
    function listTeachers() {
        var role = resolveRole();
        var aId = actorId();
        var all = profileList('teachers');
        if (isAdminRole(role)) return all;
        if (isTeacherRole(role)) {
            /* Teachers can only see their own profile. */
            return all.filter(function (t) { return t.userId === aId; });
        }
        return []; /* students and users cannot list teachers */
    }
    function archiveTeacher(userId) { return archiveProfile('teachers', userId); }

    function createStudent(opts) {
        requireRole(['admin']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var userId = text(opts.userId);
        if (!userId) fail('student userId required');
        if (profileById('students', userId)) fail('student profile already exists for "' + userId + '"');
        var u = linkedUser(userId, 'student');
        var rec = baseRecord({
            id: userId,
            userId: userId,
            name: u.name || '',
            nameEn: u.nameEn || '',
            email: u.email || '',
            role: 'student',
            status: 'active',
            level: opts.level || 'beginner',
            classIds: []
        });
        return saveProfile('students', rec);
    }
    function getStudent(userId) {
        var role = resolveRole();
        if (!role || !canReadStudent(userId, role, actorId())) fail('forbidden: cannot read student profile');
        return profileById('students', userId);
    }
    function listStudents() {
        var role = resolveRole();
        var aId = actorId();
        var all = profileList('students');
        if (isAdminRole(role)) return all;
        if (isTeacherRole(role)) {
            /* Teachers can only see students enrolled in their classes. */
            var teacherClassStudentIds = new Set();
            var classes = DB.classes.list();
            for (var i = 0; i < classes.length; i++) {
                var cls = classes[i];
                var tids = cls.teacherIds || [];
                if (tids.indexOf(aId) !== -1) {
                    var sids = cls.studentIds || [];
                    for (var j = 0; j < sids.length; j++) teacherClassStudentIds.add(sids[j]);
                }
            }
            return all.filter(function (s) { return teacherClassStudentIds.has(s.userId); });
        }
        if (isStudentRole(role)) {
            /* Students can only see their own profile. */
            return all.filter(function (s) { return s.userId === aId; });
        }
        return []; /* users and guests cannot list students */
    }
    function archiveStudent(userId) { return archiveProfile('students', userId); }

    function createCourse(opts) {
        requireRole(['admin', 'teacher']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var name = text(opts.name);
        var nameEn = text(opts.nameEn);
        var code = text(opts.code);
        if (!name || !nameEn || !code) fail('course name/nameEn/code required');
        var dup = profileList('courses').filter(function (c) { return c.code === code; });
        if (dup.length) fail('duplicate course code "' + code + '"');
        var id = (opts.id !== undefined && opts.id !== null) ? String(opts.id) : generateId();
        assertFreshId({ getById: function (i) { return profileById('courses', i); } }, id);
        var rec = baseRecord({
            id: id,
            name: name,
            nameEn: nameEn,
            code: code,
            description: opts.description != null ? String(opts.description) : '',
            descriptionEn: opts.descriptionEn != null ? String(opts.descriptionEn) : '',
            gradeLevel: opts.gradeLevel != null ? String(opts.gradeLevel) : '',
            status: 'active'
        });
        return saveProfile('courses', rec);
    }
    function getCourse(id) {
        var role = resolveRole();
        if (!role || !canReadCourse(role, actorId())) fail('forbidden: cannot read course');
        return profileById('courses', id);
    }
    function listCourses() {
        var role = resolveRole();
        if (!role || !canReadCourse(role, actorId())) fail('forbidden: cannot list courses');
        return profileList('courses');
    }
    function archiveCourse(id) { return archiveProfile('courses', id); }

    function archiveProfile(name, id) {
        requireRole(['admin']);
        requireDB();
        var rec = profileById(name, id);
        if (!rec) fail('record "' + id + '" not found');
        if (rec.status === 'archived') fail('already archived');
        var updated = bump(rec);
        updated.status = 'archived';
        return saveProfile(name, updated);
    }

    /* ================= class ================= */
    function classById(id) {
        requireDB();
        var rec = DB.classes.getById(id);
        return rec ? deepCopy(rec) : null;
    }
    function listClasses() {
        requireDB();
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot list classes');
        var all = DB.classes.list().map(deepCopy);
        if (isAdminRole(role)) return all;
        if (isTeacherRole(role)) {
            return all.filter(function (cls) {
                var tids = cls.teacherIds || [];
                return tids.indexOf(aId) !== -1;
            });
        }
        if (isStudentRole(role)) {
            return all.filter(function (cls) {
                var sids = cls.studentIds || [];
                return sids.indexOf(aId) !== -1;
            });
        }
        return []; /* users and guests cannot list classes */
    }
    function requireClassOwner(rec, role) {
        if (isAdminRole(role)) return;
        if (!rec) fail('class not found');
        var tids = rec.teacherIds || [];
        if (tids.indexOf(actorId()) === -1) fail('not the teacher of this class');
    }
    function syncStudentClassIds(studentIds, classId, add) {
        requireDB();
        for (var i = 0; i < studentIds.length; i++) {
            var sid = studentIds[i];
            var st = profileById('students', sid);
            if (!st) continue;
            var list = st.classIds || [];
            var has = list.indexOf(classId) !== -1;
            if (add && !has) { st = bump(st); st.classIds = list.concat([classId]); saveProfile('students', st); }
            else if (!add && has) { st = bump(st); st.classIds = list.filter(function (x) { return x !== classId; }); saveProfile('students', st); }
        }
    }

    function createClass(opts) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var name = text(opts.name);
        var nameEn = text(opts.nameEn);
        var code = text(opts.code);
        if (!name || !nameEn || !code) fail('class name/nameEn/code required');
        var teacherId = text(opts.teacherId);
        if (!teacherId || !profileById('teachers', teacherId)) fail('teacher profile "' + teacherId + '" does not exist');
        if (isTeacherRole(role) && actorId() !== teacherId) fail('a teacher only opens classes for themselves');
        var studentIds = arrayOf(opts.studentIds);
        var courseIds = arrayOf(opts.courseIds);
        for (var i = 0; i < studentIds.length; i++) {
            if (!profileById('students', studentIds[i])) fail('student profile "' + studentIds[i] + '" does not exist');
        }
        for (var j = 0; j < courseIds.length; j++) {
            if (!profileById('courses', courseIds[j])) fail('course "' + courseIds[j] + '" does not exist');
        }
        var dup = DB.classes.list().filter(function (c) { return c.code === code; });
        if (dup.length) fail('duplicate class code "' + code + '"');
        var id = (opts.id !== undefined && opts.id !== null) ? String(opts.id) : generateId();
        assertFreshId(DB.classes, id);
        var rec = baseRecord({
            id: id,
            name: name,
            nameEn: nameEn,
            code: code,
            teacherId: teacherId,
            teacherIds: [teacherId],
            courseIds: courseIds,
            studentIds: studentIds,
            description: opts.description != null ? String(opts.description) : '',
            descriptionEn: opts.descriptionEn != null ? String(opts.descriptionEn) : '',
            status: 'active'
        });
        DB.classes.upsert(id, rec);
        journal('class', id, actorId());
        syncStudentClassIds(studentIds, id, true);
        return classById(id);
    }

    function updateClass(id, patch) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = classById(id);
        if (!rec) fail('class "' + id + '" not found');
        requireClassOwner(rec, role);
        patch = patch || {};
        rejectOrgId(patch);
        var updated = bump(rec);
        var req = ['name', 'nameEn', 'code'];
        for (var f = 0; f < req.length; f++) {
            if (patch[req[f]] !== undefined) {
                var v = text(patch[req[f]]);
                if (!v) fail('class field "' + req[f] + '" required');
                updated[req[f]] = v;
            }
        }
        if (patch.description !== undefined) updated.description = String(patch.description);
        if (patch.descriptionEn !== undefined) updated.descriptionEn = String(patch.descriptionEn);
        if (updated.code !== rec.code) {
            var hasDup = DB.classes.list().some(function (c) { return c.id !== id && c.code === updated.code; });
            if (hasDup) fail('duplicate class code "' + updated.code + '"');
        }
        if (patch.courseIds !== undefined) {
            updated.courseIds = arrayOf(patch.courseIds);
            for (var i = 0; i < updated.courseIds.length; i++) {
                if (!profileById('courses', updated.courseIds[i])) fail('course "' + updated.courseIds[i] + '" does not exist');
            }
        }
        DB.classes.upsert(id, updated);
        journal('class', id, actorId());
        return classById(id);
    }

    function addStudentToClass(id, studentId) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = classById(id);
        if (!rec) fail('class "' + id + '" not found');
        if (rec.status !== 'active') fail('class is not active');
        requireClassOwner(rec, role);
        if (!profileById('students', studentId)) fail('student profile "' + studentId + '" does not exist');
        var list = rec.studentIds || [];
        if (list.indexOf(studentId) !== -1) fail('student already enrolled');
        var updated = bump(rec);
        updated.studentIds = list.concat([studentId]);
        DB.classes.upsert(id, updated);
        journal('class', id, actorId());
        syncStudentClassIds([studentId], id, true);
        return classById(id);
    }

    function removeStudentFromClass(id, studentId) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = classById(id);
        if (!rec) fail('class "' + id + '" not found');
        requireClassOwner(rec, role);
        var list = rec.studentIds || [];
        if (list.indexOf(studentId) === -1) fail('student not enrolled');
        var updated = bump(rec);
        updated.studentIds = list.filter(function (x) { return x !== studentId; });
        DB.classes.upsert(id, updated);
        journal('class', id, actorId());
        syncStudentClassIds([studentId], id, false);
        return classById(id);
    }

    /* Student self-join by code: lookup + enroll without exposing class list */
    function joinClassByCode(code, studentId) {
        var role = requireRole(['admin', 'student']);
        requireDB();
        var normalizedCode = text(code).toUpperCase();
        if (!normalizedCode) fail('join code required');
        var cls = DB.classes.list().filter(function (c) { return (c.code || '').toUpperCase() === normalizedCode; })[0];
        if (!cls) fail('invalid class code');
        if (cls.status !== 'active') fail('class is not active');
        var studentRole = resolveRole();
        if (isStudentRole(studentRole) && actorId() !== studentId) fail('a student only joins for themselves');
        if (!profileById('students', studentId)) fail('student profile "' + studentId + '" does not exist');
        var list = cls.studentIds || [];
        if (list.indexOf(studentId) !== -1) fail('already enrolled');
        var updated = bump(cls);
        updated.studentIds = list.concat([studentId]);
        DB.classes.upsert(cls.id, updated);
        journal('class', cls.id, actorId());
        syncStudentClassIds([studentId], cls.id, true);
        return classById(cls.id);
    }

    function archiveClass(id) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = classById(id);
        if (!rec) fail('class "' + id + '" not found');
        if (rec.status === 'archived') fail('already archived');
        requireClassOwner(rec, role);
        var updated = bump(rec);
        updated.status = 'archived';
        DB.classes.upsert(id, updated);
        journal('class', id, actorId());
        return classById(id);
    }

    /* ================= assignment ================= */
    function assignmentById(id) {
        requireDB();
        var rec = DB.assignments.getById(id);
        return rec ? deepCopy(rec) : null;
    }
    function listAssignments() {
        requireDB();
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot list assignments');
        var all = DB.assignments.list().map(deepCopy);
        if (isAdminRole(role)) return all;
        if (isTeacherRole(role)) {
            return all.filter(function (asg) {
                var cls = classById(asg.classId);
                if (!cls) return false;
                var tids = cls.teacherIds || [];
                return tids.indexOf(aId) !== -1;
            });
        }
        if (isStudentRole(role)) {
            return all.filter(function (asg) {
                if (asg.status !== 'published') return false;
                var cls = classById(asg.classId);
                if (!cls) return false;
                var sids = cls.studentIds || [];
                return sids.indexOf(aId) !== -1;
            });
        }
        return []; /* users and guests cannot list assignments */
    }

    function createAssignment(opts) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var classId = text(opts.classId);
        if (!classId) fail('assignment classId required');
        var cls = classById(classId);
        if (!cls) fail('class "' + classId + '" not found');
        if (cls.status !== 'active') fail('class is not active');
        requireClassOwner(cls, role);
        var title = text(opts.title);
        var titleEn = text(opts.titleEn);
        if (!title || !titleEn) fail('assignment title/titleEn required');
        var refs = validateRefs(opts);
        var derived = deriveType(refs);
        var courseId = (opts.courseId !== undefined && opts.courseId !== null) ? String(opts.courseId) :
            ((cls.courseIds && cls.courseIds[0]) || null);
        if (courseId && !profileById('courses', courseId)) fail('course "' + courseId + '" does not exist');
        var dueAt = (typeof opts.dueAt === 'number') ? opts.dueAt : null;
        var availableFrom = (typeof opts.availableFrom === 'number') ? opts.availableFrom : null;
        if (dueAt !== null && availableFrom !== null && availableFrom > dueAt) fail('availableFrom must be before dueAt');
        var id = (opts.id !== undefined && opts.id !== null) ? String(opts.id) : generateId();
        assertFreshId(DB.assignments, id);
        var teacherId = cls.teacherId || (cls.teacherIds && cls.teacherIds[0]) || null;
        var rec = baseRecord({
            id: id,
            classId: classId,
            courseId: courseId,
            teacherId: teacherId,
            createdBy: actorId(),
            title: title,
            titleEn: titleEn,
            type: derived.type,
            target: derived.target,
            lessonRefs: refs.lessonRefs,
            experimentRefs: refs.experimentRefs,
            quizRefs: refs.quizRefs,
            description: opts.description != null ? String(opts.description) : '',
            descriptionEn: opts.descriptionEn != null ? String(opts.descriptionEn) : '',
            availableFrom: availableFrom,
            dueAt: dueAt,
            dueDate: dueAt, /* page-compat alias */
            status: 'draft'
        });
        DB.assignments.upsert(id, rec);
        journal('assignment', id, actorId());
        return assignmentById(id);
    }

    function publishAssignment(id) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = assignmentById(id);
        if (!rec) fail('assignment "' + id + '" not found');
        requireClassOwner(classById(rec.classId), role);
        if (rec.status !== 'draft') fail('only a draft assignment can be published');
        var updated = bump(rec);
        updated.status = 'published';
        DB.assignments.upsert(id, updated);
        journal('assignment', id, actorId());
        return assignmentById(id);
    }

    function archiveAssignment(id) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = assignmentById(id);
        if (!rec) fail('assignment "' + id + '" not found');
        requireClassOwner(classById(rec.classId), role);
        if (rec.status === 'archived') fail('already archived');
        var updated = bump(rec);
        updated.status = 'archived';
        DB.assignments.upsert(id, updated);
        journal('assignment', id, actorId());
        return assignmentById(id);
    }

    /* ================= submission ================= */
    function submissionById(id) {
        requireDB();
        var rec = DB.submissions.getById(id);
        return rec ? deepCopy(rec) : null;
    }
    function listSubmissions() {
        requireDB();
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot list submissions');
        var all = DB.submissions.list().map(deepCopy);
        if (isAdminRole(role)) return all;
        if (isTeacherRole(role)) {
            return all.filter(function (sub) {
                var cls = classById(sub.classId);
                if (!cls) return false;
                var tids = cls.teacherIds || [];
                return tids.indexOf(aId) !== -1;
            });
        }
        if (isStudentRole(role)) {
            return all.filter(function (sub) { return sub.studentId === aId; });
        }
        return []; /* users and guests cannot list submissions */
    }
    function nextAttempt(assignmentId, studentId) {
        var list = DB.submissions.list().filter(function (s) {
            return s.assignmentId === assignmentId && s.studentId === studentId;
        });
        var max = 0;
        for (var i = 0; i < list.length; i++) {
            var a = list[i].attempt;
            if (typeof a === 'number' && a > max) max = a;
        }
        return max + 1;
    }
    function normalizeResultRef(resultRef) {
        var v = String(resultRef);
        return v.indexOf('result:') === 0 ? v : 'result:' + v;
    }
    function resultResolves(resultRef) {
        var bare = String(resultRef).replace(/^result:/, '');
        return (DB.results.getById(bare) !== null) || (DB.results.getById(String(resultRef)) !== null);
    }

    function submitAssignment(opts) {
        var role = requireRole(['admin', 'student']);
        requireDB();
        opts = opts || {};
        rejectOrgId(opts);
        var assignmentId = text(opts.assignmentId);
        if (!assignmentId) fail('submission assignmentId required');
        var asg = assignmentById(assignmentId);
        if (!asg) fail('assignment "' + assignmentId + '" not found');
        if (asg.status !== 'published') fail('assignment is not published');
        if (asg.availableFrom && asg.availableFrom > now()) fail('assignment is not available yet');
        var cls = classById(asg.classId);
        if (!cls || cls.status !== 'active') fail('class is not active');
        var studentId = text(opts.studentId) || (isStudentRole(role) ? actorId() : '');
        if (!studentId) fail('submission studentId required');
        if (isStudentRole(role) && actorId() !== studentId) fail('a student only submits for themselves');
        if (!profileById('students', studentId)) fail('student profile "' + studentId + '" does not exist');

        /* TASK-012 F2: Enrollment validation — student must be enrolled in the class */
        var classStudentIds = cls.studentIds || [];
        if (classStudentIds.indexOf(studentId) === -1) {
            fail('student "' + studentId + '" is not enrolled in class "' + cls.id + '"');
        }

        var result = opts.result !== undefined ? deepCopy(opts.result) : {};
        var resultRef = null;
        if (opts.resultRef !== undefined && opts.resultRef !== null) {
            if (!resultResolves(opts.resultRef)) fail('resultRef does not resolve to a stored result');
            resultRef = normalizeResultRef(opts.resultRef);
        }
        var id = generateId();
        var rec = baseRecord({
            id: id,
            assignmentId: assignmentId,
            classId: asg.classId,
            studentId: studentId,
            userId: studentId, /* page-compat: pages dedupe by userId */
            status: 'submitted',
            result: result,
            resultRef: resultRef,
            attempt: nextAttempt(assignmentId, studentId),
            submittedAt: now(),
            returnedAt: null
        });
        DB.submissions.upsert(id, rec);
        journal('submission', id, actorId());
        return submissionById(id);
    }

    /* Validate that submission result matches assignment type and target */
    function validateSubmissionResult(asg, result) {
        if (!result || typeof result !== 'object') return false;
        var type = asg.type;
        var target = asg.target;
        if (type === 'lab') {
            if (!result.experiment || typeof result.experiment !== 'string') return false;
            var expTarget = target || (asg.experimentRefs && asg.experimentRefs[0]);
            if (expTarget && result.experiment !== expTarget) return false;
            return true;
        }
        if (type === 'lesson') {
            if (result.lesson === undefined || result.lesson === null) return false;
            var lessonTarget = target || (asg.lessonRefs && asg.lessonRefs[0]);
            if (lessonTarget != null && String(result.lesson) !== String(lessonTarget)) return false;
            return true;
        }
        if (type === 'quiz') {
            if (typeof result.score !== 'number' || typeof result.total !== 'number') return false;
            if (result.total <= 0) return false;
            if (result.score < 0 || result.score > result.total) return false;
            return true;
        }
        return false; /* unknown assignment type */
    }

    function returnSubmission(id, feedback) {
        var role = requireRole(['admin', 'teacher']);
        requireDB();
        var rec = submissionById(id);
        if (!rec) fail('submission "' + id + '" not found');
        var cls = classById(rec.classId);
        requireClassOwner(cls, role);
        if (rec.status !== 'submitted') fail('submission is not in submitted state');
        var updated = bump(rec);
        updated.status = 'returned';
        updated.returnedAt = now();
        if (feedback !== undefined) updated.feedback = String(feedback);
        DB.submissions.upsert(id, updated);
        journal('submission', id, actorId());
        return submissionById(id);
    }

    /* ================= reads (role-scoped, fail closed) ================= */
    function getClass(id) {
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot read class');
        var cls = classById(id);
        if (!cls) fail('class "' + id + '" not found');
        if (!canReadClass(cls, role, aId)) fail('forbidden: cannot read class');
        return cls;
    }
    function getAssignment(id) {
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot read assignment');
        var asg = assignmentById(id);
        if (!asg) fail('assignment "' + id + '" not found');
        if (!canReadAssignment(asg, role, aId)) fail('forbidden: cannot read assignment');
        return asg;
    }
    function getSubmission(id) {
        var role = resolveRole();
        var aId = actorId();
        if (!role || !aId) fail('forbidden: cannot read submission');
        var sub = submissionById(id);
        if (!sub) fail('submission "' + id + '" not found');
        if (!canReadSubmission(sub, role, aId)) fail('forbidden: cannot read submission');
        return sub;
    }
    function submissionsForClass(classId) {
        var role = resolveRole();
        var aId = actorId();
        var cls = classById(classId);
        if (!cls) fail('class "' + classId + '" not found');
        if (!canListSubmissionsForClass(cls, role, aId)) fail('forbidden: cannot list submissions for this class');
        return DB.submissions.list().filter(function (s) { return s.classId === classId; }).map(deepCopy);
    }
    function submissionsForAssignment(assignmentId) {
        var role = resolveRole();
        var aId = actorId();
        var asg = assignmentById(assignmentId);
        if (!asg) fail('assignment "' + assignmentId + '" not found');
        if (!canListSubmissionsForAssignment(asg, role, aId)) fail('forbidden: cannot list submissions for this assignment');
        return DB.submissions.list().filter(function (s) { return s.assignmentId === assignmentId; }).map(deepCopy);
    }
    function submissionsForStudent(studentId) {
        var role = resolveRole();
        var aId = actorId();
        if (!canListSubmissionsForStudent(studentId, role, aId)) fail('forbidden: cannot list submissions for this student');
        return DB.submissions.list().filter(function (s) { return s.studentId === studentId; }).map(deepCopy);
    }

    /* ================= public API ================= */
    function statusCopy() {
        var out = {};
        Object.keys(STATUS).forEach(function (k) { out[k] = STATUS[k].slice(); });
        return out;
    }

    CHL.education = window.Education = {
        RULES_VERSION: function () { return RULES_VERSION; },
        ENTITY_TYPES: ENTITY_TYPES.slice(),
        STATUS: statusCopy(),
        isValidStatus: isValidStatus,
        setActor: setActor,
        actor: actor,
        createTeacher: createTeacher,
        getTeacher: getTeacher,
        listTeachers: listTeachers,
        archiveTeacher: archiveTeacher,
        createStudent: createStudent,
        getStudent: getStudent,
        listStudents: listStudents,
        archiveStudent: archiveStudent,
        createCourse: createCourse,
        getCourse: getCourse,
        listCourses: listCourses,
        archiveCourse: archiveCourse,
        createClass: createClass,
        getClass: getClass,
        listClasses: listClasses,
        updateClass: updateClass,
        addStudentToClass: addStudentToClass,
        removeStudentFromClass: removeStudentFromClass,
        joinClassByCode: joinClassByCode,
        archiveClass: archiveClass,
        createAssignment: createAssignment,
        getAssignment: getAssignment,
        listAssignments: listAssignments,
        publishAssignment: publishAssignment,
        archiveAssignment: archiveAssignment,
        submitAssignment: submitAssignment,
        returnSubmission: returnSubmission,
        getSubmission: getSubmission,
        listSubmissions: listSubmissions,
        submissionsForClass: submissionsForClass,
        submissionsForAssignment: submissionsForAssignment,
        submissionsForStudent: submissionsForStudent
    };
})();