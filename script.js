
// Ma'lumotlar bazasi (localStorage dan foydalanish)
let students = JSON.parse(localStorage.getItem('students')) || [];
let grades = JSON.parse(localStorage.getItem('grades')) || [];
let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
let payments = JSON.parse(localStorage.getItem('payments')) || [];
let announcements = JSON.parse(localStorage.getItem('announcements')) || [];

// Admin va o'quvchi ma'lumotlari
const users = {
    admin: { id: 'admin123', password: 'admin123', type: 'admin', name: 'O\'qituvchi' },
    students: {}
};

// Joriy foydalanuvchi
let currentUser = null;

// Sahifa ko'rsatish funksiyalari
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
}

function showLogin() {
    showPage('loginPage');
}



// Login funksiyasi
function login(event) {
    event.preventDefault();
    
    const userId = document.getElementById('userId').value.trim();
    
    if (!userId) {
        alert('ID raqamini kiriting!');
        return;
    }
    
    // Admin tekshirish
    if (userId === users.admin.id) {
        currentUser = users.admin;
        showPage('adminPage');
        initializeAdmin();
        return;
    }
    
    // O'quvchi tekshirish
    const student = students.find(s => s.id === userId);
    if (student) {
        currentUser = { ...student, type: 'student' };
        showPage('studentPage');
        initializeStudent();
        return;
    }
    
    alert('Noto\'g\'ri ID raqam! Iltimos, to\'g\'ri ID raqamini kiriting.');
}

// Logout funksiyasi
function logout() {
    currentUser = null;
    showLogin();
    
    // Formalarni tozalash
    document.querySelectorAll('form').forEach(form => form.reset());
}

// Admin panelini ishga tushirish
function initializeAdmin() {
    updateStudentSelects();
    displayStudents();
    displayGrades();
    displayAttendance();
    displayPayments();
    displayAnnouncements();
    displayStatistics();
}

// O'quvchi panelini ishga tushirish
function initializeStudent() {
    document.getElementById('studentWelcome').textContent = `Xush kelibsiz, ${currentUser.name}!`;
    displayStudentGrades();
    displayStudentAttendance();
    displayStudentPayment();
    displayStudentAnnouncements();
}

// Admin tab'larni ko'rsatish
function showAdminTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName + 'Tab').classList.add('active');
    event.target.classList.add('active');
}

