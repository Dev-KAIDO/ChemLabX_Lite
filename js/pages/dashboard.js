/* ==========================================================================
   ChemLabX 4.0 — Role-based dashboard
   ========================================================================== */
(function () {
    'use strict';

    var DB = window.CHLDB;
    var Auth = window.CHLAuth;
    var t = window.t;

    var experimentTitles = {
        'Na+H2O': { ar: 'تفاعل الصوديوم مع الماء', en: 'Sodium + Water' },
        'HCl+NaOH': { ar: 'تعادل حمض-قاعدة', en: 'Acid-Base Neutralization' },
        'Zn+HCl': { ar: 'تفاعل الزنك مع الحمض', en: 'Zinc + Acid' },
        'CuSO4+Zn': { ar: 'ترسيب النحاس', en: 'Copper Deposition' },
        'KMnO4+H2O2': { ar: 'برمنغنات + بيروكسيد', en: 'Permanganate + Peroxide' },
        'AgNO3+Cu': { ar: 'ترسيب الفضة', en: 'Silver Deposition' },
        'CaCO3+HCl': { ar: 'كربونات + حمض', en: 'Carbonate + Acid' },
        'NH3+HCl': { ar: 'أمونيا + حمض', en: 'Ammonia + Acid' },
        'FeCl3+NaOH': { ar: 'هيدروكسيد الحديد', en: 'Iron Hydroxide' },
        'CuSO4+NaOH': { ar: 'هيدروكسيد النحاس', en: 'Copper Hydroxide' },
        'CaO+H2O': { ar: 'إخماد الجير', en: 'Slaking Lime' },
        'AgNO3+NaCl': { ar: 'ترسيب كلوريد الفضة', en: 'Silver Chloride' },
        'H2SO4+H2O': { ar: 'إثراء حمض كبريتيك', en: 'Sulfuric Acid Dilution' },
        'CH3COOH+NaHCO3': { ar: 'حمض خليك + بيكربونات', en: 'Acetic + Bicarbonate' },
        'K2Cr2O7+HCl': { ar: 'ثنائي كروميت + حمض', en: 'Dichromate + Acid' }
    };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function fmtDate(ts) {
        if (!ts) return '—';
        var d = new Date(ts);
        return d.toLocaleDateString(t('ar', 'en-US'), { day: 'numeric', month: 'short', year: 'numeric' });
    }
    function typeInfo(type) {
        var map = {
            lab: { ar: 'تجربة معملية', en: 'Lab', icon: '⚗️', cls: 'tag-green' },
            lesson: { ar: 'درس', en: 'Lesson', icon: '📖', cls: 'tag-blue' },
            quiz: { ar: 'اختبار', en: 'Quiz', icon: '📝', cls: 'tag-purple' }
        };
        return map[type] || map.lab;
    }
    function statTile(icon, value, label, color, href) {
        var inner = '<div class="stat-tile-icon ' + (color || 'green') + '" aria-hidden="true">' + icon + '</div>' +
            '<div><div class="stat-tile-value">' + esc(value) + '</div><div class="stat-tile-label">' + esc(label) + '</div></div>';
        if (!href) return '<div class="stat-tile">' + inner + '</div>';
        return '<a class="stat-tile clickable" href="' + esc(href) + '">' + inner + '</a>';
    }
    function section(title, body) {
        return '<div class="dash-section"><div class="dash-section-head"><div class="dash-section-title">' + title + '</div></div>' + body + '</div>';
    }
    function fmtXp(u) { return (u.progress && u.progress.xp) ? u.progress.xp : 0; }
    function levelOf(xp) {
        if (xp < 30) return { ar: '🥉 مبتدئ', en: '🥉 Beginner' };
        if (xp < 80) return { ar: '🥈 مساعد', en: '🥈 Assistant' };
        if (xp < 150) return { ar: '🥇 كيميائي', en: '🥇 Chemist' };
        if (xp < 250) return { ar: '🏆 خبير', en: '🏆 Expert' };
        if (xp < 400) return { ar: '👨‍🔬 أستاذ', en: '👨‍🔬 Professor' };
        return { ar: '✨ عبقري', en: '✨ Genius' };
    }

    /* ---------- Assignment / submission helpers (Education Domain) ---------- */
    function alreadySubmitted(asgId, userId) {
        return ED.listSubmissions().some(function (s) { return s.assignmentId === asgId && s.studentId === userId; });
    }
    function submitAssignment(asgId, userId, result) {
        if (alreadySubmitted(asgId, userId)) return false;
        var sub = ED.submitAssignment({ assignmentId: asgId, studentId: userId, result: result || {} });
        return !!sub;
    }
    function submissionsForClass(classId) {
        return ED.submissionsForClass(classId);
    }
    function expTitle(id) {
        var e = experimentTitles[id];
        if (!e) return id;
        return window.CHL.lang === 'en' ? e.en : e.ar;
    }

    /* ---------- Renderers ---------- */
    function render() {
        /* Centralized authorization gate (TASK-009): any authenticated user in
           the canonical role vocabulary may view the dashboard. Refuses and
           redirects on unauthenticated or unknown/fail-closed identities. */
        var user = Auth.require(['admin', 'teacher', 'student', 'user']);
        if (!user) return;
        var A = window.CHL && window.CHL.authorization;
        if (A && !A.requirePermission(user, 'lab.run')) { window.location.href = 'login.html'; return; }
        var root = document.getElementById('dashRoot');
        if (!root) return;
        window.CHLUI.initNav('dashboard');
        /* Set actor for Education Domain */
        if (window.Education) window.Education.setActor(user);

        var name = window.CHL.lang === 'en' && user.nameEn ? user.nameEn : user.name;
        var role = window.CHLAuth.roleLabel(user.role);
        var roleLabel = window.CHL.lang === 'en' ? role.en : role.ar;

        var html = '<h1 class="sr-only">' + t('لوحة التحكم', 'Dashboard') + '</h1>';
        html += '<div class="dash-welcome">';
        html += '<div style="display:flex;align-items:center;gap:16px;">';
        html += '<div class="dash-user-avatar">🧪</div>';
        html += '<div class="dash-user-info"><div class="dash-user-name">' + esc(name) + '</div>';
        var lvl = levelOf(fmtXp(user));
        html += '<div class="dash-user-meta"><span class="tag tag-purple">' + roleLabel + '</span><span>' + (window.CHL.lang === 'en' ? 'Level' : 'المستوى') + ': ' + (window.CHL.lang === 'en' ? lvl.en : lvl.ar) + '</span></div></div>';
        html += '</div>';
        html += '<a href="lab.html" class="btn btn-primary">🔬 ' + t('اذهب للمعمل', 'Go to Lab') + '</a>';
        html += '</div>';

        if (user.role === 'admin') html += renderAdmin(user);
        else if (user.role === 'teacher') html += renderTeacher(user);
        else if (user.role === 'student') html += renderStudent(user);
        else html += renderUser(user);

        root.innerHTML = html;
        bind();
    }

    function renderAdmin(user) {
        var all = DB.users.list();
        var counts = { teacher: 0, student: 0, user: 0, admin: 0 };
        all.forEach(function (u) { counts[u.role] = (counts[u.role] || 0) + 1; });
        var classList = ED.listClasses();
        var asgList = ED.listAssignments();
        var subList = ED.listSubmissions();

        var html = '';
        html += section(t('📊 نظرة عامة', '📊 Overview'),
            '<div class="dash-grid">' +
            statTile('👥', all.length, t('إجمالي المستخدمين', 'Total users'), 'blue', 'admin.html#users') +
            statTile('👨‍🏫', counts.teacher || 0, t('معلمون', 'Teachers'), 'purple', 'admin.html#users') +
            statTile('🎓', counts.student || 0, t('طلاب', 'Students'), 'green', 'admin.html#users') +
            statTile('🏫', classList.length, t('الفصول', 'Classes'), 'orange', 'admin.html#classes') +
            statTile('📝', asgList.length, t('الواجبات', 'Assignments'), 'red', 'admin.html#assignments') +
            statTile('✅', subList.length, t('التسليمات', 'Submissions'), 'green', 'admin.html#assignments') +
            '</div>');

        html += section(t('⚡ إجراءات سريعة', '⚡ Quick actions'),
            '<div class="quick-links">' +
            '<a class="quick-link" href="admin.html#users"><span class="icon">👥</span><span class="name">' + t('إدارة المستخدمين', 'Manage users') + '</span><span class="sub">' + t('أدوار وحسابات', 'Roles & accounts') + '</span></a>' +
            '<a class="quick-link" href="admin.html#classes"><span class="icon">🏫</span><span class="name">' + t('الفصول', 'Classes') + '</span><span class="sub">' + t('إنشاء وتعديل', 'Create & edit') + '</span></a>' +
            '<a class="quick-link" href="admin.html#assignments"><span class="icon">📝</span><span class="name">' + t('الواجبات', 'Assignments') + '</span><span class="sub">' + t('نشر ومتابعة', 'Publish & track') + '</span></a>' +
            '<a class="quick-link" href="lab.html"><span class="icon">🔬</span><span class="name">' + t('المعمل', 'Lab') + '</span><span class="sub">' + t('جرّب بنفسك', 'Try it yourself') + '</span></a>' +
            '</div>');

        html += section(t('👥 أحدث المستخدمين', '👥 Recent users'),
            all.slice(-5).reverse().map(function (u) {
                var rl = window.CHLAuth.roleLabel(u.role);
                return '<div class="submission-row"><span style="font-size:20px;">' +
                    (u.role === 'teacher' ? '👨‍🏫' : u.role === 'student' ? '🎓' : u.role === 'admin' ? '🛡️' : '🧑‍🔬') +
                    '</span><span class="name">' + esc(window.CHL.lang === 'en' && u.nameEn ? u.nameEn : u.name) + '</span>' +
                    '<span class="tag tag-blue">' + (window.CHL.lang === 'en' ? rl.en : rl.ar) + '</span></div>';
            }).join(''));
        return html;
    }

    function renderTeacher(user) {
        var myClasses = ED.listClasses();
        var students = 0;
        myClasses.forEach(function (c) { students += (c.studentIds || []).length; });
        var myAsgs = ED.listAssignments();
        var allSubs = ED.listSubmissions().filter(function (s) { return myAsgs.some(function (a) { return a.id === s.assignmentId; }); });
        var pendingSubs = allSubs.filter(function (s) { return s.status === 'submitted'; });
        var returnedSubs = allSubs.filter(function (s) { return s.status === 'returned'; });
        var draftAsgs = myAsgs.filter(function (a) { return a.status === 'draft'; });
        var publishedAsgs = myAsgs.filter(function (a) { return a.status === 'published'; });

        var html = '';
        html += section(t('📊 ملخصك', '📊 Your summary'),
            '<div class="dash-grid">' +
            statTile('🏫', myClasses.length, t('فصولك', 'Your classes'), 'blue') +
            statTile('🎓', students, t('الطلاب', 'Students'), 'green') +
            statTile('📝', myAsgs.length, t('الواجبات', 'Assignments'), 'purple') +
            statTile('⏳', pendingSubs.length, t('بانتظار المراجعة', 'Pending review'), 'orange') +
            statTile('✅', returnedSubs.length, t('تمت المراجعة', 'Reviewed'), 'green') +
            statTile('📋', draftAsgs.length, t('مسودات', 'Drafts'), 'gray') +
            '</div>');

        /* Classes */
        var classHtml = '';
        if (myClasses.length === 0) {
            classHtml = '<div class="empty-state"><div class="icon">🏫</div><p>' + t('لا توجد فصول بعد. أنشئ أول فصل لك!', 'No classes yet. Create your first class!') + '</p></div>';
        } else {
            classHtml = '<div class="class-grid">' + myClasses.map(function (c) {
                var clsAssignments = ED.listAssignments().filter(function (a) { return a.classId === c.id; });
                var clsSubs = ED.submissionsForClass(c.id);
                var stCount = (c.studentIds || []).length;
                return '<div class="class-card">' +
                    '<div class="class-card-head"><div class="class-card-title">' + esc(window.CHL.lang === 'en' && c.nameEn ? c.nameEn : c.name) + '</div>' +
                    '<span class="class-card-code" title="' + t('رمز انضمام الطلاب', 'Student join code') + '">' + esc(c.code) + '</span></div>' +
                    '<div class="class-card-desc">' + esc(window.CHL.lang === 'en' && c.descriptionEn ? c.descriptionEn : (c.description || '')) + '</div>' +
                    '<div class="class-card-meta"><span>🎓 ' + stCount + ' ' + t('طالب', 'students') + '</span><span>📝 ' + clsAssignments.length + ' ' + t('واجب', 'assignments') + '</span><span>✅ ' + clsSubs.length + ' ' + t('تسليم', 'submissions') + '</span></div>' +
                    '<div class="class-card-actions">' +
                    '<button class="btn btn-sm btn-primary" data-act="manage-class" data-id="' + c.id + '">' + t('إدارة الفصل', 'Manage') + '</button>' +
                    '<button class="btn btn-sm btn-purple" data-act="add-student" data-id="' + c.id + '">' + t('+ طالب', '+ Student') + '</button>' +
                    '<button class="btn btn-sm" data-act="create-asg" data-id="' + c.id + '">' + t('📝 واجب', '📝 Assignment') + '</button>' +
                    '</div></div>';
            }).join('') + '</div>';
        }
        html += section(t('🏫 فصولي', '🏫 My classes') + ' <button class="btn btn-sm btn-primary" id="btnNewClass">+ ' + t('فصل جديد', 'New class') + '</button>', classHtml);

        /* Assignments - Drafts */
        if (draftAsgs.length > 0) {
            html += section(t('📋 مسودات الواجبات', '📋 Draft assignments'),
                draftAsgs.map(function (a) {
                    var cls = ED.getClass(a.classId);
                    var ti = typeInfo(a.type);
                    return '<div class="assignment-card draft">' +
                        '<div class="assignment-icon">' + ti.icon + '</div>' +
                        '<div class="assignment-main"><div class="assignment-title">' + esc(window.CHL.lang === 'en' && a.titleEn ? a.titleEn : a.title) + '</div>' +
                        '<div class="assignment-meta"><span class="tag ' + ti.cls + '">' + (window.CHL.lang === 'en' ? ti.en : ti.ar) + '</span>' +
                        '<span>🏫 ' + esc(cls ? (window.CHL.lang === 'en' && cls.nameEn ? cls.nameEn : cls.name) : '—') + '</span>' +
                        '<span class="tag tag-gray">' + t('مسودة', 'Draft') + '</span></div></div>' +
                        '<div class="assignment-actions">' +
                        '<button class="btn btn-sm btn-primary" data-act="publish-asg" data-id="' + a.id + '">' + t('نشر', 'Publish') + '</button>' +
                        '<button class="btn btn-sm" data-act="edit-asg" data-id="' + a.id + '">' + t('تعديل', 'Edit') + '</button>' +
                        '<button class="btn btn-sm btn-danger" data-act="archive-asg" data-id="' + a.id + '">' + t('أرشفة', 'Archive') + '</button>' +
                        '</div></div>';
                }).join(''));
        }

        /* Assignments - Published */
        if (publishedAsgs.length > 0) {
            html += section(t('📝 الواجبات المنشورة', '📝 Published assignments'),
                publishedAsgs.map(function (a) {
                    var cls = ED.getClass(a.classId);
                    var ti = typeInfo(a.type);
                    var subCount = ED.listSubmissions().filter(function (s) { return s.assignmentId === a.id; }).length;
                    var stTotal = cls ? (cls.studentIds || []).length : 0;
                    return '<div class="assignment-card">' +
                        '<div class="assignment-icon">' + ti.icon + '</div>' +
                        '<div class="assignment-main"><div class="assignment-title">' + esc(window.CHL.lang === 'en' && a.titleEn ? a.titleEn : a.title) + '</div>' +
                        '<div class="assignment-meta"><span class="tag ' + ti.cls + '">' + (window.CHL.lang === 'en' ? ti.en : ti.ar) + '</span>' +
                        '<span>🏫 ' + esc(cls ? (window.CHL.lang === 'en' && cls.nameEn ? cls.nameEn : cls.name) : '—') + '</span>' +
                        '<span>⏰ ' + fmtDate(a.dueDate) + '</span></div></div>' +
                        '<div class="assignment-actions"><span class="tag tag-green">' + subCount + '/' + stTotal + ' ' + t('سلموا', 'submitted') + '</span>' +
                        '<button class="btn btn-sm btn-purple" data-act="review-asg" data-id="' + a.id + '">' + t('مراجعة', 'Review') + '</button>' +
                        '<button class="btn btn-sm" data-act="archive-asg" data-id="' + a.id + '">' + t('أرشفة', 'Archive') + '</button>' +
                        '</div></div>';
                }).join(''));
        }

        /* Submission Review Section */
        if (pendingSubs.length > 0 || returnedSubs.length > 0) {
            html += section(t('📋 مراجعة التسليمات', '📋 Submission Review'),
                '<div class="review-filters">' +
                '<select id="reviewClassFilter"><option value="">' + t('كل الفصول', 'All classes') + '</option>' +
                myClasses.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(window.CHL.lang === 'en' && c.nameEn ? c.nameEn : c.name) + '</option>'; }).join('') +
                '</select>' +
                '<select id="reviewAsgFilter"><option value="">' + t('كل الواجبات', 'All assignments') + '</option></select>' +
                '<select id="reviewStatusFilter"><option value="">' + t('كل الحالات', 'All statuses') + '</option><option value="submitted">' + t('مسلمة', 'Submitted') + '</option><option value="returned">' + t('مُعادة', 'Returned') + '</option></select>' +
                '</div>' +
                '<div id="reviewSubmissionsList"></div>');
        }

        return html;
    }

    function renderStudent(user) {
        var myClasses = ED.listClasses();
        var myAssignments = ED.listAssignments();
        var pendingAsgs = [], doneAsgs = [];
        myAssignments.forEach(function (a) {
            if (alreadySubmitted(a.id, user.id)) doneAsgs.push(a); else pendingAsgs.push(a);
        });

        var html = '';
        html += section(t('📊 تقدمك', '📊 Your progress'),
            '<div class="dash-grid">' +
            statTile('🏫', myClasses.length, t('فصولي', 'My classes'), 'blue') +
            statTile('⏳', pendingAsgs.length, t('واجبات قادمة', 'Pending assignments'), 'orange') +
            statTile('✅', doneAsgs.length, t('أنجزتها', 'Completed'), 'green') +
            statTile('⭐', fmtXp(user) + ' XP', t('نقاط الخبرة', 'XP'), 'purple', 'profile.html') +
            '</div>');

        /* Join / classes */
        var classHtml = '<button class="btn btn-sm btn-primary" id="btnJoinClass">🔑 ' + t('الانضمام لفصل', 'Join a class') + '</button><div style="height:12px;"></div>';
        if (myClasses.length === 0) {
            classHtml += '<div class="empty-state"><div class="icon">🏫</div><p>' + t('لم تنضم لأي فصل بعد. اطلب من معلمك رمز الفصل.', 'You haven\'t joined any class. Ask your teacher for the class code.') + '</p></div>';
        } else {
            classHtml += '<div class="class-grid">' + myClasses.map(function (c) {
                var teacher = DB.users.getById(c.teacherId);
                var tname = teacher ? (window.CHL.lang === 'en' && teacher.nameEn ? teacher.nameEn : teacher.name) : '—';
                return '<div class="class-card"><div class="class-card-head"><div class="class-card-title">' + esc(window.CHL.lang === 'en' && c.nameEn ? c.nameEn : c.name) + '</div></div>' +
                    '<div class="class-card-desc">' + esc(window.CHL.lang === 'en' && c.descriptionEn ? c.descriptionEn : (c.description || '')) + '</div>' +
                    '<div class="class-card-meta"><span>👨‍🏫 ' + esc(tname) + '</span></div></div>';
            }).join('') + '</div>';
        }
        html += section(t('🏫 فصولي', '🏫 My classes'), classHtml);

        /* Assignments with filters */
        var allAsgs = pendingAsgs.concat(doneAsgs);
        if (allAsgs.length > 0) {
            html += '<div class="assignment-filters">' +
                '<select id="studentAsgFilter"><option value="all">' + t('الكل', 'All') + '</option>' +
                '<option value="pending">' + t('قيد الانتظار', 'Pending') + '</option>' +
                '<option value="submitted">' + t('مسلمة', 'Submitted') + '</option>' +
                '<option value="returned">' + t('مُعادة', 'Returned') + '</option>' +
                '</select>' +
                '</div>' +
                '<div id="studentAssignmentList"></div>';
        } else {
            html += section(t('📝 الواجبات', '📝 Assignments'),
                '<div class="empty-state"><div class="icon">📝</div><p>' + t('لا توجد واجبات متاحة حالياً.', 'No assignments available at the moment.') + '</p></div>');
        }

        /* Submission History */
        var mySubmissions = [];
        try {
            mySubmissions = ED.submissionsForStudent(user.id);
        } catch (e) {
            // Student might not have profile yet
            mySubmissions = [];
        }
        
        if (mySubmissions.length > 0) {
            var returnedSubs = mySubmissions.filter(function (s) { return s.status === 'returned'; });
            var submittedSubs = mySubmissions.filter(function (s) { return s.status === 'submitted'; });
            
            html += section(t('📋 سجل التسليمات', '📋 Submission History'),
                '<div class="submission-filters">' +
                '<select id="studentSubFilter"><option value="all">' + t('الكل', 'All') + '</option>' +
                '<option value="submitted">' + t('مسلمة', 'Submitted') + '</option>' +
                '<option value="returned">' + t('مُعادة', 'Returned') + '</option>' +
                '</select>' +
                '</div>' +
                '<div id="studentSubmissionList"></div>');
        } else {
            html += section(t('📋 سجل التسليمات', '📋 Submission History'),
                '<div class="empty-state"><div class="icon">📋</div><p>' + t('لا توجد تسليمات بعد.', 'No submissions yet.') + '</p></div>');
        }

        return html;
    }

    function renderUser(user) {
        var prog = user.progress || {};
        var achTotal = typeof window.achievementDB !== 'undefined' ? window.achievementDB.length : 0;
        var achUnlocked = Object.keys(prog.achievements || {}).length;
        var xp = prog.xp || 0;
        var maxXp = 400;
        var pct = Math.min(100, Math.round((xp / maxXp) * 100));

        /* TASK-007: dynamic experiment count — prefer the retained experiment
           catalog count exposed by the experiments page; otherwise fall back to
           a dynamic reaction-derived count. Never a hard-coded literal. */
        var expCount = (window.CHL && typeof window.CHL.experimentCount === 'number' && isFinite(window.CHL.experimentCount))
            ? window.CHL.experimentCount
            : (typeof reactions !== 'undefined' && reactions ? Object.keys(reactions).length : 0);

        var html = '';
        html += section(t('📊 تقدمك', '📊 Your progress'),
            '<div class="dash-grid">' +
            statTile('⭐', xp + ' XP', t('نقاط الخبرة', 'XP'), 'purple') +
            statTile('🏆', achUnlocked + '/' + achTotal, t('الإنجازات', 'Achievements'), 'green', 'profile.html') +
            statTile('📝', (prog.quizBest || 0) + '/10', t('أفضل اختبار', 'Best quiz'), 'blue', 'quiz.html') +
            statTile('⚗️', (prog.experimentsDone || []).length, t('تجارب منفذة', 'Experiments done'), 'orange', 'lab.html') +
            '</div>' +
            '<div class="card level-meter"><div style="display:flex;justify-content:space-between;margin-bottom:8px;font-size:13px;"><span>' + levelOf(xp).ar + '</span><span>' + xp + ' / ' + maxXp + ' XP</span></div>' +
            '<div class="progress-bar"><span style="width:' + pct + '%;"></span></div></div>');

        html += section(t('⚡ ابدأ من هنا', '⚡ Start here'),
            '<div class="quick-links">' +
            '<a class="quick-link" href="lab.html"><span class="icon">⚗️</span><span class="name">' + t('المعمل', 'Lab') + '</span><span class="sub">' + t('185 مادة', '185 materials') + '</span></a>' +
            '<a class="quick-link" href="lessons.html"><span class="icon">📖</span><span class="name">' + t('الدروس', 'Lessons') + '</span><span class="sub">' + t('6 دروس', '6 lessons') + '</span></a>' +
            '<a class="quick-link" href="quiz.html"><span class="icon">📝</span><span class="name">' + t('الاختبار', 'Quiz') + '</span><span class="sub">' + t('20 سؤالاً', '20 questions') + '</span></a>' +
            '<a class="quick-link" href="experiments.html"><span class="icon">📚</span><span class="name">' + t('التجارب', 'Experiments') + '</span><span class="sub">' + t(expCount + ' تجربة', expCount + ' experiments') + '</span></a>' +
            '<a class="quick-link" href="profile.html"><span class="icon">🏆</span><span class="name">' + t('الإنجازات', 'Achievements') + '</span><span class="sub">' + t('ملفك الشخصي', 'Your profile') + '</span></a>' +
            '</div>');
        return html;
    }

    /* ---------- Bindings & modals ---------- */
    function bind() {
        var user = Auth.currentUser();
        var root = document.getElementById('dashRoot');

        /* New class */
        var btnNew = document.getElementById('btnNewClass');
        if (btnNew) btnNew.addEventListener('click', function () { window.CHLUI.openModal('classModal'); });
        var saveClass = document.getElementById('saveClass');
        if (saveClass) saveClass.addEventListener('click', function () {
            var name = document.getElementById('clsName').value.trim();
            if (!name) { window.CHLUI.toast(t('أدخل اسم الفصل', 'Enter class name'), 'warning', '⚠️'); return; }
            var code = 'CH' + Math.floor(100 + Math.random() * 900);
            try {
                ED.setActor(user);
                var cls = ED.createClass({
                    name: name, nameEn: name, code: code,
                    teacherId: user.id, description: document.getElementById('clsDesc').value.trim(), descriptionEn: '',
                    studentIds: [], courseIds: []
                });
                window.CHLUI.closeModal('classModal');
                window.CHLUI.toast(t('تم إنشاء الفصل! رمز الانضمام: ' + cls.code, 'Class created! Join code: ' + cls.code), 'success', '🏫');
                render();
            } catch (e) {
                window.CHLUI.toast(e.message || t('فشل إنشاء الفصل', 'Failed to create class'), 'danger', '⚠️');
            }
        });

        /* Join class */
        var btnJoin = document.getElementById('btnJoinClass');
        if (btnJoin) btnJoin.addEventListener('click', function () { window.CHLUI.openModal('joinModal'); });
        var saveJoin = document.getElementById('saveJoin');
        if (saveJoin) saveJoin.addEventListener('click', function () {
            var code = document.getElementById('joinCode').value.trim().toUpperCase();
            if (!code) { window.CHLUI.toast(t('أدخل رمز الفصل', 'Enter class code'), 'warning', '⚠️'); return; }
            try {
                ED.setActor(user);
                var cls = ED.joinClassByCode(code, user.id);
                user.classIds = (user.classIds || []).concat([cls.id]);
                DB.users.upsert(user.id, user);
                window.CHLUI.closeModal('joinModal');
                window.CHLUI.toast(t('تم الانضمام للفصل! رمز الفصل: ' + cls.code, 'Joined the class! Code: ' + cls.code), 'success', '🎉');
                render();
            } catch (e) {
                var msg = e.message || t('فشل الانضمام للفصل', 'Failed to join class');
                if (msg.indexOf('already enrolled') !== -1) msg = t('أنت عضو في هذا الفصل بالفعل', 'Already in this class');
                window.CHLUI.toast(msg, 'danger', '⚠️');
            }
        });

        /* Add student */
        var addStudentClassId = null;
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="add-student"]');
            if (btn) {
                addStudentClassId = btn.dataset.id;
                document.getElementById('stdEmail').value = '';
                document.getElementById('stdName').value = '';
                window.CHLUI.openModal('addStudentModal');
            }
        });
        var saveAdd = document.getElementById('saveAddStudent');
        if (saveAdd) saveAdd.addEventListener('click', function () {
            if (!addStudentClassId) return;
            var cls = DB.classes.getById(addStudentClassId);
            if (!cls) return;
            var email = document.getElementById('stdEmail').value.trim().toLowerCase();
            if (!email) { window.CHLUI.toast(t('أدخل بريد الطالب', 'Enter student email'), 'warning', '⚠️'); return; }
            var student = DB.users.list().filter(function (u) { return u.email === email; })[0];
            if (!student) {
                var res = Auth.register({ name: document.getElementById('stdName').value.trim() || email.split('@')[0], email: email, password: document.getElementById('stdPass').value || 'student123', role: 'student' });
                if (res.error) { window.CHLUI.toast(res.error, 'danger', '⚠️'); return; }
                student = res.user;
                window.CHLUI.toast(t('تم إنشاء حساب الطالب: ' + email, 'Created student account: ' + email), 'success', '🎓');
            }
            if (student.role !== 'student' && student.role !== 'user') { window.CHLUI.toast(t('المستخدم ليس طالباً', 'User is not a student'), 'warning', '⚠️'); return; }
            
            /* Ensure student profile exists */
            try {
                if (window.Education && !window.Education.getStudent(student.id)) {
                    window.Education.createStudent({ userId: student.id });
                }
            } catch (e) {
                window.CHLUI.toast(t('فشل إنشاء ملف الطالب: ', 'Failed to create student profile: ') + e.message, 'danger', '⚠️');
                return;
            }
            
            try {
                ED.setActor(user);
                ED.addStudentToClass(cls.id, student.id);
                student.classIds = (student.classIds || []).concat([cls.id]);
                DB.users.upsert(student.id, student);
                window.CHLUI.closeModal('addStudentModal');
                window.CHLUI.toast(t('تمت إضافة الطالب للفصل!', 'Student added to class!'), 'success', '✅');
                render();
            } catch (e) {
                window.CHLUI.toast(e.message || t('فشل إضافة الطالب', 'Failed to add student'), 'danger', '⚠️');
            }
        });

        /* Remove student chip */
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="remove-student"]');
            if (!btn) return;
            var clsId = btn.dataset.class, stdId = btn.dataset.student;
            try {
                ED.setActor(user);
                ED.removeStudentFromClass(clsId, stdId);
                var st = DB.users.getById(stdId);
                if (st) {
                    st.classIds = (st.classIds || []).filter(function (c) { return c !== clsId; });
                    DB.users.upsert(stdId, st);
                }
                window.CHLUI.toast(t('تمت إزالة الطالب', 'Student removed'), 'info', 'ℹ️');
                render();
            } catch (e) {
                window.CHLUI.toast(e.message || t('فشل إزالة الطالب', 'Failed to remove student'), 'danger', '⚠️');
            }
        });

        /* Manage class (expand) */
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="manage-class"]');
            if (!btn) return;
            var clsId = btn.dataset.id;
            var cls = ED.getClass(clsId);
            if (!cls) return;
            var existing = root.querySelector('.class-detail[data-class="' + cls.id + '"]');
            if (existing) { existing.remove(); return; }
            var card = btn.closest('.class-card');
            var students = (cls.studentIds || []).map(function (id) { return DB.users.getById(id); }).filter(Boolean);
            var div = document.createElement('div');
            div.className = 'card class-detail';
            div.dataset.class = cls.id;
            div.style.marginTop = '14px';
            var chips = students.length === 0
                ? '<div style="font-size:12px;color:var(--text-secondary);padding:8px 0;">' + t('لا طلاب بعد. أضف طلاباً برمز الانضمام أو من زر "+ طالب".', 'No students yet. Add students via the join code or the "+ Student" button.') + '</div>'
                : students.map(function (s) {
                    var sn = window.CHL.lang === 'en' && s.nameEn ? s.nameEn : s.name;
                    return '<span class="student-chip">' + esc(sn) + '<button class="x" data-act="remove-student" data-class="' + cls.id + '" data-student="' + s.id + '" title="' + t('إزالة', 'Remove') + '">✕</button></span>';
                }).join('');
            div.innerHTML = '<div class="card-title">' + t('👥 طلاب الفصل', '👥 Class students') + ' <span class="tag tag-blue">' + cls.code + '</span></div>' + chips +
                '<div style="margin-top:10px;font-size:12px;color:var(--text-secondary);">' + t('شارك رمز الانضمام مع طلابك ليدخلوا بأنفسهم.', 'Share the join code with students so they can join themselves.') + '</div>';
            card.appendChild(div);
        });

        /* Create assignment */
        var createClassId = null;
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="create-asg"]');
            if (btn) {
                createClassId = btn.dataset.id;
                openAsgModal();
            }
        });
        var saveAsg = document.getElementById('saveAssignment');
        if (saveAsg) saveAsg.addEventListener('click', function () {
            if (!createClassId) return;
            var title = document.getElementById('asgTitle').value.trim();
            if (!title) { window.CHLUI.toast(t('أدخل عنوان الواجب', 'Enter assignment title'), 'warning', '⚠️'); return; }
            var type = document.getElementById('asgType').value;
            var target = document.getElementById('asgTarget').value;
            var due = document.getElementById('asgDue').value;
            var publishNow = document.getElementById('asgPublishNow') && document.getElementById('asgPublishNow').checked;
            try {
                ED.setActor(user);
                var asg = ED.createAssignment({
                    id: undefined, // will be generated
                    classId: createClassId,
                    title: title, titleEn: title,
                    type: type, target: target,
                    description: document.getElementById('asgDesc').value.trim(), descriptionEn: '',
                    dueAt: due ? new Date(due).getTime() : null,
                    availableFrom: Date.now()
                });
                if (publishNow) {
                    ED.publishAssignment(asg.id);
                    window.CHLUI.toast(t('تم إنشاء ونشر الواجب!', 'Assignment created and published!'), 'success', '📝');
                } else {
                    window.CHLUI.toast(t('تم إنشاء الواجب كمسودة!', 'Assignment created as draft!'), 'success', '📋');
                }
                window.CHLUI.closeModal('assignmentModal');
                render();
            } catch (e) {
                window.CHLUI.toast(e.message || t('فشل إنشاء الواجب', 'Failed to create assignment'), 'danger', '⚠️');
            }
        });

        /* Assignment actions: publish, edit, archive, review */
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="publish-asg"], [data-act="edit-asg"], [data-act="archive-asg"], [data-act="review-asg"]');
            if (!btn) return;
            var asgId = btn.dataset.id;
            var act = btn.dataset.act;
            try {
                ED.setActor(user);
                if (act === 'publish-asg') {
                    ED.publishAssignment(asgId);
                    window.CHLUI.toast(t('تم نشر الواجب!', 'Assignment published!'), 'success', '📝');
                    render();
                } else if (act === 'archive-asg') {
                    ED.archiveAssignment(asgId);
                    window.CHLUI.toast(t('تم أرشفة الواجب', 'Assignment archived'), 'info', '📦');
                    render();
                } else if (act === 'review-asg') {
                    /* Filter to show only this assignment's submissions */
                    var classFilter = document.getElementById('reviewClassFilter');
                    var asgFilter = document.getElementById('reviewAsgFilter');
                    var statusFilter = document.getElementById('reviewStatusFilter');
                    if (classFilter) classFilter.value = '';
                    if (asgFilter) asgFilter.value = asgId;
                    if (statusFilter) statusFilter.value = '';
                    renderReviewSubmissions();
                } else if (act === 'edit-asg') {
                    window.CHLUI.toast(t('تعديل الواجب غير متاح في هذه النسخة', 'Assignment editing not available in this version'), 'warning', '⚠️');
                }
            } catch (ex) {
                window.CHLUI.toast(ex.message || t('فشل العملية', 'Operation failed'), 'danger', '⚠️');
            }
        });

        /* Submit assignment */
        root.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-act="submit-asg"]');
            if (!btn) return;
            if (submitAssignment(btn.dataset.id, user.id, {})) {
                var prog = user.progress || {};
                prog.xp = (prog.xp || 0) + 10;
                DB.users.upsert(user.id, Object.assign({}, user, { progress: prog }));
                window.CHLUI.toast(t('+10 XP — تم تسجيل إنجازك!', '+10 XP — Progress recorded!'), 'success', '🏆');
                render();
            }
        });

        var closeBtns = {
            'closeClassModal': 'classModal', 'closeJoinModal': 'joinModal',
            'closeAssignmentModal': 'assignmentModal', 'closeAddStudentModal': 'addStudentModal'
        };
        Object.keys(closeBtns).forEach(function (id) {
            var el = document.getElementById(id);
            if (el) el.addEventListener('click', function () { window.CHLUI.closeModal(closeBtns[id]); });
        });
        ['classModal', 'joinModal', 'assignmentModal', 'addStudentModal'].forEach(function (m) {
            var el = document.getElementById(m);
            if (el) el.addEventListener('click', function (e) {
                if (e.target === this) window.CHLUI.closeModal(m);
            });
        });

        /* Review submissions: filter handlers */
        var reviewClassFilter = document.getElementById('reviewClassFilter');
        var reviewAsgFilter = document.getElementById('reviewAsgFilter');
        var reviewStatusFilter = document.getElementById('reviewStatusFilter');
        if (reviewClassFilter) reviewClassFilter.addEventListener('change', renderReviewSubmissions);
        if (reviewAsgFilter) reviewAsgFilter.addEventListener('change', renderReviewSubmissions);
        if (reviewStatusFilter) reviewStatusFilter.addEventListener('change', renderReviewSubmissions);

        /* Student assignment & submission filters */
        var studentAsgFilter = document.getElementById('studentAsgFilter');
        var studentSubFilter = document.getElementById('studentSubFilter');
        if (studentAsgFilter) studentAsgFilter.addEventListener('change', renderStudentAssignments);
        if (studentSubFilter) studentSubFilter.addEventListener('change', renderStudentSubmissions);

        /* Initial render for student views */
        if (user && user.role === 'student') {
            renderStudentAssignments();
            renderStudentSubmissions();
        }

        /* Assignment type -> target options */
        var asgType = document.getElementById('asgType');
        if (asgType) asgType.addEventListener('change', fillAsgTarget);
    }

    /* ---- Submission Review Rendering ---- */
    function renderReviewSubmissions() {
        var user = Auth.currentUser();
        if (!user || user.role !== 'teacher') return;

        var classFilter = document.getElementById('reviewClassFilter');
        var asgFilter = document.getElementById('reviewAsgFilter');
        var statusFilter = document.getElementById('reviewStatusFilter');
        var listEl = document.getElementById('reviewSubmissionsList');
        if (!listEl) return;

        var classId = classFilter ? classFilter.value : '';
        var asgId = asgFilter ? asgFilter.value : '';
        var status = statusFilter ? statusFilter.value : '';

        /* Get teacher's classes */
        var myClasses = ED.listClasses();
        var myClassIds = myClasses.map(function (c) { return c.id; });

        /* Get submissions for teacher's classes */
        var allSubs = [];
        myClassIds.forEach(function (cid) {
            try {
                var subs = ED.submissionsForClass(cid);
                allSubs = allSubs.concat(subs);
            } catch (e) {
                /* Class might not be accessible */
            }
        });

        /* Apply filters */
        var filtered = allSubs.filter(function (s) {
            if (classId && s.classId !== classId) return false;
            if (asgId && s.assignmentId !== asgId) return false;
            if (status && s.status !== status) return false;
            return true;
        });

        /* Populate assignment filter based on selected class */
        if (asgFilter && classId) {
            var classAsgs = ED.listAssignments().filter(function (a) { return a.classId === classId; });
            asgFilter.innerHTML = '<option value="">' + t('كل الواجبات', 'All assignments') + '</option>' +
                classAsgs.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(window.CHL.lang === 'en' && a.titleEn ? a.titleEn : a.title) + '</option>'; }).join('');
        } else if (asgFilter) {
            var myAsgs = ED.listAssignments();
            asgFilter.innerHTML = '<option value="">' + t('كل الواجبات', 'All assignments') + '</option>' +
                myAsgs.map(function (a) { return '<option value="' + esc(a.id) + '">' + esc(window.CHL.lang === 'en' && a.titleEn ? a.titleEn : a.title) + '</option>'; }).join('');
        }

        if (filtered.length === 0) {
            listEl.innerHTML = '<div class="empty-state"><div class="icon">📋</div><p>' + t('لا توجد تسليمات مطابقة للتصفية', 'No submissions match the filters') + '</p></div>';
            return;
        }

        var html = '<div class="submission-review-list">';
        filtered.forEach(function (sub) {
            var asg = ED.getAssignment(sub.assignmentId);
            var cls = ED.getClass(sub.classId);
            var student = DB.users.getById(sub.studentId);
            var ti = asg ? typeInfo(asg.type) : { icon: '📝', ar: 'واجب', en: 'Assignment', cls: 'tag-blue' };
            var statusBadge = sub.status === 'returned' ? '<span class="tag tag-green">' + t('مُعاد', 'Returned') + '</span>' : '<span class="tag tag-orange">' + t('مسلم', 'Submitted') + '</span>';
            var feedbackHtml = sub.feedback ? '<div class="feedback-display">' + esc(sub.feedback) + '</div>' : '';
            var studentName = student ? (window.CHL.lang === 'en' && student.nameEn ? student.nameEn : student.name) : '—';
            var clsName = cls ? (window.CHL.lang === 'en' && cls.nameEn ? cls.nameEn : cls.name) : '—';
            var asgTitle = asg ? (window.CHL.lang === 'en' && asg.titleEn ? asg.titleEn : asg.title) : '—';

            html += '<div class="submission-review-card" data-submission-id="' + esc(sub.id) + '">' +
                '<div class="review-card-header">' +
                '<div class="review-student"><span class="icon">🎓</span><span class="name">' + esc(studentName) + '</span></div>' +
                '<div class="review-meta"><span>🏫 ' + esc(clsName) + '</span><span class="tag ' + ti.cls + '">' + (window.CHL.lang === 'en' ? ti.en : ti.ar) + '</span></div>' +
                '</div>' +
                '<div class="review-assignment"><span class="icon">' + ti.icon + '</span><span class="title">' + esc(asgTitle) + '</span></div>' +
                '<div class="review-dates"><span>📅 ' + t('تاريخ التسليم', 'Submitted') + ': ' + fmtDate(sub.submittedAt) + '</span>' +
                (sub.returnedAt ? '<span>📤 ' + t('تاريخ المراجعة', 'Reviewed') + ': ' + fmtDate(sub.returnedAt) + '</span>' : '') + '</div>' +
                '<div class="review-status">' + statusBadge + '</div>' +
                '<div class="review-result">' +
                (sub.result && sub.result.score !== undefined ? '<div class="score">' + t('النتيجة', 'Score') + ': ' + esc(sub.result.score) + '/' + esc(sub.result.total || 10) + '</div>' : '') +
                (sub.result && sub.result.lesson ? '<div class="lesson">' + t('الدرس', 'Lesson') + ': ' + esc(sub.result.lesson) + '</div>' : '') +
                (sub.result && sub.result.experiment ? '<div class="experiment">' + t('التجربة', 'Experiment') + ': ' + esc(expTitle(sub.result.experiment)) + '</div>' : '') +
                '</div>' +
                feedbackHtml +
                '<div class="review-actions">' +
                (sub.status === 'submitted' ?
                    '<textarea class="feedback-input" placeholder="' + t('اكتب ملاحظاتك هنا...', 'Enter your feedback...') + '" rows="3"></textarea>' +
                    '<button class="btn btn-sm btn-primary return-submission" data-id="' + esc(sub.id) + '">' + t('إعادة للطالب', 'Return to Student') + '</button>' :
                    '<span class="tag tag-info">' + t('تمت المراجعة', 'Already reviewed') + '</span>') +
                '</div>' +
                '</div>';
        });
        html += '</div>';
        listEl.innerHTML = html;

        /* Bind return buttons */
        listEl.querySelectorAll('.return-submission').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var subId = btn.dataset.id;
                var card = btn.closest('.submission-review-card');
                var feedbackInput = card.querySelector('.feedback-input');
                var feedback = feedbackInput ? feedbackInput.value.trim() : '';
                if (!feedback) {
                    window.CHLUI.toast(t('يرجى إدخال ملاحظات قبل إعادة التسليم', 'Please enter feedback before returning'), 'warning', '⚠️');
                    return;
                }
                btn.disabled = true;
                btn.textContent = t('جاري الإرسال...', 'Sending...');
                try {
                    ED.setActor(user);
                    ED.returnSubmission(subId, feedback);
                    window.CHLUI.toast(t('تمت إعادة التسليم بنجاح!', 'Submission returned successfully!'), 'success', '✅');
                    renderReviewSubmissions();
                } catch (e) {
                    btn.disabled = false;
                    btn.textContent = t('إعادة للطالب', 'Return to Student');
                    window.CHLUI.toast(e.message || t('فشل إعادة التسليم', 'Failed to return submission'), 'danger', '⚠️');
                }
            });
        });
    }

    /* ---- Student Assignment List Rendering ---- */
    function renderStudentAssignments() {
        var user = Auth.currentUser();
        if (!user || user.role !== 'student') return;

        var filter = document.getElementById('studentAsgFilter');
        var listEl = document.getElementById('studentAssignmentList');
        if (!listEl) return;

        var filterVal = filter ? filter.value : 'all';
        var myAssignments = ED.listAssignments();
        
        var filtered = myAssignments.filter(function (a) {
            var done = alreadySubmitted(a.id, user.id);
            var sub = ED.listSubmissions().find(function (s) { return s.assignmentId === a.id && s.studentId === user.id; });
            var status = done ? (sub && sub.status === 'returned' ? 'returned' : 'submitted') : 'pending';
            if (filterVal === 'all') return true;
            return status === filterVal;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = '<div class="empty-state"><div class="icon">📝</div><p>' + t('لا توجد واجبات مطابقة للتصفية', 'No assignments match the filter') + '</p></div>';
            return;
        }

        var html = '<div class="assignment-list">';
        filtered.forEach(function (a) {
            var ti = typeInfo(a.type);
            var cls = ED.getClass(a.classId);
            var done = alreadySubmitted(a.id, user.id);
            var sub = ED.listSubmissions().find(function (s) { return s.assignmentId === a.id && s.studentId === user.id; });
            var status = done ? (sub && sub.status === 'returned' ? 'returned' : 'submitted') : 'pending';
            var statusLabel = status === 'pending' ? '<span class="tag tag-orange">' + t('قيد الانتظار', 'Pending') + '</span>' :
                status === 'submitted' ? '<span class="tag tag-blue">' + t('مسلمة', 'Submitted') + '</span>' :
                '<span class="tag tag-green">' + t('مُعادة', 'Returned') + '</span>';
            var href = a.type === 'lab' ? 'lab.html?exp=' + encodeURIComponent(a.target) + '&asg=' + a.id :
                a.type === 'lesson' ? 'lessons.html?lesson=' + (a.target || 1) + '&asg=' + a.id : 'quiz.html?asg=' + a.id;
            var dueOver = a.dueDate && a.dueDate < Date.now() && !done;

            html += '<div class="assignment-card' + (done ? ' done' : '') + '">' +
                '<div class="assignment-icon">' + ti.icon + '</div>' +
                '<div class="assignment-main"><div class="assignment-title">' + esc(window.CHL.lang === 'en' && a.titleEn ? a.titleEn : a.title) + '</div>' +
                '<div class="assignment-meta"><span class="tag ' + ti.cls + '">' + (window.CHL.lang === 'en' ? ti.en : ti.ar) + '</span>' +
                '<span>🏫 ' + esc(cls ? (window.CHL.lang === 'en' && cls.nameEn ? cls.nameEn : cls.name) : '—') + '</span>' +
                '<span>' + (done ? statusLabel : (dueOver ? '🔴 ' + t('متأخر', 'Overdue') : '⏰ ' + fmtDate(a.dueDate))) + '</span></div>' +
                (a.description ? '<div class="assignment-desc">' + esc(window.CHL.lang === 'en' && a.descriptionEn ? a.descriptionEn : a.description) + '</div>' : '') +
                '</div>' +
                '<div class="assignment-actions">' +
                '<a class="btn btn-sm btn-purple" href="' + href + '">' + (done ? t('إعادة', 'Retry') : t('🚀 ابدأ', '🚀 Start')) + '</a>' +
                (done ? '' : '<button class="btn btn-sm btn-primary" data-act="submit-asg" data-id="' + a.id + '">' + t('✔ أنجزت', '✔ Done') + '</button>') +
                '</div></div>';
        });
        html += '</div>';
        listEl.innerHTML = html;
    }

    /* ---- Student Submission History Rendering ---- */
    function renderStudentSubmissions() {
        var user = Auth.currentUser();
        if (!user || user.role !== 'student') return;

        var filter = document.getElementById('studentSubFilter');
        var listEl = document.getElementById('studentSubmissionList');
        if (!listEl) return;

        var filterVal = filter ? filter.value : 'all';
        var mySubmissions = [];
        try {
            mySubmissions = ED.submissionsForStudent(user.id);
        } catch (e) {
            mySubmissions = [];
        }

        var filtered = mySubmissions.filter(function (s) {
            if (filterVal === 'all') return true;
            return s.status === filterVal;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = '<div class="empty-state"><div class="icon">📋</div><p>' + t('لا توجد تسليمات مطابقة للتصفية', 'No submissions match the filter') + '</p></div>';
            return;
        }

        var html = '<div class="submission-history-list">';
        filtered.forEach(function (sub) {
            var asg = ED.getAssignment(sub.assignmentId);
            var cls = asg ? ED.getClass(asg.classId) : null;
            var ti = asg ? typeInfo(asg.type) : { icon: '📝', ar: 'واجب', en: 'Assignment', cls: 'tag-blue' };
            var statusBadge = sub.status === 'returned' ? '<span class="tag tag-green">' + t('مُعاد', 'Returned') + '</span>' : '<span class="tag tag-blue">' + t('مسلم', 'Submitted') + '</span>';
            var asgTitle = asg ? (window.CHL.lang === 'en' && asg.titleEn ? asg.titleEn : asg.title) : '—';
            var clsName = cls ? (window.CHL.lang === 'en' && cls.nameEn ? cls.nameEn : cls.name) : '—';
            
            html += '<div class="submission-history-card">' +
                '<div class="history-card-header">' +
                '<div class="history-assignment"><span class="icon">' + ti.icon + '</span><span class="title">' + esc(asgTitle) + '</span></div>' +
                '<div class="history-meta"><span>🏫 ' + esc(clsName) + '</span>' + statusBadge + '</div>' +
                '</div>' +
                '<div class="history-dates"><span>📅 ' + t('تاريخ التسليم', 'Submitted') + ': ' + fmtDate(sub.submittedAt) + '</span>' +
                (sub.returnedAt ? '<span>📤 ' + t('تاريخ المراجعة', 'Reviewed') + ': ' + fmtDate(sub.returnedAt) + '</span>' : '') + '</div>' +
                '<div class="history-result">' +
                (sub.result && sub.result.score !== undefined ? '<div class="score">' + t('النتيجة', 'Score') + ': ' + esc(sub.result.score) + '/' + esc(sub.result.total || 10) + '</div>' : '') +
                (sub.result && sub.result.lesson ? '<div class="lesson">' + t('الدرس', 'Lesson') + ': ' + esc(sub.result.lesson) + '</div>' : '') +
                (sub.result && sub.result.experiment ? '<div class="experiment">' + t('التجربة', 'Experiment') + ': ' + esc(expTitle(sub.result.experiment)) + '</div>' : '') +
                '</div>' +
                (sub.feedback ? '<div class="feedback-display"><strong>' + t('ملاحظات المعلم:', "Teacher's feedback:") + '</strong> ' + esc(sub.feedback) + '</div>' : '') +
                '</div>';
        });
        html += '</div>';
        listEl.innerHTML = html;
    }

    function fillAsgTarget() {
        var type = document.getElementById('asgType').value;
        var sel = document.getElementById('asgTarget');
        var opts = [];
        if (type === 'lab') {
            Object.keys(experimentTitles).forEach(function (k) {
                var e = experimentTitles[k];
                opts.push('<option value="' + k + '">' + (window.CHL.lang === 'en' ? e.en : e.ar) + '</option>');
            });
        } else if (type === 'lesson') {
            for (var i = 1; i <= 6; i++) opts.push('<option value="' + i + '">' + t('الدرس ' + i, 'Lesson ' + i) + '</option>');
        } else {
            opts.push('<option value="default">' + t('اختبار كيمياء عام', 'General chemistry quiz') + '</option>');
        }
        sel.innerHTML = opts.join('');
    }
    function openAsgModal() {
        fillAsgTarget();
        window.CHLUI.openModal('assignmentModal');
    }

    document.addEventListener('DOMContentLoaded', function () {
        if (document.getElementById('dashRoot')) render();
    });
})();
