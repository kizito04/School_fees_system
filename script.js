// State Management
let students = JSON.parse(localStorage.getItem('eduFees_students')) || [];

// DOM Elements
const sidebar = document.querySelector(".sidebar");
const sidebarBtn = document.querySelector("#btn");
const navLinks = document.querySelectorAll(".nav-link");
const contentSections = document.querySelectorAll(".content-section");
const searchInput = document.getElementById("searchInput");

// Form Elements
const studentForm = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const studentNameInput = document.getElementById("studentName");
const totalFeeInput = document.getElementById("totalFee");
const feePaidInput = document.getElementById("feePaid");
const formTitle = document.getElementById("formTitle");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const submitBtn = document.getElementById("submitBtn");

// Sidebar Toggle
sidebarBtn.addEventListener("click", () => {
    sidebar.classList.toggle("close");
});

// Navigation Logic
navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = link.getAttribute("data-target");
        switchTab(targetId);
    });
});

function switchTab(targetId) {
    // Update active nav link
    navLinks.forEach(nav => {
        nav.classList.remove("active");
        if (nav.getAttribute("data-target") === targetId) {
            nav.classList.add("active");
        }
    });

    // Update active content section
    contentSections.forEach(section => {
        section.classList.remove("active");
    });
    document.getElementById(targetId).classList.add("active");

    // Clear search on tab switch
    searchInput.value = "";
    renderTables();
}

// Format Currency
function formatMoney(amount) {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Generate Unique ID
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

// Save to LocalStorage
function saveStudents() {
    localStorage.setItem('eduFees_students', JSON.stringify(students));
    updateDashboard();
    renderTables();
}

// Form Submission (Add / Update)
studentForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = studentIdInput.value;
    const name = studentNameInput.value.trim();
    const totalFee = parseFloat(totalFeeInput.value);
    const feePaid = parseFloat(feePaidInput.value);

    // Validation
    if (totalFee < 0 || feePaid < 0) {
        alert("Fees cannot be negative values.");
        return;
    }

    if (feePaid > totalFee) {
        alert("Fee paid cannot exceed the total expected fee.");
        return;
    }

    if (id) {
        // Update existing
        const index = students.findIndex(s => s.id === id);
        if (index !== -1) {
            students[index] = { id, name, totalFee, feePaid };
        }
    } else {
        // Add new
        students.push({
            id: generateId(),
            name,
            totalFee,
            feePaid
        });
    }

    saveStudents();
    resetForm();
    switchTab('all-students-section');
});

// Edit Student
function editStudent(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        studentIdInput.value = student.id;
        studentNameInput.value = student.name;
        totalFeeInput.value = student.totalFee;
        feePaidInput.value = student.feePaid;

        formTitle.textContent = "Update Student Record";
        submitBtn.innerHTML = "<i class='bx bx-refresh'></i> Update Record";
        cancelEditBtn.style.display = "inline-flex";

        switchTab('add-student-section');
    }
}

// Delete Student
function deleteStudent(id) {
    if (confirm("Are you sure you want to delete this record?")) {
        students = students.filter(s => s.id !== id);
        saveStudents();
    }
}

// Reset Form
function resetForm() {
    studentForm.reset();
    studentIdInput.value = "";
    formTitle.textContent = "Add New Student";
    submitBtn.innerHTML = "<i class='bx bx-save'></i> Save Record";
    cancelEditBtn.style.display = "none";
}

cancelEditBtn.addEventListener("click", resetForm);

// Status Badge Generator
function getStatusBadge(totalFee, feePaid) {
    if (feePaid >= totalFee) {
        return `<span class="badge badge-success">Fully Paid</span>`;
    } else if (feePaid > 0) {
        return `<span class="badge badge-warning">Partial Payment</span>`;
    } else {
        return `<span class="badge badge-danger">Unpaid</span>`;
    }
}

