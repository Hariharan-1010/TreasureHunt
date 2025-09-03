// Ability to login
// Ability to register
// Ability to scan QR code
// Ability to see current clue


// Current user
// Current node of the user
// Next clue given and the next correct node
// Connection to database to persist all of these details


// Users Entry (Next scanned QR)
// If it is correct, move current to next. Randomly choose next node from current node's children. Display the clue.
// Else say it is wrong and there will be no change in state.


import pg from 'pg';
import express from 'express';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const { Client } = pg;


app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

const client = new Client({
    user: process.env.USER,
    password: process.env.PASSWORD,
    host: process.env.HOST,
    port: process.env.DB_PORT,
    database: process.env.DATABASE,
});

const graph = {
    // Level 1 (root)
    "cse-dept": ["cse-lab", "library", "seminar-hall", "conference-room", "innovation-cell"],

    // Level 2
    "cse-lab": ["project-room", "hardware-lab", "robotics-lab", "cloud-lab"],
    "library": ["study-lounge", "reading-hall", "archives", "research-wing"],
    "seminar-hall": ["hackathon-arena", "design-lab", "open-hall"],
    "conference-room": ["ai-lab", "data-lab", "network-lab", "innovation-cell"],
    "innovation-cell": ["ml-lab", "iot-lab", "vr-lab", "data-center"],

    // Level 3
    "project-room": ["ai-lab", "iot-lab", "data-center"],
    "hardware-lab": ["robotics-lab", "ml-lab", "iot-lab"],
    "robotics-lab": ["vision-lab", "automation-lab", "sensor-lab"],
    "cloud-lab": ["data-lab", "network-lab", "security-lab"],

    "study-lounge": ["ml-lab", "iot-lab", "cloud-lab"],
    "reading-hall": ["archives", "design-lab", "data-center"],
    "archives": ["security-lab", "network-lab", "data-lab"],
    "research-wing": ["vision-lab", "automation-lab", "sensor-lab"],

    "hackathon-arena": ["ai-lab", "vision-lab", "security-lab"],
    "design-lab": ["ml-lab", "sensor-lab", "vr-lab"],
    "open-hall": ["network-lab", "iot-lab", "security-lab"],

    // Level 4
    "ai-lab": ["deep-learning-lab", "vision-lab", "automation-lab"],
    "data-lab": ["security-lab", "data-center", "analytics-room"],
    "network-lab": ["cloud-vault", "security-lab", "data-center"],
    "ml-lab": ["deep-learning-lab", "analytics-room", "vision-lab"],
    "iot-lab": ["automation-lab", "sensor-lab", "cloud-vault"],
    "vr-lab": ["deep-learning-lab", "analytics-room"],
    "data-center": ["cloud-vault", "automation-lab"],
    "security-lab": ["analytics-room", "cloud-vault"],

    // Level 5
    "deep-learning-lab": ["simulation-lab", "prototype-lab"],
    "vision-lab": ["simulation-lab", "prototype-lab"],
    "automation-lab": ["prototype-lab", "field-test-zone"],
    "sensor-lab": ["prototype-lab", "field-test-zone"],
    "cloud-vault": ["field-test-zone", "beta-zone"],
    "analytics-room": ["field-test-zone", "beta-zone"],

    // Level 6
    "simulation-lab": ["canteen", "sports-ground", "auditorium"],
    "prototype-lab": ["canteen", "sports-ground", "auditorium"],
    "field-test-zone": ["canteen", "sports-ground", "auditorium"],
    "beta-zone": ["canteen", "sports-ground", "auditorium"],

    // Final destinations (Level 7)
    "canteen": [],
    "sports-ground": [],
    "auditorium": []
};

const clues = {
    "cse-dept": "Welcome to the CSE Department! Your journey begins here.",
    "cse-lab": "Dive into the world of experiments in the CSE Lab.",
    "library": "Seek knowledge in the quiet corners of the Library.",
    "seminar-hall": "Gather insights in the Seminar Hall.",
    "conference-room": "Discuss ideas in the Conference Room.",
    "innovation-cell": "Innovate and create in the Innovation Cell.",
    "project-room": "Bring projects to life in the Project Room.",
    "hardware-lab": "Explore circuits and devices in the Hardware Lab.",
    "robotics-lab": "Build the future in the Robotics Lab.",
    "cloud-lab": "Harness the power of the cloud in the Cloud Lab.",
    "study-lounge": "Relax and study in the cozy Study Lounge.",
    "reading-hall": "Immerse yourself in books in the Reading Hall.",
    "archives": "Uncover history in the Archives.",
    "research-wing": "Push boundaries in the Research Wing.",
    "hackathon-arena": "Code your way to victory in the Hackathon Arena.",
    "design-lab": "Bring ideas to life in the Design Lab.",
    "open-hall": "Collaborate freely in the Open Hall.",
    "ai-lab": "Dive into artificial intelligence in the AI Lab.",
    "data-lab": "Analyze data in the Data Lab.",
    "network-lab": "Connect the world in the Network Lab.",
    "ml-lab": "Learn and implement in the ML Lab.",
    "iot-lab": "Connect devices in the IoT Lab.",
    "vr-lab": "Step into new realities in the VR Lab.",
    "data-center": "Manage information in the Data Center.",
    "deep-learning-lab": "Explore deep learning techniques in the Deep Learning Lab.",
    "vision-lab": "See the future in the Vision Lab.",
    "automation-lab": "Automate processes in the Automation Lab.",
    "sensor-lab": "Detect changes in the Sensor Lab.",
    "cloud-vault": "Secure data in the Cloud Vault.",
    "analytics-room": "Derive insights in the Analytics Room.",
    "simulation-lab": "Simulate scenarios in the Simulation Lab.",
    "prototype-lab": "Create prototypes in the Prototype Lab.",
    "field-test-zone": "Test your creations in the Field Test Zone.",
    "beta-zone": "Refine your projects in the Beta Zone.",
    "canteen": "Congrats your found the canteen! Enjoy a treat.",
    "sports-ground": "Congrats, you found the sports ground! Time for some fun.",
    "auditorium": "Congrats, you found the auditorium! Celebrate your success.",
}

