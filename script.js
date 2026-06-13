
const classForm = document.getElementById("classForm");
const classesContainer = document.getElementById("classesContainer");

const todayCount = document.getElementById("todayCount");
const upcomingCount = document.getElementById("upcomingCount");
const nextClass = document.getElementById("nextClass");

let classes = JSON.parse(localStorage.getItem("classes")) || [];

// Display Classes
function displayClasses() {

    classesContainer.innerHTML = "";

    classes.sort((a, b) =>
        new Date(`${a.date} ${a.time}`) -
        new Date(`${b.date} ${b.time}`)
    );

    classes.forEach((cls, index) => {

        const card = document.createElement("div");
        card.classList.add("class-card");

        let color = "#667eea";

        if (cls.subject.toLowerCase().includes("java"))
            color = "#28a745";

        if (cls.subject.toLowerCase().includes("dbms"))
            color = "#007bff";

        if (cls.subject.toLowerCase().includes("flutter"))
            color = "#6f42c1";

        if (cls.subject.toLowerCase().includes("ml"))
            color = "#fd7e14";

        card.style.borderLeft = `5px solid ${color}`;

        card.innerHTML = `
            <h3>${cls.subject}</h3>
            <p><strong>Faculty:</strong> ${cls.faculty}</p>
            <p><strong>Date:</strong> ${cls.date}</p>
            <p><strong>Time:</strong> ${cls.time}</p>
            <p><strong>Room:</strong> ${cls.room}</p>
            <p><strong>Status:</strong> ${cls.attended ? "Present" : "Absent"}</p>

            <div class="actions">

                <button class="edit-btn"
                    onclick="toggleAttendance(${index})">
                    ${cls.attended ? "Present" : "Mark Present"}
                </button>

                <button class="edit-btn"
                    onclick="editClass(${index})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteClass(${index})">
                    Delete
                </button>

            </div>
        `;

        classesContainer.appendChild(card);
    });

    updateDashboard();
}

// Add Class
classForm.addEventListener("submit", (e) => {

    e.preventDefault();

    const newClass = {
        subject: document.getElementById("subject").value,
        faculty: document.getElementById("faculty").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value,
        room: document.getElementById("room").value,
        attended: false
    };

    classes.push(newClass);

    localStorage.setItem(
        "classes",
        JSON.stringify(classes)
    );

    classForm.reset();

    displayClasses();
});

// Edit Class
function editClass(index) {

    const cls = classes[index];

    document.getElementById("subject").value = cls.subject;
    document.getElementById("faculty").value = cls.faculty;
    document.getElementById("date").value = cls.date;
    document.getElementById("time").value = cls.time;
    document.getElementById("room").value = cls.room;

    classes.splice(index, 1);

    localStorage.setItem(
        "classes",
        JSON.stringify(classes)
    );

    displayClasses();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Delete Class
function deleteClass(index) {

    classes.splice(index, 1);

    localStorage.setItem(
        "classes",
        JSON.stringify(classes)
    );

    displayClasses();
}

// Attendance
function toggleAttendance(index) {

    classes[index].attended =
        !classes[index].attended;

    localStorage.setItem(
        "classes",
        JSON.stringify(classes)
    );

    displayClasses();
}

// Dashboard
function updateDashboard() {

    const today =
        new Date().toISOString().split("T")[0];

    const todayClasses =
        classes.filter(cls => cls.date === today);

    todayCount.textContent =
        todayClasses.length;

    upcomingCount.textContent =
        classes.length;

    const now = new Date();

    const upcoming =
        classes.filter(cls => {

            const classDateTime =
                new Date(`${cls.date} ${cls.time}`);

            return classDateTime > now;
        });

    if (upcoming.length > 0) {

        nextClass.textContent =
            `${upcoming[0].subject} (${upcoming[0].time})`;

    } else {

        nextClass.textContent =
            "No Classes";
    }
}
// Request Notification Permission
if ("Notification" in window) {
    Notification.requestPermission();
}

function checkReminders() {

    const now = new Date();

    classes.forEach((cls) => {

        const classTime =
            new Date(`${cls.date}T${cls.time}`);

        const diff =
            classTime.getTime() - now.getTime();

        const minutes =
            Math.ceil(diff / (1000 * 60));

        const key5 =
            `${cls.subject}-${cls.date}-${cls.time}-5`;

        const key1 =
            `${cls.subject}-${cls.date}-${cls.time}-1`;

        // 5-minute reminder
        if (
            minutes <= 5 &&
            minutes > 4 &&
            !localStorage.getItem(key5)
        ) {

            new Notification(
                "📚 Class Reminder",
                {
                    body:
                    `${cls.subject} starts in 5 minutes.\nRoom: ${cls.room}`
                }
            );

            localStorage.setItem(key5, "sent");
        }

        // 1-minute reminder
        if (
            minutes <= 1 &&
            minutes >= 0 &&
            !localStorage.getItem(key1)
        ) {

            new Notification(
                "⏰ Class Starting Soon",
                {
                    body:
                    `${cls.subject} starts in 1 minute.\nRoom: ${cls.room}`
                }
            );

            localStorage.setItem(key1, "sent");
        }
    });
}

// Run every 30 seconds
setInterval(checkReminders, 30000);
checkReminders();
// Initial Load
displayClasses();