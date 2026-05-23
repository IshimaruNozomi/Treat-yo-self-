const tabs = document.querySelectorAll(".tab");
const contents = document.querySelectorAll(".content");

tabs.forEach(tab => {

  tab.addEventListener("click", () => {

    tabs.forEach(t => t.classList.remove("active"));
    contents.forEach(c => c.classList.remove("active"));

    tab.classList.add("active");

    document
      .getElementById(tab.dataset.tab)
      .classList.add("active");

  });

});


// --------------------
// LocalStorage
// --------------------

let todos =
  JSON.parse(localStorage.getItem("todos")) || [];

let rewards =
  JSON.parse(localStorage.getItem("rewards")) || [];


// --------------------
// 日付管理
// --------------------

let currentDate = new Date();

function formatDate(date) {

  const year = date.getFullYear();

  const month =
    String(date.getMonth() + 1).padStart(2, "0");

  const day =
    String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;

}

function displayDate() {

  document.getElementById("currentDate").textContent =
    formatDate(currentDate);

}

document.getElementById("prevDate").onclick = () => {

  currentDate.setDate(currentDate.getDate() - 1);

  displayDate();
  renderTodos();

};

document.getElementById("nextDate").onclick = () => {

  currentDate.setDate(currentDate.getDate() + 1);

  displayDate();
  renderTodos();

};


// --------------------
// モーダル
// --------------------

const todoModal =
  document.getElementById("todoModal");

const rewardModal =
  document.getElementById("rewardModal");

document.getElementById("openTodoModal").onclick = () => {

  todoModal.classList.add("active");

};

document.getElementById("openRewardModal").onclick = () => {

  rewardModal.classList.add("active");

};

window.onclick = (e) => {

  if (e.target === todoModal) {
    todoModal.classList.remove("active");
  }

  if (e.target === rewardModal) {
    rewardModal.classList.remove("active");
  }

};


// --------------------
// ToDo
// --------------------

function saveTodos() {

  localStorage.setItem(
    "todos",
    JSON.stringify(todos)
  );

}

function renderTodos() {

  const todoList =
    document.getElementById("todoList");

  todoList.innerHTML = "";

  const today =
    formatDate(currentDate);

  const filteredTodos =
    todos.filter(todo => todo.date === today);

  if (filteredTodos.length === 0) {

    todoList.innerHTML = `
      <div class="card">
        <p>この日のタスクはありません</p>
      </div>
    `;

    return;

  }

  filteredTodos.forEach(todo => {

    const originalIndex =
      todos.indexOf(todo);

    const card = document.createElement("div");

    card.className = "card";

    card.innerHTML = `
      <div class="task-top">

        <div class="task-title">
          ${todo.title}
        </div>

      </div>

      <div class="status-buttons">

        <button
          class="status-btn complete"
          onclick="changeStatus(${originalIndex}, '達成')"
        >
          達成
        </button>

        <button
          class="status-btn incomplete"
          onclick="changeStatus(${originalIndex}, '未達成')"
        >
          未達成
        </button>

      </div>

      <p style="margin-top:12px;">
        現在: ${todo.status}
      </p>

      <div class="card-buttons">

        <button
          class="edit-btn"
          onclick="editTodo(${originalIndex})"
        >
          編集
        </button>

        <button
          class="delete-btn"
          onclick="deleteTodo(${originalIndex})"
        >
          削除
        </button>

      </div>
    `;

    todoList.appendChild(card);

  });

}

document.getElementById("saveTodo").onclick = () => {

  const title =
    document.getElementById("todoTitle").value;

  if (!title) return;

  todos.push({
    title: title,
    status: "未達成",
    date: formatDate(currentDate)
  });

  saveTodos();

  renderTodos();

  document.getElementById("todoTitle").value = "";

  todoModal.classList.remove("active");

};

function changeStatus(index, status) {

  todos[index].status = status;

  saveTodos();

  renderTodos();

}

function deleteTodo(index) {

  todos.splice(index, 1);

  saveTodos();

  renderTodos();

}

function editTodo(index) {

  const newTitle = prompt(
    "タスクを編集",
    todos[index].title
  );

  if (newTitle) {

    todos[index].title = newTitle;

    saveTodos();

    renderTodos();

  }

}


// --------------------
// ご褒美
// --------------------

function saveRewards() {

  localStorage.setItem(
    "rewards",
    JSON.stringify(rewards)
  );

}

function renderRewards() {

  const rewardList =
    document.getElementById("rewardList");

  rewardList.innerHTML = "";

  if (rewards.length === 0) {

    rewardList.innerHTML = `
      <div class="card">
        <p>ご褒美が登録されていません</p>
      </div>
    `;

    return;

  }

  rewards.forEach((reward, index) => {

    const card = document.createElement("div");

    card.className = "card";

    card.innerHTML = `
      <h3>${reward.goal}</h3>

      <p style="margin-top:10px;">
        ご褒美: ${reward.reward}
      </p>

      ${
        reward.image
          ? `<img src="${reward.image}" class="reward-image">`
          : ""
      }

      <div class="card-buttons">

        <button
          class="edit-btn"
          onclick="editReward(${index})"
        >
          編集
        </button>

        <button
          class="delete-btn"
          onclick="deleteReward(${index})"
        >
          削除
        </button>

      </div>
    `;

    rewardList.appendChild(card);

  });

}

document.getElementById("saveReward").onclick = () => {

  const goal =
    document.getElementById("rewardGoal").value;

  const reward =
    document.getElementById("rewardText").value;

  const imageInput =
    document.getElementById("rewardImage");

  if (!goal || !reward) return;

  const file = imageInput.files[0];

  if (file) {

    const reader = new FileReader();

    reader.onload = function(e) {

      rewards.push({
        goal,
        reward,
        image: e.target.result
      });

      saveRewards();

      renderRewards();

    };

    reader.readAsDataURL(file);

  } else {

    rewards.push({
      goal,
      reward,
      image: null
    });

    saveRewards();

    renderRewards();

  }

  document.getElementById("rewardGoal").value = "";
  document.getElementById("rewardText").value = "";
  document.getElementById("rewardImage").value = "";

  rewardModal.classList.remove("active");

};

function deleteReward(index) {

  rewards.splice(index, 1);

  saveRewards();

  renderRewards();

}

function editReward(index) {

  const newGoal = prompt(
    "目標を編集",
    rewards[index].goal
  );

  const newReward = prompt(
    "ご褒美を編集",
    rewards[index].reward
  );

  if (newGoal && newReward) {

    rewards[index].goal = newGoal;

    rewards[index].reward = newReward;

    saveRewards();

    renderRewards();

  }

}


// --------------------
// スワイプ操作
// --------------------

let touchStartX = 0;
let touchEndX = 0;

document.addEventListener("touchstart", e => {

  touchStartX = e.changedTouches[0].screenX;

});

document.addEventListener("touchend", e => {

  touchEndX = e.changedTouches[0].screenX;

  handleSwipe();

});

function handleSwipe() {

  const diff = touchEndX - touchStartX;

  if (diff > 80) {

    currentDate.setDate(
      currentDate.getDate() - 1
    );

    displayDate();

    renderTodos();

  }

  if (diff < -80) {

    currentDate.setDate(
      currentDate.getDate() + 1
    );

    displayDate();

    renderTodos();

  }

}


// --------------------
// 初期表示
// --------------------

displayDate();

renderTodos();

renderRewards();