# TASK-013.3 Student Workflow Integration Map

## 1. Existing Student-Facing UI

### Dashboard (`js/pages/dashboard.js` - `renderStudent()`)
- **Overview stats**: Classes count, pending assignments, completed assignments, XP
- **My Classes**: Join class button, list enrolled classes with teacher name
- **Assignments**: List with pending/done separation
  - Assignment card: title, type, class, due date, status
  - "Start" button links to lab/lessons/quiz with `asg` parameter
  - "Done" button for unsubmitted assignments (calls `submitAssignment()`)

### Assignment Pages (with `asg` URL parameter)
- **lab.html** (`js/lab/lab.js`): Loads experiment from assignment target, auto-submits on reaction completion via `CHLDB.submissions.upsert()`
- **lessons.html** (`js/pages/lessons.js`): On lesson completion, creates submission via `CHLDB.submissions.upsert()`
- **quiz.html** (`js/pages/quiz.js`): On quiz completion (score >= 5), creates submission via `CHLDB.submissions.upsert()`

### Missing Student UI
- ❌ Submission history / tracking page
- ❌ Teacher feedback display
- ❌ Assignment filters (All/Pending/Submitted/Returned)
- ❌ Results/progress integration view

---

## 2. Existing Education Domain APIs (Verified)

| Category | Operations |
|---|---|
| **Classes** | `createClass`, `getClass`, `listClasses`, `updateClass`, `addStudentToClass`, `removeStudentFromClass`, `joinClassByCode`, `archiveClass` |
| **Assignments** | `createAssignment`, `getAssignment`, `listAssignments`, `publishAssignment`, `archiveAssignment` |
| **Submissions** | `submitAssignment`, `returnSubmission`, `getSubmission`, `listSubmissions`, `submissionsForClass`, `submissionsForAssignment`, `submissionsForStudent` |
| **Actor Context** | `setActor`, `actor`, `actorId` |
| **Profiles** | `createTeacher`, `getTeacher`, `listTeachers`, `createStudent`, `getStudent`, `listStudents` |

### Key API Signatures

```javascript
// Student submits assignment
ED.submitAssignment({ assignmentId, studentId, result, resultRef? })

// Teacher returns submission with feedback
ED.returnSubmission(id, feedback)

// Student reads own submissions
ED.submissionsForStudent(studentId)

// Read single submission (student owns it or teacher of class)
ED.getSubmission(id)
```

### Submission Record Structure
```javascript
{
  id: string,
  assignmentId: string,
  classId: string,
  studentId: string,
  userId: string,  // page-compat
  status: 'submitted' | 'returned',
  result: object,  // { lesson?, experiment?, score?, total? }
  resultRef: string | null,  // e.g., "result:xxx"
  attempt: number,
  submittedAt: timestamp,
  returnedAt: timestamp | null,
  feedback: string | undefined  // added by returnSubmission
}
```

### Assignment Record Structure
```javascript
{
  id: string,
  classId: string,
  courseId: string | null,
  teacherId: string,
  createdBy: string,
  title: string,
  titleEn: string,
  type: 'lab' | 'lesson' | 'quiz',
  target: string,  // experiment key, lesson number, or 'default'
  lessonRefs: string[],
  experimentRefs: string[],
  quizRefs: string[],
  description: string,
  descriptionEn: string,
  availableFrom: timestamp | null,
  dueAt: timestamp | null,  // also dueDate for page-compat
  status: 'draft' | 'published' | 'archived'
}
```

---

## 3. Assignment & Submission Data Structures

### Current Flow (Direct DB Access - Needs Fix)
- **lab.js**: `CHLDB.submissions.upsert()` on reaction complete
- **lessons.js**: `CHLDB.submissions.upsert()` on lesson complete
- **quiz.js**: `CHLDB.submissions.upsert()` on quiz complete (score >= 5)
- **dashboard.js**: `submitAssignment()` helper calls `ED.submitAssignment()`

### Required Flow (Education Domain)
All submissions should go through `ED.submitAssignment()` which:
- Validates enrollment
- Checks assignment is published and available
- Validates student profile exists
- Handles resultRef resolution
- Records to Change Journal

---

## 4. Result & Experiment Integration

