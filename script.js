let students = JSON.parse(localStorage.getItem("finance_app_v3")) || [];

function addStudent() {
    const name = document.getElementById("studentName").value.trim();
    const amount = parseFloat(document.getElementById("amountPaid").value) || 0;

    if (!name) return alert("يرجى إدخال الاسم");

    students.push({
        id: Date.now(),
        name: name,
        amount: amount,
        paid: amount > 0,
        date: new Date().toLocaleDateString('ar-EG')
    });

    document.getElementById("studentName").value = "";
    document.getElementById("amountPaid").value = "";
    save();
}

function toggleStatus(id) {
    const student = students.find(s => s.id === id);
    if (student) {
        student.paid = !student.paid;
        save();
    }
}

function deleteStudent(id) {
    if(confirm("حذف الطالب؟")) {
        students = students.filter(s => s.id !== id);
        save();
    }
}

function save() {
    localStorage.setItem("finance_app_v3", JSON.stringify(students));
    render();
}

function render() {
    const list = document.getElementById("studentList");
    const search = document.getElementById("searchInput").value.toLowerCase();
    list.innerHTML = "";

    let total = 0;
    let paidCount = 0;

    students.forEach(s => {
        if (s.name.toLowerCase().includes(search)) {
            if (s.paid) { total += s.amount; paidCount++; }

            const li = document.createElement("li");
            li.className = s.paid ? "paid" : "";
            li.innerHTML = `
                <div>
                    <strong>${s.name}</strong><br>
                    <small style="color:#8892b0">${s.date}</small>
                </div>
                <div style="display:flex; align-items:center; gap:15px">
                    <span class="amt-tag">${s.amount} ج.م</span>
                    <input type="checkbox" class="no-print" ${s.paid ? 'checked' : ''} onchange="toggleStatus(${s.id})">
                    <button class="no-print" onclick="deleteStudent(${s.id})" style="background:none; color:var(--danger)"><i class="fas fa-trash-alt"></i></button>
                </div>
            `;
            list.appendChild(li);
        }
    });

    document.getElementById("totalCollected").innerText = total.toLocaleString();
    document.getElementById("paidCount").innerText = paidCount;
}

// الدالة العبقرية لتصدير العربي بشكل سليم
async function downloadPDF() {
    const { jsPDF } = window.jspdf;
    const element = document.getElementById("contentToExport");
    const controlPanel = document.querySelector(".control-panel");
    const noPrintElements = document.querySelectorAll(".no-print");

    // 1. إخفاء العناصر غير المرغوب فيها مؤقتاً
    controlPanel.classList.add("hidden-for-pdf");
    noPrintElements.forEach(el => el.classList.add("hidden-for-pdf"));

    // 2. تحويل الـ HTML لصورة
    const canvas = await html2canvas(element, {
        scale: 2, // جودة عالية
        backgroundColor: "#0a192f", // نفس لون الخلفية بتاعك
        useCORS: true
    });

    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    
    // 3. حساب الأبعاد لتناسب الصفحة
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`تقرير_التحصيل_${new Date().toLocaleDateString()}.pdf`);

    // 4. إرجاع العناصر المخفية
    controlPanel.classList.remove("hidden-for-pdf");
    noPrintElements.forEach(el => el.classList.remove("hidden-for-pdf"));
}

render();