// O'quvchi tab'larni ko'rsatish
function showStudentTab(tabName) {
    document.querySelectorAll('#studentPage .tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('#studentPage .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById('student' + tabName.charAt(0).toUpperCase() + tabName.slice(1)).classList.add('active');
    event.target.classList.add('active');
}

// O'quvchi qo'shish
function addStudent(event) {
    event.preventDefault();
    
    const name = document.getElementById('studentName').value;
    const id = document.getElementById('studentId').value;
    
    if (students.find(s => s.id === id)) {
        alert('Bu ID raqam allaqachon mavjud!');
        return;
    }
    
    const student = {
        id: id,
        name: name,
        password: id, // Boshlang'ich parol ID bilan bir xil
        createdAt: new Date().toLocaleDateString('uz-UZ')
    };
    
    students.push(student);
    
    // 12 oylik to'lov jadvali yaratish
    const monthlyPayments = createMonthlyPayments(id, name);
    payments.push(...monthlyPayments);
    
    saveData();
    displayStudents();
    updateStudentSelects();
    
    // Formani tozalash
    document.getElementById('studentName').value = '';
    document.getElementById('studentId').value = '';
    
    alert('O\'quvchi muvaffaqiyatli qo\'shildi!');
}

// O'quvchilarni ko'rsatish
function displayStudents() {
    const container = document.getElementById('studentsList');
    container.innerHTML = '';
    
    students.forEach(student => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <h4>${student.name}</h4>
            <p>ID: ${student.id}</p>
            <p>Qo'shilgan sana: ${student.createdAt}</p>
            <button onclick="deleteStudent('${student.id}')" class="btn-secondary">O'chirish</button>
        `;
        container.appendChild(div);
    });
}

// O'quvchini o'chirish
function deleteStudent(studentId) {
    if (confirm('Rostdan ham bu o\'quvchini o\'chirmoqchimisiz?')) {
        students = students.filter(s => s.id !== studentId);
        grades = grades.filter(g => g.studentId !== studentId);
        attendance = attendance.filter(a => a.studentId !== studentId);
        payments = payments.filter(p => p.studentId !== studentId);
        
        saveData();
        displayStudents();
        updateStudentSelects();
        alert('O\'quvchi o\'chirildi!');
    }
}

// Select elementlarini yangilash
function updateStudentSelects() {
    const gradeSelect = document.getElementById('gradeStudent');
    gradeSelect.innerHTML = '<option value="">O\'quvchini tanlang</option>';
    
    students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = student.name;
        gradeSelect.appendChild(option);
    });
}

// Baho qo'shish
function addGrade() {
    const studentId = document.getElementById('gradeStudent').value;
    const testType = document.getElementById('testType').value;
    const score = parseInt(document.getElementById('gradeScore').value);
    
    if (!studentId || !testType || !score) {
        alert('Barcha maydonlarni to\'ldiring!');
        return;
    }
    
    let maxScore;
    switch (testType) {
        case 'standard':
            maxScore = 100;
            break;
        case 'weekly':
            maxScore = 100;
            break;
        case 'block':
            maxScore = 189;
            break;
    }
    
    if (score > maxScore) {
        alert(`Bu test turi uchun maksimal ball ${maxScore}!`);
        return;
    }
    
    const student = students.find(s => s.id === studentId);
    const grade = {
        studentId: studentId,
        studentName: student.name,
        testType: testType,
        score: score,
        maxScore: maxScore,
        percentage: Math.round((score / maxScore) * 100),
        date: new Date().toLocaleDateString('uz-UZ')
    };
    
    grades.push(grade);
    saveData();
    displayGrades();
    
    // Formani tozalash
    document.getElementById('gradeStudent').value = '';
    document.getElementById('testType').value = '';
    document.getElementById('gradeScore').value = '';
    
    alert('Baho qo\'shildi!');
}

// Baholarni ko'rsatish
function displayGrades() {
    const container = document.getElementById('gradesList');
    container.innerHTML = '<h4>Kiritilgan baholar</h4>';
    
    grades.forEach((grade, index) => {
        const gradeClass = getGradeClass(grade.percentage);
        const div = document.createElement('div');
        div.className = `grade-card ${gradeClass}`;
        
        const testTypeText = {
            'standard': 'Standart test',
            'weekly': 'Kunlik test',
            'block': 'Blok test'
        };
        
        div.innerHTML = `
            <div>
                <strong>${grade.studentName}</strong><br>
                <span>${testTypeText[grade.testType]}</span><br>
                <small>${grade.date}</small>
            </div>
            <div>
                <strong>${grade.score}/${grade.maxScore}</strong><br>
                <span>${grade.percentage}%</span><br>
                <span class="grade-status">${getGradeText(grade.percentage)}</span>
            </div>
            <button onclick="deleteGrade(${index})" class="btn-secondary">O'chirish</button>
        `;
        container.appendChild(div);
    });
}

// Bahoni o'chirish
function deleteGrade(index) {
    if (confirm('Rostdan ham bu bahoni o\'chirmoqchimisiz?')) {
        grades.splice(index, 1);
        saveData();
        displayGrades();
        alert('Baho o\'chirildi!');
    }
}

// Baho darajasini aniqlash
function getGradeClass(percentage) {
    if (percentage >= 86) return 'grade-excellent';
    if (percentage >= 71) return 'grade-good';
    if (percentage >= 56) return 'grade-satisfactory';
    return 'grade-poor';
}

function getGradeText(percentage) {
    if (percentage >= 86) return 'A\'lo';
    if (percentage >= 71) return 'Yaxshi';
    if (percentage >= 56) return 'Qoniqarli';
    return 'Qoniqarsiz';
}

// Davomat belgilash
function markAttendance() {
    const date = document.getElementById('attendanceDate').value;
    if (!date) {
        alert('Sanani tanlang!');
        return;
    }
    
    const container = document.getElementById('attendanceList');
    container.innerHTML = `<h4>${date} kungi davomat</h4>`;
    
    students.forEach(student => {
        const existingAttendance = attendance.find(a => a.studentId === student.id && a.date === date);
        const currentStatus = existingAttendance ? existingAttendance.status : 'present';
        
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong>${student.name}</strong>
                <div>
                    <button onclick="setAttendance('${student.id}', '${date}', 'present')" 
                            class="attendance-status attendance-present ${currentStatus === 'present' ? 'active' : ''}">
                        O'z vaqtida keldi
                    </button>
                    <button onclick="setAttendance('${student.id}', '${date}', 'late')" 
                            class="attendance-status attendance-late ${currentStatus === 'late' ? 'active' : ''}">
                        Kechikib keldi
                    </button>
                    <button onclick="setAttendance('${student.id}', '${date}', 'absent')" 
                            class="attendance-status attendance-absent ${currentStatus === 'absent' ? 'active' : ''}">
                        Kelmadi
                    </button>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// Davomat holatini o'rnatish
function setAttendance(studentId, date, status) {
    const student = students.find(s => s.id === studentId);
    const existingIndex = attendance.findIndex(a => a.studentId === studentId && a.date === date);
    
    const attendanceRecord = {
        studentId: studentId,
        studentName: student.name,
        date: date,
        status: status
    };
    
    if (existingIndex >= 0) {
        attendance[existingIndex] = attendanceRecord;
    } else {
        attendance.push(attendanceRecord);
    }
    
    saveData();
    markAttendance(); // Sahifani yangilash
}

// Davomat ko'rsatish
function displayAttendance() {
    const container = document.getElementById('attendanceList');
    container.innerHTML = '<p>Davomatni belgilash uchun yuqorida sanani tanlang.</p>';
}

// To'lovlarni ko'rsatish (12 oylik jadval)
function displayPayments() {
    const container = document.getElementById('paymentList');
    container.innerHTML = '<h4>Kurs to\'lovlari (12 oylik jadval)</h4>';
    
    // O'quvchilar bo'yicha guruhlash
    const studentGroups = {};
    payments.forEach(payment => {
        if (!studentGroups[payment.studentId]) {
            studentGroups[payment.studentId] = {
                studentName: payment.studentName,
                months: []
            };
        }
        studentGroups[payment.studentId].months.push(payment);
    });
    
    // Har bir o'quvchi uchun 12 oylik jadval
    Object.keys(studentGroups).forEach(studentId => {
        const student = studentGroups[studentId];
        const div = document.createElement('div');
        div.className = 'card';
        
        // Oylarni tartibga solish
        student.months.sort((a, b) => a.month - b.month);
        
        let monthsHTML = '<div class="monthly-payment-grid">';
        student.months.forEach(month => {
            monthsHTML += `
                <div class="month-payment ${month.paid ? 'paid' : 'unpaid'}" 
                     onclick="toggleMonthlyPayment('${studentId}', ${month.month})">
                    <div class="month-name">${month.monthName}</div>
                    <div class="payment-status">
                        ${month.paid ? '✓ To\'langan' : '✗ To\'lanmagan'}
                    </div>
                </div>
            `;
        });
        monthsHTML += '</div>';
        
        const paidCount = student.months.filter(m => m.paid).length;
        const totalAmount = paidCount * 100000; // Har oy 100,000 so'm deb faraz qilaylik
        
        div.innerHTML = `
            <h4>${student.studentName}</h4>
            <p>To'langan oylar: <strong>${paidCount}/12</strong></p>
            <p>Jami to'lov: <strong>${totalAmount.toLocaleString()} so'm</strong></p>
            ${monthsHTML}
        `;
        
        container.appendChild(div);
    });
}

// Oylik to'lovni o'zgartirish
function toggleMonthlyPayment(studentId, month) {
    const payment = payments.find(p => p.studentId === studentId && p.month === month);
    if (payment) {
        payment.paid = !payment.paid;
        saveData();
        displayPayments();
        displayStudentPayment(); // O'quvchi panelini ham yangilash
    }
}

// E'lon qo'shish
function addAnnouncement() {
    const text = document.getElementById('announcementText').value.trim();
    if (!text) {
        alert('E\'lon matnini kiriting!');
        return;
    }
    
    const announcement = {
        id: Date.now(),
        text: text,
        date: new Date().toLocaleDateString('uz-UZ'),
        time: new Date().toLocaleTimeString('uz-UZ')
    };
    
    announcements.unshift(announcement);
    saveData();
    displayAnnouncements();
    
    document.getElementById('announcementText').value = '';
    alert('E\'lon qo\'shildi!');
}

// E'lonlarni ko'rsatish (admin)
function displayAnnouncements() {
    const container = document.getElementById('announcementsList');
    container.innerHTML = '<h4>E\'lonlar</h4>';
    
    announcements.forEach(announcement => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <p>${announcement.text}</p>
                    <small>${announcement.date} ${announcement.time}</small>
                </div>
                <button onclick="deleteAnnouncement(${announcement.id})" class="btn-secondary">O'chirish</button>
            </div>
        `;
        container.appendChild(div);
    });
}

