const DB_KEY = 'mars_space_academy_v1';

const defaultData = () => ({
  users: [
    {id:'admin', username:'admin', password:'Mars@2026', name:'Platforma administratori', role:'admin'},
    {id:'t1', username:'ustoz01', password:'Ustoz@101', name:'Azizbek Karimov', role:'teacher'},
    {id:'t2', username:'ustoz02', password:'Ustoz@202', name:'Madina Sobirova', role:'teacher'},

    ...Array.from({length:20},(_,i)=>({
      id:'s'+(i+1),
      username:'student'+String(i+1).padStart(2,'0'),
      password:'Mars'+(1001+i),
      name:[
        'Ali Valiyev','Madina Akramova','Jasur Qodirov',
        'Malika Rustamova','Sardor Islomov','Zarina Karimova',
        'Bekzod Aliyev','Shahnoza Xasanova','Diyor Rahimov',
        'Sevara Tursunova','Azizbek Yo‘ldoshev','Nilufar Oripova',
        'Asadbek Umarov','Mubina Soliyeva','Kamron Ergashev',
        'Laylo Ahmedova','Farrux Abdullayev','Muslima Nazarova',
        'Temur Sobirov','Gulnoza Karimova'
      ][i],
      role:'student',
      groupId:i<10?'g1':'g2'
    }))
  ],

  groups: [
    {id:'g1', name:'Mars-1', teacherId:'t1', course:'Frontend dasturlash'},
    {id:'g2', name:'Mars-2', teacherId:'t2', course:'Python dasturlash'}
  ],

  courses: [
    {
      id:'c1',
      title:'Frontend dasturlash',
      icon:'💻',
      description:'HTML, CSS va JavaScript asoslari',
      level:'Boshlang‘ich',
      lessonUrl:'https://www.youtube.com/results?search_query=html+css+javascript+darslari'
    },
    {
      id:'c2',
      title:'Python dasturlash',
      icon:'🐍',
      description:'Python bilan dasturlashni o‘rganing',
      level:'Boshlang‘ich',
      lessonUrl:'https://www.youtube.com/results?search_query=python+darslari'
    },
    {
      id:'c3',
      title:'Robototexnika',
      icon:'🤖',
      description:'Robotlar va elektronika olami',
      level:'O‘rta',
      lessonUrl:'https://www.youtube.com/results?search_query=robototexnika+darslari'
    }
  ],

  attendance: [],
  homeworks: [],
  submissions: []
});

let db = loadDB();
let currentUser = null;
let activePage = 'dashboard';

function loadDB() {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY)) || defaultData();
  } catch(e) {
    return defaultData();
  }
}

function saveDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function esc(s='') {
  return String(s).replace(/[&<>"']/g,c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2500);
}

function userById(id) {
  return db.users.find(u=>u.id===id);
}

function groupById(id) {
  return db.groups.find(g=>g.id===id);
}

// LOGIN
function login(e) {
  e.preventDefault();

  const u = document.getElementById('loginUsername').value.trim();
  const p = document.getElementById('loginPassword').value;

  const found = db.users.find(x=>x.username===u && x.password===p);

  if(!found) {
    document.getElementById('loginError').textContent =
      'Login yoki parol noto‘g‘ri.';
    return;
  }

  currentUser = found;

  document.getElementById('loginScreen').classList.add('hidden');
  document.getElementById('appScreen').classList.remove('hidden');

  setupShell();
  renderPage('dashboard');
}

document.getElementById('loginForm').addEventListener('submit',login);

document.getElementById('togglePassword').onclick = () => {
  const p = document.getElementById('loginPassword');

  p.type = p.type==='password' ? 'text' : 'password';

  document.getElementById('togglePassword').textContent =
    p.type==='password' ? 'Ko‘rish' : 'Yashirish';
};

document.getElementById('logoutBtn').onclick = () => {
  currentUser = null;

  document.getElementById('appScreen').classList.add('hidden');
  document.getElementById('loginScreen').classList.remove('hidden');
  document.getElementById('loginForm').reset();
};

// FOYDALANUVCHI ROLI
function roleName(r) {
  return {
    admin:'Administrator',
    teacher:'Ustoz',
    student:'O‘quvchi'
  }[r];
}

// MENYU
function setupShell() {
  document.getElementById('sideName').textContent = currentUser.name;
  document.getElementById('sideRole').textContent = roleName(currentUser.role);
  document.getElementById('sideAvatar').textContent = currentUser.name[0];
  document.getElementById('topAvatar').textContent = currentUser.name[0];

  const menus = {
    admin: [
      ['dashboard','▦','Dashboard'],
      ['teachers','♙','Ustozlar'],
      ['students','♧','O‘quvchilar'],
      ['groups','▤','Guruhlar'],
      ['courses','◈','Kurslar'],
      ['attendance','✓','Davomat'],
      ['homeworks','✎','Uyga vazifalar']
    ],

    teacher: [
      ['dashboard','▦','Dashboard'],
      ['mygroups','▤','Guruhlarim'],
      ['students','♧','O‘quvchilar'],
      ['attendance','✓','Davomat'],
      ['homeworks','✎','Uyga vazifalar']
    ],

    student: [
      ['dashboard','▦','Dashboard'],
      ['courses','◈','Kurslar'],
      ['myhomeworks','✎','Uyga vazifalar'],
      ['lessons','▶','Onlayn darslar']
    ]
  };

  document.getElementById('sideNav').innerHTML =
    menus[currentUser.role].map(([id,ic,label])=>`
      <button class="nav-btn ${activePage===id?'active':''}" data-page="${id}">
        <span class="nav-icon">${ic}</span>${label}
      </button>
    `).join('');

  document.querySelectorAll('.nav-btn').forEach(b=>{
    b.onclick = ()=>renderPage(b.dataset.page);
  });
}

// SAHIFALARNI OCHISH
function renderPage(page) {
  activePage = page;
  setupShell();

  const titles = {
    dashboard:'Dashboard',
    teachers:'Ustozlarni boshqarish',
    students:'O‘quvchilar',
    groups:'Guruhlarni boshqarish',
    courses:'Kurslar',
    attendance:'Davomat',
    homeworks:'Uyga vazifalar',
    mygroups:'Mening guruhlarim',
    myhomeworks:'Mening vazifalarim',
    lessons:'Onlayn darslar'
  };

  document.getElementById('pageTitle').textContent =
    titles[page] || 'Dashboard';

  document.getElementById('pageEyebrow').textContent =
    roleName(currentUser.role).toUpperCase()+' PANELI';

  const c = document.getElementById('content');

  const fn = {
    dashboard:dashboardPage,
    teachers:teachersPage,
    students:studentsPage,
    groups:groupsPage,
    courses:coursesPage,
    attendance:attendancePage,
    homeworks:homeworksPage,
    mygroups:myGroupsPage,
    myhomeworks:myHomeworksPage,
    lessons:lessonsPage
  };

  c.innerHTML = (fn[page] || dashboardPage)();

  wirePage();
}

function stat(label,value,sub,icon) {
  return `
    <div class="stat-card">
      <small>${icon} ${label}</small>
      <strong>${value}</strong>
      <span>${sub}</span>
    </div>
  `;
}

function welcome() {
  return `
    <section class="welcome">
      <div>
        <p class="eyebrow">
          XUSH KELIBSIZ, ${esc(currentUser.name.toUpperCase())}
        </p>
        <h3>Bugun yangi bilimlar sari olg‘a! ✦</h3>
        <p>Har bir kichik qadam — katta natijaning boshlanishi.</p>
      </div>
      <div class="welcome-art">🪐</div>
    </section>
  `;
}

// DASHBOARD
function dashboardPage() {
  let totalS = db.users.filter(u=>u.role==='student').length;
  let totalT = db.users.filter(u=>u.role==='teacher').length;

  let groupIds = currentUser.role==='teacher'
    ? db.groups.filter(g=>g.teacherId===currentUser.id).map(g=>g.id)
    : [currentUser.groupId];

  let sCount = currentUser.role==='student'
    ? 1
    : db.users.filter(u=>u.role==='student'&&groupIds.includes(u.groupId)).length;

  let hws = currentUser.role==='student'
    ? db.homeworks.filter(h=>groupIds.includes(h.groupId)).length
    : db.homeworks.length;

  let stats = currentUser.role==='admin'
    ? [
      stat('O‘quvchilar',totalS,'Platformadagi jami o‘quvchilar','♧'),
      stat('Ustozlar',totalT,'Faol ustozlar','♙'),
      stat('Guruhlar',db.groups.length,'Yaratilgan guruhlar','▤'),
      stat('Kurslar',db.courses.length,'Ta’lim yo‘nalishlari','◈')
    ]
    : currentUser.role==='teacher'
    ? [
      stat('Guruhlarim',groupIds.length,'Biriktirilgan guruhlar','▤'),
      stat('O‘quvchilar',sCount,'Guruhlarimdagi o‘quvchilar','♧'),
      stat('Vazifalar',hws,'Berilgan vazifalar','✎'),
      stat('Davomat',db.attendance.filter(a=>groupIds.includes(a.groupId)).length,'Davomat qaydlari','✓')
    ]
    : [
      stat('Mening guruhim',groupById(currentUser.groupId)?.name||'—','Biriktirilgan guruh','▤'),
      stat('Kurslar',db.courses.length,'O‘rganish mumkin','◈'),
      stat('Vazifalar',db.homeworks.filter(h=>h.groupId===currentUser.groupId).length,'Menga berilgan','✎'),
      stat('Topshirilgan',db.submissions.filter(s=>s.studentId===currentUser.id).length,'Yuborilgan javoblar','✓')
    ];

  return `
    ${welcome()}

    <div class="stats">${stats.join('')}</div>

    <div class="grid-two">
      <section class="panel">
        <div class="panel-head">
          <div>
            <h3>So‘nggi faollik</h3>
            <p>Platformadagi yangiliklar</p>
          </div>
          <span class="pill green">LIVE</span>
        </div>

        ${
          currentUser.role==='student'
          ? `
            <div class="notice">
              📚 Kurslaringizni oching va yangi darslarni o‘rganishni boshlang.
            </div>
            <button class="action-btn" data-go="courses">
              Kurslarni ko‘rish →
            </button>
          `
          : `
            <div class="notice">
              🚀 Mars Space platformasida ta’lim jarayoni davom etmoqda.
              Kerakli bo‘limni chap menyudan tanlang.
            </div>
            <p class="small-muted">Oxirgi yangilanish: bugun</p>
          `
        }
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <h3>Tezkor ma’lumot</h3>
            <p>Sizning profilingiz</p>
          </div>
        </div>

        <p class="small-muted">Ism: <b>${esc(currentUser.name)}</b></p>
        <p class="small-muted">Login: <b>${esc(currentUser.username)}</b></p>
        <p class="small-muted">Rol: <b>${roleName(currentUser.role)}</b></p>

        ${
          currentUser.role==='student'
          ? `<p class="small-muted">Guruh:
              <b>${esc(groupById(currentUser.groupId)?.name||'Guruh biriktirilmagan')}</b>
            </p>`
          : ''
        }
      </section>
    </div>
  `;
}

// USTOZLAR
function teachersPage() {
  const ts = db.users.filter(u=>u.role==='teacher');

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Ustozlar ro‘yxati</h3>
          <p>Yangi ustoz qo‘shish va ularning guruhlarini ko‘rish</p>
        </div>
        <button class="primary-btn compact" id="addTeacher">
          + Ustoz qo‘shish
        </button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ism</th>
              <th>Login</th>
              <th>Guruhlar</th>
              <th>Amal</th>
            </tr>
          </thead>

          <tbody>
            ${
              ts.map(t=>`
                <tr>
                  <td>${esc(t.name)}</td>
                  <td>${esc(t.username)}</td>
                  <td>${db.groups.filter(g=>g.teacherId===t.id).length}</td>
                  <td>
                    <button class="action-btn" data-credentials="${t.id}">
                      Kirish ma’lumoti
                    </button>
                  </td>
                </tr>
              `).join('')
              || '<tr><td colspan="4" class="empty">Ustozlar mavjud emas</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </div>
  `;
}

// O‘QUVCHILAR
function studentsPage() {
  let list = db.users.filter(u=>u.role==='student');

  if(currentUser.role==='teacher') {
    const ids = db.groups
      .filter(g=>g.teacherId===currentUser.id)
      .map(g=>g.id);

    list = list.filter(s=>ids.includes(s.groupId));
  }

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>
            ${currentUser.role==='admin'?'Barcha o‘quvchilar':'Guruhlarimdagi o‘quvchilar'}
          </h3>
          <p>Jami ${list.length} nafar o‘quvchi</p>
        </div>

        ${
          currentUser.role==='admin'
          ? '<button class="primary-btn compact" id="addStudent">+ O‘quvchi qo‘shish</button>'
          : ''
        }
      </div>

      <div class="toolbar">
        <input class="field" id="studentSearch" placeholder="O‘quvchini qidirish...">

        <select class="select-field" id="groupFilter">
          <option value="">Barcha guruhlar</option>
          ${
            db.groups.map(g=>`
              <option value="${g.id}">${esc(g.name)}</option>
            `).join('')
          }
        </select>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>O‘quvchi</th>
              <th>Login</th>
              <th>Guruh</th>
              <th>Holat</th>
            </tr>
          </thead>

          <tbody id="studentRows">${studentRows(list)}</tbody>
        </table>
      </div>
    </div>
  `;
}

function studentRows(list) {
  return list.map(s=>`
    <tr data-name="${esc(s.name.toLowerCase())}" data-group="${s.groupId||''}">
      <td>${esc(s.name)}</td>
      <td>${esc(s.username)}</td>
      <td>${esc(groupById(s.groupId)?.name||'Biriktirilmagan')}</td>
      <td><span class="pill green">Faol</span></td>
    </tr>
  `).join('')
  || '<tr><td colspan="4" class="empty">O‘quvchilar topilmadi</td></tr>';
}

// GURUHLAR
function groupsPage() {
  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Barcha guruhlar</h3>
          <p>Guruh yarating va ustoz biriktiring</p>
        </div>

        <button class="primary-btn compact" id="addGroup">
          + Guruh yaratish
        </button>
      </div>

      <div class="course-grid">
        ${
          db.groups.map(g=>`
            <div class="course-card">
              <div class="course-icon">🪐</div>
              <h4>${esc(g.name)}</h4>
              <p>${esc(g.course||'Kurs belgilanmagan')}</p>
              <p>Ustoz: ${esc(userById(g.teacherId)?.name||'Biriktirilmagan')}</p>
              <p>
                O‘quvchilar:
                ${db.users.filter(u=>u.role==='student'&&u.groupId===g.id).length}
                nafar
              </p>
            </div>
          `).join('')
          || '<div class="empty">Hozircha guruh yo‘q</div>'
        }
      </div>
    </div>
  `;
}

// KURSLAR
function coursesPage() {
  return `
    <div class="panel-head">
      <div>
        <h3>Ta’lim yo‘nalishlari</h3>
        <p>O‘zingizga kerakli kursni tanlang</p>
      </div>
    </div>

    <div class="course-grid">
      ${
        db.courses.map(c=>`
          <article class="course-card">
            <div class="course-icon">${c.icon}</div>
            <h4>${esc(c.title)}</h4>
            <p>${esc(c.description)}</p>
            <span class="pill">${esc(c.level)}</span>
            <div style="margin-top:15px">
              <button class="action-btn" data-course="${c.id}">
                Kursni ochish ↗
              </button>
            </div>
          </article>
        `).join('')
      }
    </div>
  `;
}

// USTOZ GURUHLARI
function myGroupsPage() {
  const groups = db.groups.filter(g=>g.teacherId===currentUser.id);

  return `
    <div class="course-grid">
      ${
        groups.map(g=>`
          <article class="course-card">
            <div class="course-icon">🛰️</div>
            <h4>${esc(g.name)}</h4>
            <p>${esc(g.course)}</p>
            <p>
              ${db.users.filter(u=>u.role==='student'&&u.groupId===g.id).length}
              nafar o‘quvchi
            </p>
            <button class="action-btn" data-group-students="${g.id}">
              O‘quvchilarni ko‘rish →
            </button>
          </article>
        `).join('')
        || '<div class="panel empty">Sizga hali guruh biriktirilmagan.</div>'
      }
    </div>
  `;
}

// DAVOMAT
function attendancePage() {
  let groups = currentUser.role==='admin'
    ? db.groups
    : db.groups.filter(g=>g.teacherId===currentUser.id);

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Davomatni belgilash</h3>
          <p>Guruh va sanani tanlab, o‘quvchilar holatini belgilang</p>
        </div>
      </div>

      <div class="toolbar">
        <select class="select-field" id="attGroup">
          ${
            groups.map(g=>`
              <option value="${g.id}">${esc(g.name)}</option>
            `).join('')
          }
        </select>

        <input class="field" type="date" id="attDate"
          value="${new Date().toISOString().slice(0,10)}">

        <button class="primary-btn compact" id="loadAttendance">
          Ro‘yxatni ochish
        </button>
      </div>

      <div id="attendanceList" class="empty">
        Guruhni tanlang va ro‘yxatni oching.
      </div>
    </div>
  `;
}

// UYGA VAZIFALAR
function homeworksPage() {
  let groups = currentUser.role==='admin'
    ? db.groups
    : db.groups.filter(g=>g.teacherId===currentUser.id);

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Uyga vazifalar</h3>
          <p>O‘quvchilarga yangi topshiriq bering</p>
        </div>

        <button class="primary-btn compact" id="addHomework">
          + Vazifa berish
        </button>
      </div>

      ${
        db.homeworks
          .filter(h=>groups.some(g=>g.id===h.groupId))
          .map(h=>`
            <div class="homework-card">
              <h4>${esc(h.title)}</h4>
              <p>${esc(h.description)}</p>

              <div class="hw-foot">
                <span class="pill">
                  ${esc(groupById(h.groupId)?.name||'')}
                </span>
                <span class="small-muted">
                  Muddat: ${esc(h.due||'Belgilanmagan')}
                </span>
              </div>
            </div>
          `).join('')
        || '<div class="empty">Hozircha vazifalar yo‘q.</div>'
      }
    </div>
  `;
}

// O‘QUVCHI UYGA VAZIFALARI
function myHomeworksPage() {
  let list = db.homeworks.filter(h=>h.groupId===currentUser.groupId);

  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Menga berilgan vazifalar</h3>
          <p>Topshiriqni bajaring va javobingizni yuboring</p>
        </div>
      </div>

      ${
        list.map(h=>{
          let done = db.submissions.find(
            s=>s.homeworkId===h.id && s.studentId===currentUser.id
          );

          return `
            <div class="homework-card">
              <h4>${esc(h.title)}</h4>
              <p>${esc(h.description)}</p>

              <div class="hw-foot">
                <span class="small-muted">
                  Muddat: ${esc(h.due||'Belgilanmagan')}
                </span>

                ${
                  done
                  ? '<span class="pill green">Topshirilgan</span>'
                  : `<button class="action-btn" data-submit-hw="${h.id}">Javob yuborish</button>`
                }
              </div>

              ${
                done
                ? `<p class="small-muted">Javobingiz: ${esc(done.answer)}</p>`
                : ''
              }
            </div>
          `;
        }).join('')
        || '<div class="empty">Sizga hali uyga vazifa berilmagan.</div>'
      }
    </div>
  `;
}

// ONLAYN DARSLAR
function lessonsPage() {
  return `
    <div class="panel">
      <div class="panel-head">
        <div>
          <h3>Onlayn darslar</h3>
          <p>Kursni tanlab, video darslarni tomosha qiling</p>
        </div>
      </div>

      <div class="course-grid">
        ${
          db.courses.map(c=>`
            <article class="course-card">
              <div class="course-icon">▶️</div>
              <h4>${esc(c.title)}</h4>
              <p>${esc(c.description)}</p>
              <a class="link" href="${esc(c.lessonUrl)}" target="_blank" rel="noopener">
                Darslarni ko‘rish ↗
              </a>
            </article>
          `).join('')
        }
      </div>

      <p class="small-muted" style="margin-top:15px">
        Eslatma: hozircha kurslar tashqi video darslar qidiruviga bog‘langan.
        Admin o‘z dars havolalarini keyinchalik tahrirlashi mumkin.
      </p>
    </div>
  `;
}

// TUGMALARNI ISHLATISH
function wirePage() {
  document.querySelectorAll('[data-go]').forEach(b=>{
    b.onclick = ()=>renderPage(b.dataset.go);
  });

  const add = (id,fn)=>{
    const el = document.getElementById(id);
    if(el) el.onclick = fn;
  };

  add('addTeacher',()=>openTeacherModal());
  add('addStudent',()=>openStudentModal());
  add('addGroup',()=>openGroupModal());
  add('addHomework',()=>openHomeworkModal());
  add('loadAttendance',loadAttendance);

  const search = document.getElementById('studentSearch');
  if(search) search.oninput = filterStudents;

  const gf = document.getElementById('groupFilter');
  if(gf) gf.onchange = filterStudents;

  document.querySelectorAll('[data-credentials]').forEach(b=>{
    b.onclick = ()=>{
      let u = userById(b.dataset.credentials);

      modal(
        'Ustoz kirish ma’lumoti',
        `<p><b>Login:</b> ${esc(u.username)}</p>
         <p><b>Parol:</b> ${esc(u.password)}</p>`
      );
    };
  });

  document.querySelectorAll('[data-course]').forEach(b=>{
    b.onclick = ()=>{
      let c = db.courses.find(x=>x.id===b.dataset.course);

      modal(
        c.title,
        `<p>${esc(c.description)}</p>
         <p>Daraja: ${esc(c.level)}</p>
         <a class="link" href="${esc(c.lessonUrl)}" target="_blank">
           Darslarni boshlash ↗
         </a>`
      );
    };
  });

  document.querySelectorAll('[data-group-students]').forEach(b=>{
    b.onclick = ()=>{
      let g = b.dataset.group;

      renderPage('students');

      setTimeout(()=>{
        let f = document.getElementById('groupFilter');

        if(f) {
          f.value = g;
          filterStudents();
        }
      },0);
    };
  });

  document.querySelectorAll('[data-submit-hw]').forEach(b=>{
    b.onclick = ()=>openSubmissionModal(b.dataset.submitHw);
  });
}

// O‘QUVCHILARNI QIDIRISH
function filterStudents() {
  let q = (document.getElementById('studentSearch')?.value||'').toLowerCase();
  let g = document.getElementById('groupFilter')?.value||'';

  document.querySelectorAll('#studentRows tr[data-name]').forEach(r=>{
    r.style.display =
      (r.dataset.name.includes(q)&&(!g||r.dataset.group===g))
      ? ''
      : 'none';
  });
}

// MODAL OYNA
function modal(title,body,actions='') {
  const wrap = document.createElement('div');

  wrap.className = 'modal-backdrop';

  wrap.innerHTML = `
    <div class="modal">
      <h3>${title}</h3>
      ${body}

      <div class="modal-actions">
        ${actions}
        <button class="secondary-btn" data-close>Yopish</button>
      </div>
    </div>
  `;

  document.body.appendChild(wrap);

  wrap.querySelector('[data-close]').onclick = ()=>wrap.remove();

  wrap.onclick = e=>{
    if(e.target===wrap) wrap.remove();
  };

  return wrap;
}

// USTOZ QO‘SHISH
function openTeacherModal() {
  const m = modal(
    'Yangi ustoz qo‘shish',

    `
      <div class="form-grid">
        <div class="form-group full-span">
          <label>F.I.Sh.</label>
          <input class="field" id="tName" placeholder="Ustoz ismi">
        </div>

        <div class="form-group">
          <label>Login</label>
          <input class="field" id="tUser" placeholder="masalan: ustoz03">
        </div>

        <div class="form-group">
          <label>Parol</label>
          <input class="field" id="tPass" placeholder="Maxsus parol">
        </div>
      </div>
    `,

    '<button class="primary-btn compact" id="saveTeacher">Saqlash</button>'
  );

  m.querySelector('#saveTeacher').onclick = ()=>{
    let name = m.querySelector('#tName').value.trim();
    let username = m.querySelector('#tUser').value.trim();
    let password = m.querySelector('#tPass').value.trim();

    if(!name||!username||!password)
      return toast('Barcha maydonlarni to‘ldiring');

    if(db.users.some(u=>u.username===username))
      return toast('Bu login band');

    db.users.push({
      id:'t'+Date.now(),
      name,
      username,
      password,
      role:'teacher'
    });

    saveDB();
    m.remove();
    renderPage('teachers');
    toast('Ustoz qo‘shildi');
  };
}

// O‘QUVCHI QO‘SHISH
function openStudentModal() {
  const m = modal(
    'Yangi o‘quvchi qo‘shish',

    `
      <div class="form-grid">
        <div class="form-group full-span">
          <label>F.I.Sh.</label>
          <input class="field" id="sName">
        </div>

        <div class="form-group">
          <label>Login</label>
          <input class="field" id="sUser">
        </div>

        <div class="form-group">
          <label>Parol</label>
          <input class="field" id="sPass">
        </div>

        <div class="form-group full-span">
          <label>Guruh</label>
          <select class="select-field" id="sGroup">
            ${
              db.groups.map(g=>`
                <option value="${g.id}">${esc(g.name)}</option>
              `).join('')
            }
          </select>
        </div>
      </div>
    `,

    '<button class="primary-btn compact" id="saveStudent">Saqlash</button>'
  );

  m.querySelector('#saveStudent').onclick = ()=>{
    let name = m.querySelector('#sName').value.trim();
    let username = m.querySelector('#sUser').value.trim();
    let password = m.querySelector('#sPass').value.trim();

    if(!name||!username||!password)
      return toast('Barcha maydonlarni to‘ldiring');

    if(db.users.some(u=>u.username===username))
      return toast('Bu login band');

    db.users.push({
      id:'s'+Date.now(),
      name,
      username,
      password,
      role:'student',
      groupId:m.querySelector('#sGroup').value
    });

    saveDB();
    m.remove();
    renderPage('students');
    toast('O‘quvchi qo‘shildi');
  };
}

// YANGI GURUH YARATISH
function openGroupModal() {
  const teachers = db.users.filter(u=>u.role==='teacher');

  const m = modal(
    'Yangi guruh yaratish',

    `
      <div class="form-grid">
        <div class="form-group full-span">
          <label>Guruh nomi</label>
          <input class="field" id="gName" placeholder="Mars-3">
        </div>

        <div class="form-group full-span">
          <label>Kurs</label>
          <select class="select-field" id="gCourse">
            ${
              db.courses.map(c=>`
                <option>${esc(c.title)}</option>
              `).join('')
            }
          </select>
        </div>

        <div class="form-group full-span">
          <label>Ustoz biriktirish</label>
          <select class="select-field" id="gTeacher">
            <option value="">Ustoz tanlanmagan</option>
            ${
              teachers.map(t=>`
                <option value="${t.id}">${esc(t.name)}</option>
              `).join('')
            }
          </select>
        </div>
      </div>
    `,

    '<button class="primary-btn compact" id="saveGroup">Yaratish</button>'
  );

  m.querySelector('#saveGroup').onclick = ()=>{
    let name = m.querySelector('#gName').value.trim();

    if(!name)
      return toast('Guruh nomini kiriting');

    db.groups.push({
      id:'g'+Date.now(),
      name,
      course:m.querySelector('#gCourse').value,
      teacherId:m.querySelector('#gTeacher').value
    });

    saveDB();
    m.remove();
    renderPage('groups');
    toast('Guruh yaratildi');
  };
}

// UYGA VAZIFA BERISH
function openHomeworkModal() {
  const groups = currentUser.role==='admin'
    ? db.groups
    : db.groups.filter(g=>g.teacherId===currentUser.id);

  const m = modal(
    'Uyga vazifa berish',

    `
      <div class="form-grid">
        <div class="form-group full-span">
          <label>Vazifa nomi</label>
          <input class="field" id="hTitle"
            placeholder="Masalan: HTML sahifa yaratish">
        </div>

        <div class="form-group full-span">
          <label>Topshiriq tavsifi</label>
          <textarea class="text-field" id="hDesc"
            placeholder="O‘quvchi nima qilishi kerak?"></textarea>
        </div>

        <div class="form-group">
          <label>Guruh</label>
          <select class="select-field" id="hGroup">
            ${
              groups.map(g=>`
                <option value="${g.id}">${esc(g.name)}</option>
              `).join('')
            }
          </select>
        </div>

        <div class="form-group">
          <label>Topshirish muddati</label>
          <input class="field" type="date" id="hDue">
        </div>
      </div>
    `,

    '<button class="primary-btn compact" id="saveHomework">Vazifani yuborish</button>'
  );

  m.querySelector('#saveHomework').onclick = ()=>{
    let title = m.querySelector('#hTitle').value.trim();
    let description = m.querySelector('#hDesc').value.trim();

    if(!title||!description||!groups.length)
      return toast('Maydonlarni to‘ldiring');

    db.homeworks.unshift({
      id:'h'+Date.now(),
      title,
      description,
      groupId:m.querySelector('#hGroup').value,
      due:m.querySelector('#hDue').value,
      teacherId:currentUser.id
    });

    saveDB();
    m.remove();
    renderPage('homeworks');
    toast('Uyga vazifa yuborildi');
  };
}

// DAVOMAT RO‘YXATINI OCHISH
function loadAttendance() {
  const gid = document.getElementById('attGroup').value;
  const date = document.getElementById('attDate').value;

  const students = db.users.filter(
    u=>u.role==='student'&&u.groupId===gid
  );

  const existing = db.attendance.filter(
    a=>a.groupId===gid&&a.date===date
  );

  const box = document.getElementById('attendanceList');

  box.className = '';

  box.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>O‘quvchi</th>
            <th>Davomat holati</th>
          </tr>
        </thead>

        <tbody>
          ${
            students.map(s=>{
              let old = existing.find(a=>a.studentId===s.id);

              return `
                <tr>
                  <td>${esc(s.name)}</td>
                  <td>
                    <select class="attendance-select"
                      data-att-student="${s.id}">

                      <option value="Keldi"
                        ${old?.status==='Keldi'?'selected':''}>
                        Keldi
                      </option>

                      <option value="Kelmadi"
                        ${old?.status==='Kelmadi'?'selected':''}>
                        Kelmadi
                      </option>

                      <option value="Kechikdi"
                        ${old?.status==='Kechikdi'?'selected':''}>
                        Kechikdi
                      </option>

                    </select>
                  </td>
                </tr>
              `;
            }).join('')
          }
        </tbody>
      </table>
    </div>

    <div class="submit-row">
      <button class="primary-btn compact" id="saveAttendance">
        Davomatni saqlash
      </button>
    </div>
  `;

  document.getElementById('saveAttendance').onclick = ()=>{
    document.querySelectorAll('[data-att-student]').forEach(sel=>{
      db.attendance = db.attendance.filter(a=>!(
        a.studentId===sel.dataset.attStudent &&
        a.groupId===gid &&
        a.date===date
      ));

      db.attendance.push({
        studentId:sel.dataset.attStudent,
        groupId:gid,
        date,
        status:sel.value,
        teacherId:currentUser.id
      });
    });

    saveDB();
    toast('Davomat saqlandi');
  };
}

// O‘QUVCHI VAZIFASINI TOPSHIRISH
function openSubmissionModal(hwId) {
  const hw = db.homeworks.find(h=>h.id===hwId);

  const m = modal(
    'Uyga vazifani topshirish',

    `
      <p class="small-muted">${esc(hw.title)}</p>

      <div class="form-group">
        <label>Javobingiz / bajarilgan ish haqida</label>
        <textarea class="text-field" id="submissionAnswer"
          placeholder="Javobingizni shu yerga yozing..."></textarea>
      </div>
    `,

    '<button class="primary-btn compact" id="sendSubmission">Yuborish</button>'
  );

  m.querySelector('#sendSubmission').onclick = ()=>{
    let answer = m.querySelector('#submissionAnswer').value.trim();

    if(!answer)
      return toast('Javobingizni yozing');

    db.submissions.push({
      id:'sub'+Date.now(),
      homeworkId:hwId,
      studentId:currentUser.id,
      answer,
      date:new Date().toISOString()
    });

    saveDB();
    m.remove();
    renderPage('myhomeworks');
    toast('Vazifa topshirildi');
  };
}

// BIRINCHI ISHGA TUSHIRISHDA DEMO MA’LUMOTLARNI SAQLASH
if(!localStorage.getItem(DB_KEY)) {
  saveDB();
}