// Update Dashboard Stats
function updateDashboard() {
    const totalEnrolled = students.length;

    let totalExpected = 0;
    let totalCollectedAmount = 0;

    students.forEach(s => {
        totalExpected += s.totalFee;
        totalCollectedAmount += s.feePaid;
    });

    const totalOutstandingAmount = totalExpected - totalCollectedAmount;

    document.getElementById("totalStudents").textContent = totalEnrolled;
    document.getElementById("totalExpectedFees").textContent = formatMoney(totalExpected);
    document.getElementById("totalCollected").textContent = formatMoney(totalCollectedAmount);
    document.getElementById("totalOutstanding").textContent = formatMoney(totalOutstandingAmount);
}

// Render Tables
function renderTables(searchQuery = "") {
    const dashboardTableBody = document.querySelector("#dashboardTable tbody");
    const allStudentsTableBody = document.querySelector("#allStudentsTable tbody");
    const unpaidStudentsTableBody = document.querySelector("#unpaidStudentsTable tbody");

    const noDataAll = document.getElementById("noDataAll");
    const noDataUnpaid = document.getElementById("noDataUnpaid");

    dashboardTableBody.innerHTML = "";
    allStudentsTableBody.innerHTML = "";
    unpaidStudentsTableBody.innerHTML = "";

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    let unpaidCount = 0;

    if (filteredStudents.length === 0) {
        noDataAll.style.display = "block";
        document.querySelector("#allStudentsTable").style.display = "none";
    } else {
        noDataAll.style.display = "none";
        document.querySelector("#allStudentsTable").style.display = "table";

        // Render All Students
        filteredStudents.forEach(student => {
            const balance = student.totalFee - student.feePaid;
            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td class="name-cell">${student.name}</td>
                <td>${formatMoney(student.totalFee)}</td>
                <td>${formatMoney(student.feePaid)}</td>
                <td>${formatMoney(balance)}</td>
                <td>${getStatusBadge(student.totalFee, student.feePaid)}</td>
                <td class="action-btns">
                    <button class="btn btn-sm btn-edit" onclick="editStudent('${student.id}')"><i class='bx bx-edit'></i></button>
                    <button class="btn btn-sm btn-delete" onclick="deleteStudent('${student.id}')"><i class='bx bx-trash'></i></button>
                </td>
            `;
            allStudentsTableBody.appendChild(tr);

            // Render Unpaid Students
            if (balance > 0) {
                unpaidCount++;
                const trUnpaid = document.createElement("tr");
                trUnpaid.innerHTML = `
                    <td class="name-cell">${student.name}</td>
                    <td>${formatMoney(student.totalFee)}</td>
                    <td>${formatMoney(student.feePaid)}</td>
                    <td style="color: var(--danger-color); font-weight: 600;">${formatMoney(balance)}</td>
                    <td class="action-btns">
                        <button class="btn btn-sm btn-edit" onclick="editStudent('${student.id}')">Add Payment</button>
                    </td>
                `;
                unpaidStudentsTableBody.appendChild(trUnpaid);
            }
        });
    }

    // Unpaid UI State
    if (unpaidCount === 0 && students.length > 0) {
        noDataUnpaid.style.display = "block";
        document.querySelector("#unpaidStudentsTable").style.display = "none";
    } else {
        noDataUnpaid.style.display = unpaidCount === 0 ? "block" : "none";
        document.querySelector("#unpaidStudentsTable").style.display = unpaidCount === 0 ? "none" : "table";
    }

    // Render Dashboard Recent (Top 5)
    const recentStudents = [...students].reverse().slice(0, 5);
    recentStudents.forEach(student => {
        const balance = student.totalFee - student.feePaid;
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td class="name-cell">${student.name}</td>
            <td>${formatMoney(student.totalFee)}</td>
            <td>${formatMoney(student.feePaid)}</td>
            <td>${formatMoney(balance)}</td>
            <td>${getStatusBadge(student.totalFee, student.feePaid)}</td>
        `;
        dashboardTableBody.appendChild(tr);
    });
}

// Search Functionality
searchInput.addEventListener("input", (e) => {
    renderTables(e.target.value);
});

// Initialization
updateDashboard();
renderTables();