// E'lonni o'chirish
function deleteAnnouncement(id) {
    if (confirm('Rostdan ham bu e\'lonni o\'chirmoqchimisiz?')) {
        announcements = announcements.filter(a => a.id !== id);
        saveData();
        displayAnnouncements();
        alert('E\'lon o\'chirildi!');
    }
}

// Statistikani ko'rsatish
function displayStatistics() {
    const container = document.getElementById('statisticsContent');
    
    const totalStudents = students.length;
    const totalGrades = grades.length;
    
    // O'rtacha balllar
    const avgStandard = calculateAverageByType('standard');
    const avgWeekly = calculateAverageByType('weekly');
    const avgBlock = calculateAverageByType('block');
    
    // Eng yaxshi natijalar
    const bestStandard = getBestScoreByType('standard');
    const bestWeekly = getBestScoreByType('weekly');
    const bestBlock = getBestScoreByType('block');
    
    // To'lov statistikasi (12 oylik)
    const paidCount = payments.filter(p => p.paid).length;
    const unpaidCount = payments.filter(p => !p.paid).length;
    const totalMonths = students.length * 12;
    const paymentPercentage = totalMonths > 0 ? Math.round((paidCount / totalMonths) * 100) : 0;
    
    container.innerHTML = `
        <div class="statistics-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px;">
            <div class="card">
                <h4>Umumiy ma'lumotlar</h4>
                <p>Jami o'quvchilar: <strong>${totalStudents}</strong></p>
                <p>Jami baholar: <strong>${totalGrades}</strong></p>
                <p>Jami e'lonlar: <strong>${announcements.length}</strong></p>
            </div>
            
            <div class="card">
                <h4>O'rtacha balllar</h4>
                <p>Standart test: <strong>${avgStandard}%</strong></p>
                <p>Kunlik test: <strong>${avgWeekly}%</strong></p>
                <p>Blok test: <strong>${avgBlock}%</strong></p>
            </div>
            
            <div class="card">
                <h4>Eng yaxshi natijalar</h4>
                <p>Standart test: <strong>${bestStandard}%</strong></p>
                <p>Kunlik test: <strong>${bestWeekly}%</strong></p>
                <p>Blok test: <strong>${bestBlock}%</strong></p>
            </div>
            
            <div class="card">
                <h4>To'lov statistikasi</h4>
                <p>To'langan oylar: <strong>${paidCount}</strong></p>
                <p>To'lanmagan oylar: <strong>${unpaidCount}</strong></p>
                <p>Jami oylar: <strong>${totalMonths}</strong></p>
                <p>To'lov foizi: <strong>${paymentPercentage}%</strong></p>
                <p>Jami to'langan: <strong>${(paidCount * 100000).toLocaleString()} so'm</strong></p>
            </div></old_str>
        </div>
    `;
}

