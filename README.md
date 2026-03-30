
# Chat Room

An interactive chatroom webpage where users can connect,
send messages, and interact seamlessly. The application includes dynamic user lists,
real-time messaging, and features like editing or deleting messages.

## **Project Structure**

The project is structured to maintain clear separation of concerns, with each folder and file serving a specific purpose. Below is a general description of the main components of the project:

### **1. `models/`**
This folder contains the **Sequelize models** used for interacting with the database. Each model corresponds to a specific entity in the chatroom system:

### **2. `controllers/`**
This folder contains the **application logic** for handling requests, responses, and interactions between the frontend and database:

### **3. `routes/`**
Defines the **application routes** and their corresponding controllers. Each route handles different functionalities, such as user registration, login, and chat:

### **4. `views/`**
This folder contains the **EJS templates** used to render dynamic content on the frontend:

### **5. `public/`**
The **public folder** hosts all static assets like images, CSS, and JavaScript that are accessible to the browser:

## **Features**

- **User Registration and Login:** Users can create accounts and log in to access the chatroom.
- **Real-Time Messaging:** Send and receive messages instantly with timestamps.
- **Dynamic User List:** View all connected users dynamically in real time.
- **Message Management:** Edit or delete messages you’ve sent.
- **Error Handling:** Custom error pages provide helpful feedback in case of problems.

---

### **HTML Layout**
The app uses **EJS templates** to dynamically render pages and support responsive designs using **Bootstrap**.

`chat.ejs`: The main chat interface displaying real-time messages.

`register.ejs`: User registration form.

`login.ejs`: User login form.

`error.ejs`: Displays errors when encountered.

### **JavaScript Modules**

`userFunctions.js` :

Contains core **client-side functions** responsible for:
- Sending and receiving messages
- Updating the user list dynamically
- Handling message edits and deletions

---

### **Models**
Definitions of used data structures

`newUser.js`

`Sessions.js`

`UsersMessages.js`

---

### **Controllers**

`loginController.js`:
Handles user login, verifying credentials, and redirecting to the chatroom upon success.

`registerController.js`:
Manages the registration process, including email validation and new user creation.

`msgController.js`:
Controls the flow of messages, including sending, retrieving, and updating them in the database.

`sessionController.js`:
Verifies active sessions and ensures only authenticated users can access the chat.

## Authors
<p>Email (as appearing in moodle): dimaku@hac.ac.il</p>
<p>Email (as appearing in moodle): ilyaki@hac.ac.il</p>