### Results Domain (`js/domain/results.js`)
- `Results.build(opts)` - creates result record from determination + safety
- `Results.persist(record)` - saves if `gate.allowPresentation === true`
- Results are capped at 100, oldest-first eviction
- Result record includes: reactionKey, materials, conditionsIn, decision, status, rewarded, gate, versions, hc, provenance

### Assignment Result References
- Assignment can have `resultRef` pointing to a Results record
- `submitAssignment()` accepts optional `resultRef` parameter
- `resultResolves()` validates the reference exists in Results collection

### Current Gap
- Student dashboard doesn't display Results
- No integration between assignment submissions and Results display
- Lab/lessons/quiz don't create Results records when submitting via Education Domain

---

## 5. Student Identity & Profile Lifecycle

### Current State
- Student profile created via `ED.createStudent({ userId })` in:
  - `CHLAuth.grantRole()` when admin changes role to 'student'
  - `dashboard.js` when teacher adds student by email
- Profile stored in `students` collection (key = userId)
- Profile fields: id, userId, name, nameEn, email, role, status, level, classIds

### Authorization Rules (from `education.js`)
- Student can read own profile: `canReadStudent()` - student role + same userId
- Student can list own submissions: `canListSubmissionsForStudent()` - student role + same userId
- Student can read own submission: `canReadSubmission()` - student role + sub.studentId === actorId
- Student can submit: `requireRole(['admin', 'student'])` + enrollment check + profile check

---

## 6. Authorization Rules Summary

| Operation | Allowed Roles | Scope Check |
|---|---|---|
| `listClasses()` | admin, teacher, student | Student: only enrolled classes |
| `listAssignments()` | admin, teacher, student | Student: only published + enrolled |
| `submitAssignment()` | admin, student | Student: own submissions only, enrolled in class |
| `getSubmission()` | admin, teacher, student | Student: own submissions only |
| `submissionsForStudent()` | admin, teacher, student | Student: own only; Teacher: enrolled students in owned classes |
| `returnSubmission()` | admin, teacher | Teacher must own class |

---

## 7. Change Journal Behavior

### Journaled Entities (ENTITY_TYPES)
- `class`, `assignment`, `submission`, `result`

### NOT Journaled
- `teacher`, `student`, `course` profiles

### Submission Journal Entries
- `submitAssignment()` → `journal('submission', id, actorId)` on upsert
- `returnSubmission()` → `journal('submission', id, actorId)` on upsert

---

## 8. Offline Persistence Behavior

- All data in IndexedDB via `CHLDB` / `DataPort`
- Service Worker caches app shell (v20)
- No cloud sync - fully offline-first
- Change Journal records local mutations for future sync

---

## 9. Implementation Gaps for TASK-013.3

| Gap | Location | Fix Required |
|---|---|---|
| Lab/lessons/quiz use direct `CHLDB.submissions.upsert()` | `js/lab/lab.js`, `js/pages/lessons.js`, `js/pages/quiz.js` | Replace with `ED.submitAssignment()` |
| Student dashboard lacks submission history | `js/pages/dashboard.js` `renderStudent()` | Add `ED.submissionsForStudent()` section |
| Student dashboard lacks assignment filters | `js/pages/dashboard.js` `renderStudent()` | Add filter UI |
| No teacher feedback display | `js/pages/dashboard.js` | Display `submission.feedback` when status=returned |
| No Results integration in student view | `js/pages/dashboard.js` | Add Results display if authorized |
| Missing integration tests for student workflows | `test/harness.html` | Add K/L-suite tests for student operations |

---

## 10. Files to Modify

| File | Changes |
|---|---|
| `js/pages/dashboard.js` | Enhance `renderStudent()`, add submission history, filters, feedback display |
| `js/lab/lab.js` | Replace `CHLDB.submissions.upsert()` with `ED.submitAssignment()` |
| `js/pages/lessons.js` | Replace `CHLDB.submissions.upsert()` with `ED.submitAssignment()` |
| `js/pages/quiz.js` | Replace `CHLDB.submissions.upsert()` with `ED.submitAssignment()` |
| `test/harness.html` | Add student workflow tests |
| `INTEGRATION_MAP.md` | Update with student workflow details |
| `README.md` | Update status |
| `CHEMLABX_ARCHITECTURE.md` | Update roadmap |
| `DESIGN-FIXES-REPORT.md` | Update test counts |
| `TASK-013.3-FINAL-REPORT.md` | Create final report |