// Test turi bo'yicha o'rtacha hisoblash
function calculateAverageByType(type) {
    const typeGrades = grades.filter(g => g.testType === type);
    if (typeGrades.length === 0) return 0;
    
    const total = typeGrades.reduce((sum, grade) => sum + grade.percentage, 0);
    return Math.round(total / typeGrades.length);
}

// Test turi bo'yicha eng yaxshi natija
function getBestScoreByType(type) {
    const typeGrades = grades.filter(g => g.testType === type);
    if (typeGrades.length === 0) return 0;
    
    return Math.max(...typeGrades.map(g => g.percentage));
}

// O'quvchi baholarini ko'rsatish
function displayStudentGrades() {
    const container = document.getElementById('studentGrades');
    const studentGrades = grades.filter(g => g.studentId === currentUser.id);
    
    container.innerHTML = '<h4>Sizning natijalaringiz</h4>';
    
    if (studentGrades.length === 0) {
        container.innerHTML += '<p>Hozircha baholar yo\'q.</p>';
        return;
    }
    
    studentGrades.forEach(grade => {
        const gradeClass = getGradeClass(grade.percentage);
        const div = document.createElement('div');
        div.className = `grade-card ${gradeClass}`;
        
        const testTypeText = {
            'standard': 'Standart test',
            'weekly': 'Kunlik test',
            'block': 'Blok test'
        };
        
        div.innerHTML = `
            <div>
                <strong>${testTypeText[grade.testType]}</strong><br>
                <small>${grade.date}</small>
            </div>
            <div>
                <strong>${grade.score}/${grade.maxScore}</strong><br>
                <span>${grade.percentage}%</span><br>
                <span class="grade-status">${getGradeText(grade.percentage)}</span>
            </div>
        `;
        container.appendChild(div);
    });
    
    // Progress bar yangilash
    updateStudentProgress(studentGrades);
}

