# TASK-013.1 Integration Map

## 1. Existing UI Workflows

### Dashboard (`js/pages/dashboard.js`)
- **Admin view**: Overview stats (users, classes, assignments, submissions), recent users, quick actions
- **Teacher view**: My classes (with student counts, assignment counts, submission counts), my assignments, submissions
- **Student view**: My classes, pending/done assignments, join class
- **User view**: Progress, quick links
- **Modals**: Create class, join class, create assignment, add student

### Admin (`js/pages/admin.js`)
- **Users tab**: List users, change roles, archive/unarchive
- **Classes tab**: List classes with teacher, student count, assignment count
- **Assignments tab**: List assignments with submissions

### 2. Education Domain Public APIs (`js/domain/education.js`)

| Category | Operations |
|---|---|
| **Teacher profiles** | `createTeacher`, `getTeacher`, `listTeachers`, `archiveTeacher` |
| **Student profiles** | `createStudent`, `getStudent`, `listStudents`, `archiveStudent` |
| **Courses** | `createCourse`, `getCourse`, `listCourses`, `archiveCourse` |
| **Classes** | `createClass`, `getClass`, `listClasses`, `updateClass`, `addStudentToClass`, `removeStudentFromClass`, `archiveClass` |
| **Assignments** | `createAssignment`, `getAssignment`, `listAssignments`, `publishAssignment`, `archiveAssignment` |
| **Submissions** | `submitAssignment`, `returnSubmission`, `getSubmission`, `listSubmissions`, `submissionsForClass`, `submissionsForAssignment`, `submissionsForStudent` |
| **Actor context** | `setActor`, `actor`, `actorId` |

### 4. Script Loading Order (Current - Missing education.js!)

**dashboard.html / admin.html** (missing education.js!):
```html
<script src="js/core/i18n.js"></script>
<script src="js/core/versions.js"></script>
<script src="js/core/dataport.js"></script>
<script src="js/core/db.js"></script>
<script src="js/core/auth.js"></script>
<script src="js/core/ui.js"></script>
<!-- MISSING: education.js -->
<script src="js/pages/dashboard.js"></script>
```

**test/harness.html** (has education.js):
```html
<script src="../js/core/i18n.js"></script>
<script src="../js/core/versions.js"></script>
<script src="../js/core/dataport.js"></script>
<script src="../js/core/db.js"></script>
<script src="../js/core/auth.js"></script>
<script src="../js/domain/authorization.js"></script>
<script src="../js/domain/content.js"></script>
<script src="../js/data/content/manifest.js"></script>
<script src="../js/data/content/lessons.js"></script>
<script src="../js/data/content/quiz.js"></script>
<script src="../js/data/content/experiments.js"></script>
<script src="../js/domain/education.js"></script>
```

### 5. Actor Initialization
- `Auth.require()` in dashboard.js gets current user
- `Auth.currentUser()` returns validated session user
- Education domain requires `ED.setActor(user)` before operations

### 6. Change Journal Integration
- Education domain calls `CHL.changeJournal.record()` for class/assignment/submission writes
- UI layer doesn't directly interact with change journal

### 7. Existing Tests
- K-suite (K1-K32): Education domain functionality
- L-suite (L1-L46): Security hardening tests
- All validators pass: content, chemistry, changejournal, authorization
- Regression: 189 PASS / 0 FAIL online

---

## Integration Plan

### Phase 1: Script Loading Fix
Add `education.js` to dashboard.html and admin.html script loading order.

### Phase 2: Dashboard.js Integration
Replace direct DB mutations with Education Domain operations:
- Class creation → `ED.createClass()`
- Add/remove student → `ED.addStudentToClass()`, `ED.removeStudentFromClass()`
- Assignment creation → `ED.createAssignment()` + `ED.publishAssignment()`
- Student enrollment → `ED.addStudentToClass()`
- Submission → `ED.submitAssignment()`

### Phase 3: Admin.js Integration
Replace direct DB reads with Education Domain reads:
- Classes list → `ED.listClasses()`
- Assignments list → `ED.listAssignments()`
- Submissions → `ED.listSubmissions()` or `ED.submissionsForClass()`

### Phase 4: Actor Context Setup
Ensure `ED.setActor(user)` is called before Education operations.

### Phase 5: Actor Context in Admin
Admin already has authorization gate, need to set actor for Education domain.

### Phase 6: Verify & Test
Run all validators and regression tests.