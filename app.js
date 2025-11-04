import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { 
  getFirestore, collection, addDoc, getDocs, updateDoc, doc 
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA7JlvOA_0iqrZHNHIxa61V7qlWn1TRclk",
  authDomain: "manajemen-tugas-cloud.firebaseapp.com",
  projectId: "manajemen-tugas-cloud",
  storageBucket: "manajemen-tugas-cloud.firebasestorage.app",
  messagingSenderId: "589066594631",
  appId: "1:589066594631:web:dfe0eac13249c9902b4462",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");

onAuthStateChanged(auth, (user) => {
  if (!user) return;

  addTaskBtn.addEventListener("click", async () => {
    const task = taskInput.value.trim();
    if (task === "") return alert("Tulis dulu tugasnya!");

    await addDoc(collection(db, "tugas"), {
      uid: user.uid,
      text: task,
      selesai: false,
      waktu: new Date(),
    });

    taskInput.value = "";
    loadTasks(user.uid);
  });

  loadTasks(user.uid);
});

async function loadTasks(uid) {
  taskList.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "tugas"));

  querySnapshot.forEach((docSnap) => {
    const data = docSnap.data();
    if (data.uid === uid) {
      const li = document.createElement("li");
      li.classList.add("task-item");
      li.style.animationDelay = `${Math.random() * 0.3}s`;

      const text = document.createElement("span");
      text.textContent = data.text;
      if (data.selesai) {
        text.style.textDecoration = "line-through";
        text.style.color = "#ccc";
      }

      // tombol ✔
      const check = document.createElement("button");
      check.textContent = "✔";
      check.style.background = data.selesai ? "gray" : "#28a745";
      check.addEventListener("click", async () => {
        await updateDoc(doc(db, "tugas", docSnap.id), { selesai: !data.selesai });
        loadTasks(uid);
      });

      // tombol ✏️ edit
      const edit = document.createElement("button");
      edit.textContent = "✏️";
      edit.style.background = "#007bff";
      edit.addEventListener("click", async () => {
        const newText = prompt("Edit tugas:", data.text);
        if (newText && newText.trim() !== "") {
          await updateDoc(doc(db, "tugas", docSnap.id), { text: newText.trim() });
          loadTasks(uid);
        }
      });

      const group = document.createElement("div");
      group.append(check, edit);

      li.append(text, group);
      taskList.appendChild(li);
    }
  });
}