// O'quvchi progress barini yangilash
function updateStudentProgress(studentGrades) {
    if (studentGrades.length === 0) return;
    
    const totalPercentage = studentGrades.reduce((sum, grade) => sum + grade.percentage, 0);
    const averagePercentage = Math.round(totalPercentage / studentGrades.length);
    
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    progressFill.style.width = averagePercentage + '%';
    progressText.textContent = averagePercentage + '%';
}

// O'quvchi davomatini ko'rsatish
function displayStudentAttendance() {
    const container = document.getElementById('studentAttendanceList');
    const studentAttendance = attendance.filter(a => a.studentId === currentUser.id);
    
    container.innerHTML = '<h4>Sizning davomatingiz</h4>';
    
    if (studentAttendance.length === 0) {
        container.innerHTML += '<p>Davomat ma\'lumotlari yo\'q.</p>';
        return;
    }
    
    studentAttendance.forEach(att => {
        const div = document.createElement('div');
        div.className = 'card';
        
        const statusText = {
            'present': 'O\'z vaqtida keldi',
            'late': 'Kechikib keldi',
            'absent': 'Kelmadi'
        };
        
        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <strong>${att.date}</strong>
                <span class="attendance-status attendance-${att.status}">
                    ${statusText[att.status]}
                </span>
            </div>
        `;
        container.appendChild(div);
    });
}

// O'quvchi to'lov holatini ko'rsatish (12 oylik jadval)
function displayStudentPayment() {
    const container = document.getElementById('studentPaymentStatus');
    const studentPayments = payments.filter(p => p.studentId === currentUser.id);
    
    container.innerHTML = '<h4>To\'lov holati (12 oylik)</h4>';
    
    if (studentPayments.length === 0) {
        container.innerHTML += '<p>To\'lov ma\'lumotlari yo\'q.</p>';
        return;
    }
    
    const div = document.createElement('div');
    div.className = 'card';
    
    // Oylarni tartibga solish
    studentPayments.sort((a, b) => a.month - b.month);
    
    const paidCount = studentPayments.filter(p => p.paid).length;
    const totalAmount = paidCount * 100000; // Har oy 100,000 so'm
    
    let monthsHTML = '<div class="monthly-payment-grid">';
    studentPayments.forEach(payment => {
        monthsHTML += `
            <div class="month-payment ${payment.paid ? 'paid' : 'unpaid'}">
                <div class="month-name">${payment.monthName}</div>
                <div class="payment-status">
                    ${payment.paid ? '✓ To\'langan' : '✗ To\'lanmagan'}
                </div>
            </div>
        `;
    });
    monthsHTML += '</div>';
    
    div.innerHTML = `
        <div style="text-align: center; margin-bottom: 20px;">
            <h3>Kurs to'lovi - ${new Date().getFullYear()} yil</h3>
            <p>To'langan oylar: <strong>${paidCount}/12</strong></p>
            <p>Jami to'langan: <strong>${totalAmount.toLocaleString()} so'm</strong></p>
            <p>Qolgan: <strong>${((12 - paidCount) * 100000).toLocaleString()} so'm</strong></p>
        </div>
        ${monthsHTML}
        <div style="text-align: center; margin-top: 20px;">
            ${paidCount === 12 ? 
                '<p style="color: #27ae60; font-weight: 600;">🎉 Barcha oylar uchun to\'lov amalga oshirilgan!</p>' : 
                '<p style="color: #e67e22;">⚠️ Ba\'zi oylar uchun to\'lov amalga oshirilmagan</p>'
            }
        </div>
    `;
    
    container.appendChild(div);
}

// O'quvchi e'lonlarini ko'rsatish
function displayStudentAnnouncements() {
    const container = document.getElementById('studentAnnouncementsList');
    
    container.innerHTML = '<h4>E\'lonlar</h4>';
    
    if (announcements.length === 0) {
        container.innerHTML += '<p>Hozircha e\'lonlar yo\'q.</p>';
        return;
    }
    
    announcements.forEach(announcement => {
        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <p>${announcement.text}</p>
            <small>${announcement.date} ${announcement.time}</small>
        `;
        container.appendChild(div);
    });
}



// Ma'lumotlarni saqlash
function saveData() {
    localStorage.setItem('students', JSON.stringify(students));
    localStorage.setItem('grades', JSON.stringify(grades));
    localStorage.setItem('attendance', JSON.stringify(attendance));
    localStorage.setItem('payments', JSON.stringify(payments));
    localStorage.setItem('announcements', JSON.stringify(announcements));
}

// Oylar ro'yxati
const months = [
    'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
    'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'
];

// O'quvchi qo'shilganda 12 oylik to'lov jadvali yaratish
function createMonthlyPayments(studentId, studentName) {
    const currentYear = new Date().getFullYear();
    const monthlyPayments = [];
    
    for (let i = 0; i < 12; i++) {
        monthlyPayments.push({
            studentId: studentId,
            studentName: studentName,
            month: i + 1,
            monthName: months[i],
            year: currentYear,
            paid: false
        });
    }
    
    return monthlyPayments;
}

// Sahifa yuklanganda
document.addEventListener('DOMContentLoaded', function() {
    // Eski demo ma'lumotlarni olib tashlash
    showLogin();
});
