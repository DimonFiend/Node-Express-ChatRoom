(() => {
    // commonly used DOM elements
    let userList;
    let msgList;
    let searchList;
    let myMail;
    let editBtn;
    let sendBtn;
    let textBox;

    let errorModal;
    let editId;
    let lastUpdate = new Date(2000, 0, 0);
    const UPDATE_INTERVAL = 1000 * 5; // 5 sec

    document.addEventListener('DOMContentLoaded', async () => {
        userList = document.getElementById('user_list');
        msgList = document.getElementById('msg_list');
        myMail = document.getElementById('hiddenMail').value;
        errorModal = document.querySelector('#errorModal');
        searchList = document.getElementById('results');
        editBtn = document.getElementById("edit_button");
        sendBtn = document.getElementById("send_button");
        textBox = document.getElementById("textBlock");

        let chatPage = document.getElementById('chat_page');
        let searchPage = document.getElementById('search_page');
        let msg = document.getElementById('msg');

        sendBtn.addEventListener('click',async () => {
            await sendMSG();
        });

        document.getElementById('logout_btn').addEventListener('click', async () => {
            try {
                const response = await fetch("/chat/logout", { method: "POST" });

                if (response.ok) {
                    window.location.href = "/login";
                } else {
                    openModal("Error", "Failed to logout");
                }
            } catch (error) {
                openModal("Error during logout:", error.message);
            }
        });

        editBtn.addEventListener('click', () => {
            editMSG(editId);
        });

        document.getElementById('home-Btn').addEventListener('click', () => {
            chatPage.classList.remove('d-none');
            searchPage.classList.add('d-none');
        });

        document.getElementById('search-Btn').addEventListener('click', () => {
            searchList.innerHTML = '';
            chatPage.classList.add('d-none');
            searchPage.classList.remove('d-none');
        });

        document.getElementById('clear_form').addEventListener('click', () => {
            msg.value = '';
            searchList.innerHTML = '';
        });

        document.getElementById('search').addEventListener('click', async() => {
            await searchMSG(msg.value);
            msg.value = '';
        });

        await updateData();

        setInterval(async () => {
            await updateData()
        }, UPDATE_INTERVAL);
    })

    /**
     * Checks with the server API if DOM needs an update and updates it if needed.
     * @returns {Promise<void>}
     */
    async function updateData() {
        try {
            const [connectedUsersResponse, chatHistoryResponse] = await Promise.all([
                fetch("/api/connectedUsers"),
                fetch("/api/chatHistory", {
                    method: "POST",
                    headers: {"Content-Type": "application/json"},
                    body: JSON.stringify({last_update: lastUpdate})
                })
            ]);

            if (connectedUsersResponse.ok)
            {
                // Handle connected users
                userList.innerHTML = '';
                const usersData = await connectedUsersResponse.json();
                usersData.forEach((user) => renderUser(user));
            }

            if(chatHistoryResponse.ok)
            {
                // Handle chat history
                const chatData = await chatHistoryResponse.json();
                lastUpdate = new Date(chatData.currentDate);
                renderHistory(chatData.messages, msgList);
            }

            if(chatHistoryResponse.status >= 400 || connectedUsersResponse.status >= 400)
            {
                openModal("Error", "An error occured!");
            }

        }
        catch (error)
        {
            openModal("Error", error.message);
        }
    }

    /**
     * renders all chat messages.
     * @param history
     * @param list
     */
    function renderHistory(history, list) {
        list.innerHTML = '';
        history.forEach((msg) => {
            renderMSG(msg, list);
        })
    }

    /**
     * Renders a message based on:
     * @param msg - obj of type {mail: , date: , content: , user: }
     * @param list - the list to which to render ( search or main chat ).
     */
    function renderMSG(msg, list) {
        const li = document.createElement('li');
        li.className = 'list-group-item';
        const msgCol = document.createElement("div");
        msgCol.className = "col";

        const msgDate = new Date(msg.date);

        let color = msg.mail === myMail ? "bg-body-tertiary" : "bg-success";
        let justifyContent = msg.mail === myMail ? "justify-content-start" : "justify-content-end";

        let editAndDelete = msg.mail === myMail ? `
        <div class="d-flex flex-row justify-content-end mt-1">
            <button class="btn btn-warning btn-sm me-1" id="edit_btn">
                <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm" id="delete_btn">
                <i class="bi bi-trash"></i>
            </button>
            <input type="hidden" id="msg_id" value="${msg.id}">
        </div>
      `: '';

        if (list.id === 'results') {
            editAndDelete = '';
        }

        msgCol.innerHTML = `
    <div class="d-flex ${justifyContent} py-1 w-100">
        <div class="d-flex flex-column w-75">
            <p class="small p-1 mb-1 rounded-3">${msg.user}:</p>
            <p class="small p-2 mb-1 rounded-3 ${color} text-wrap" id="msg_content">${msg.msg}</p>
            <p class="small text-muted">
                ${msgDate.getHours().toString().padStart(2, '0')}:${msgDate.getMinutes().toString().padStart(2, '0')}
            </p>
            ${editAndDelete}
        </div>
    </div>
`;

        if (msg.mail === myMail && list.id !== 'results') {
            const editButton = msgCol.querySelector("#edit_btn");
            const deleteButton = msgCol.querySelector("#delete_btn");

            editButton.addEventListener("click", async () => {
                editId = msgCol.querySelector("#msg_id").value;

                textBox.value = msgCol.querySelector("#msg_content").innerHTML;
                sendBtn.hidden = true;
                editBtn.hidden = false;
            });

            deleteButton.addEventListener("click", async () => {
                await deleteMSG(msgCol.querySelector("#msg_id").value);
            });
        }

        li.appendChild(msgCol);
        list.appendChild(li);
    }

    /**
     * render connected user
     * @param user
     */
    function renderUser(user) {
        const userElement = document.createElement("li");
        userElement.className = "list-group-item";
        userElement.innerHTML = `${user}`;
        userList.appendChild(userElement);
    }

    /**
     * sends an edit message api request.
     * @param id
     * @returns {Promise<void>}
     */
    async function editMSG(id) {
        try {
            const response = await fetch(`/api/edit/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: textBox.value })
            });

            if (response.ok) {
                await updateData();

            } else {
                openModal("Error", "edit failed");
            }

        } catch(error) {
            openModal("Error", error.message);
        }

        textBox.value = '';
        sendBtn.hidden = false;
        editBtn.hidden = true;
    }

    /**
     * sends a delete message api request
     * @param msgId
     * @returns {Promise<void>}
     */
    async function deleteMSG(msgId) {
        try {
            const response = await fetch(`/api/delete/${msgId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                }
            });

            if (response.ok) {
                await updateData();
            } else {
                openModal("Error", "Failed to delete message");
            }
        } catch (error) {
            openModal("Error deleting message", error.message);
        }
    }

    /**
     * sends an add message api request
     * @returns {Promise<void>}
     */
    async function sendMSG() {
        let msg = textBox.value;

        try {
            const response = await fetch("/api/sendMessage", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ message: msg })
            });

            if (response.ok) {
                textBox.value = "";
                await updateData();
            }

        } catch(error) {
            openModal("Error", error.message);
        }
    }

    /**
     * sends a search message api request.
     * @param msg
     * @returns {Promise<void>}
     */
    async function searchMSG(msg) {
        if (!msg.trim()) return;

        try {
            const response = await fetch(`/api/search?query=${encodeURIComponent(msg)}`);

            if (response.ok) {
                const data = await response.json();
                renderHistory(data.messages, searchList);
            }

        } catch(error) {
            openModal("Error",error.message);
        }
    }

    /**
     * renders a modal with an error message.
     * @param header
     * @param body
     */
    function openModal(header, body) {
        const modal = new bootstrap.Modal(document.getElementById('errorModal'));
        const modalHeader = document.getElementById('error-modal-header');
        const modalBody = document.getElementById('error-modal-body');

        modalHeader.innerHTML = header;
        modalBody.innerHTML = body;

        modal.show();
    }
})();