const state = {
    currentUser: null,
    currentNode: "",
    nextNode: "",
    nextClue: "",
};

const start = {
    currentNode: "cse-dept",
};

await client.connect();

console.log(await client.query('SELECT * from public.hunt;'));


app.get('/', (req, res) => {
    res.send('<h1>Hello World</h1>');
});

app.get('/register', (req, res)  => {
    res.send('Register');
});

app.get('/login', (req, res)  => {
    res.send('Login');
});

app.get('/showclue', (req, res)  => {
    if (!state.currentUser) {
        return res.status(401).json({ error: 'Not logged in' });
    }
    res.json({
        currentNode: state.currentNode,
        nextClue: state.nextClue
    });
});

app.post('/register', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const ExistingUsers = await client.query('SELECT * FROM public.users WHERE username = $1', [username]);
        if (ExistingUsers.rows.length > 0 || !validateUsername(username) || !validatePassword(password)) {
            return res.status(400).json({ error: 'Username already exists' });
        }
        const result = await client.query('INSERT INTO public.users (username, password) VALUES ($1, $2) RETURNING *', [username, password]);
        res.json({message: 'User registered successfully', user: username});
        
    } catch (error) {
        console.error('Error during registration:', error);
    }
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    try {
        const result = await client.query('SELECT * FROM public.users WHERE username = $1 AND password = $2', [username, password]);
        if (result.rows.length === 0) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }
        state.currentUser = username;
        let storedCurrentNode = result.rows[0].current_node;
        let storedExpectedNode = result.rows[0].expected_node;
        
        if (storedExpectedNode) {
            state.currentNode = storedCurrentNode;
            state.nextNode = storedExpectedNode;
            state.nextClue = clues[storedExpectedNode];
        }
        else if (!storedCurrentNode) {
            state.currentNode = start.currentNode;
            state.nextNode = getRandomChildNode(state.currentNode);
            state.nextClue = clues[state.nextNode];
            
            try {
                await client.query('UPDATE public.users SET current_node = $1, expected_node = $2 WHERE username = $3', [state.currentNode, state.nextNode, state.currentUser]);
            } catch (error) {
                console.log('Error inserting initial hunt state:', error);
            }
        }
        else {
            state.currentNode = storedCurrentNode;
            state.nextNode = "No Next Node";
            state.nextClue = "Congratulations! You have reached the final destination.";
        }
        
        res.json({message: 'Login successful', user: username, currentNode: state.currentNode, nextClue: state.nextClue});
    } catch (error) {
        console.error('Error during login:', error);
    }
});

app.post('/scan', async (req, res) => {
    if (!state.currentUser) {
        return res.status(401).json({ error: 'Not logged in' });
    }
    const { scannedLocation } = req.body;
    if (scannedLocation === state.nextNode) {
        state.currentNode = state.nextNode;
        state.nextNode = getRandomChildNode(state.currentNode);
        state.nextClue = clues[state.nextNode];
        
        try {
            await client.query('UPDATE public.users SET current_node = $1, expected_node = $2 WHERE username = $3', [state.currentNode, state.nextNode, state.currentUser]);
        } catch (error) {
            console.log('Error updating hunt state:', error);
        }
    }
    else {
        return res.status(400).json({ error: 'Wrong location scanned. Try again!' });
    }
});

app.listen(process.env.API_PORT || 8080, () => {
    console.log(`Serprocess.env.ver started on port ${process.env.API_PORT || 8080}`);
});

await client.end();

function validateUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
    return usernameRegex.test(username);
}

function validatePassword(password) {
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
    return passwordRegex.test(password);
}

function getRandomChildNode(node) {
    const children = graph[node];
    const randomIndex = Math.floor(Math.random() * children.length);
    return children[randomIndex];
}