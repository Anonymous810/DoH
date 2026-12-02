const __directory = "/home/node/app/";  // The directory everything is located in in the container
const https = require("https");
const fs = require("fs");
const express = require("express");
const bodyParser = require("body-parser");
const crypto = require('crypto');
const mysql = require('mysql2');


// Database Setup
var database;
var activeSessions = new Map();

/*
* Establishes a connection to our user DB
**/
function connectDB(){
    database = mysql.createConnection({  // Create the database object
        host: '172.20.0.5',
        port: 3306,
        database: 'web_server',
        user: 'server',
        password: 'server_pass'
    });
    
    database.connect((err) => {  // Connect to the server
        if (err) {
            console.log("Unable to connect to the database: " + err.stack)
        } else {
            console.log("Database connected")
        }
    });
}


/*
* Closes the connection with the user DB
**/
function disconnectDB(){
    if (database !== undefined){  // Make sure the database object actually exists
        database.end(function(err){
            if(err){
                console.error("Error closing connection to the database: " + err.stack);
            }else{
                console.log("Database disconnected");
            }
        });
    }
}


// Web Server Setup
const app = express();


// Create the https server
https.createServer({key: fs.readFileSync("asym.key"), 
                    cert: fs.readFileSync("asym.crt"),
                    },
                    app).listen(443, () => {console.log("server started")});


// Add the middleware to read the requests body
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({extended: false}));



/*
* Checks whether the user has an "authenticated" session and how to handle the request accordingly
*   Web-Enclave's cookie management logic is not fully supported in manifest version 3. As such, 
*   this demo sight spoofs the session management based on user agent in order to demonstrate the
*   new functionality rather than the issues of a previous works prototype. 
**/
function checkExistingSession(req, res, next){
    // Connect to the DB if not already. We cannot connect to the DB until it is initialized.
    //   By having this check attempt to connect, we have greater control to wait for the DB to start
    if (database === undefined){   
        connectDB();
    }
    
    console.log(req.url)
    var user_agent = req.headers["user-agent"];  // Icons and images don't need to be authenticated to access
    var activeUser = activeSessions.get(user_agent);
    
    if(req.url == "/favicon.ico"){
        res.sendFile(__directory + "/media/favicon.ico");
    }else if (req.url.includes("/media")){
        res.sendFile(__directory + req.url);
    }else if (activeUser === undefined){  // Logged in?
        if((req.url == "/") || (req.url == "/registration") || (req.url == "/login")){  // Pages that dont require authentication
            next();
        }else{   
            res.redirect("/");
        }
    }else{
        // If the user is logging out the session will be invalidated regardless. As such, we dont care much about whether
        //   the session is valid
        if(req.url == "/logout"){ 
            next();
        }else{
            if(req.url == "/home" || req.url == "/accounts"){  // The two pages an authenticated user should be accessing 
                req.uid = activeUser;  // Pass the uid to the page for further processing
                next();
            }else{
                res.redirect("/home");
            }
        }
    }
}                      
     

// Determine if any request is part of an authenticated session
app.all("*", checkExistingSession);


/*
*  Generate the WebEnclave token, attach it to the headers, and send the file
**/
function generateWebEnclaveTag(res, file){
    var data = fs.readFileSync(file, "utf8");
    
    // Borrowed from the web enclave proxy 
    data = data.replace(/\r\n/g, "").replace(/\n/g, "").replace(/\s+/g, "");
    let resArr = data.match(/<web-enclave.*?<\/web-enclave>/gi);
    if (resArr && resArr.length !== 0) {
        let enclaveHtml = resArr.join('|').replace(/\/>/g, ">").replace(/=""/g, "");
        console.log("length", enclaveHtml.length);
        console.log(enclaveHtml);
        const hash = crypto.createHash('sha256');
        hash.update(enclaveHtml);
        let root = hash.digest('hex');
        res.setHeader('X-Enclave', root);
    }
    res.sendFile(file);
}


/*
* Logs the user out and invalidated the user's session
**/
app.get("/logout", (req, res) => {
    var user_agent = req.headers['user-agent'];
    activeSessions.delete(user_agent);
    res.redirect("/");
});


// Requests to the landing page simply returns the pages HTML
app.all("/", (req, res) => {
    generateWebEnclaveTag(res, __directory + "index.html");
});


/*
* Returns the registration page to GET requests for the page
**/
app.get("/registration", (req, res) => {
    generateWebEnclaveTag(res, __directory + "registration.html");
});


/*
* POST requests to the registration page add the described user to the database 
**/
app.post("/registration", (req, res) => {
    var firstName = req.body.firstName;
    var lastName = req.body.lastName;
    var username = req.body.usernameReg;
    var password = req.body.passwordReg;
    
    // Sanity check incase the user tries to post directly rather than using the form on index.html
    if(firstName !== undefined && lastName !== undefined && username !== undefined && password !== undefined){
        database.query(" SELECT user_id FROM users WHERE username=?", [username], function(err, results, fields){
            if(err){
                console.error("Error selecting from the users table: " + err.stack);
                res.status(500).send("Error - Problem interacting with the database");
            }else if(results.length != 0){  // Ensure the username hasn't already been taken
                res.send("Error - Username unavailable");
            }else{
                database.query("INSERT INTO users (username, password, firstname, lastname) VALUES (?, ?, ?, ?)", [username, password, firstName, lastName], function(err, results, fields){  // Create the new user
                    if(err){
                        console.error("Error inserting into users: " + err.stack);
                        res.status(500).send("Error - A problem occured during account creation");
                    }else{
                        res.send("Success - Account Created");
                    }
                });
            }
        });
    }else{
        res.send("Error - Missing required fields");
    }
});


/*
* Returns the login page to GET requests for the page
**/
app.get("/login", (req, res) => {
    generateWebEnclaveTag(res, __directory + "login.html");
});


/*
* Performs authentication of the user included in the POST request to the login page
**/
app.post("/login", (req, res) => {
    console.log("Here")
    var username = req.body.username;
    var password = req.body.password;
    
    console.log(username, password)
    // Another sanity check to make sure the users are (likely) using the login form
    if (username !== undefined && password !== undefined){
        database.query("SELECT password, user_id FROM users WHERE username=?", [username], (err, results, fields) => {
            if (err) {
                console.log("ERROR")
                console.error("Error selecting from the users table: " + err.stack);
                res.status(500).send("Error -  Unable to access the database");
            }else if (results.length != 1){ 
                // There are two possible options. If there are no results, then the account doesnt exist
                //   If there are more than 1 results, there are multiple accounts with the same username. 
                //   This should not be possible, but if it does occur something is very wrong.
                console.log("too many")
                res.status(401).send("Error - Invalid Credentials");
            }else{
                var account = results[0];
                if (!(password === account.password)){  // Do the passwords match. Yes its plaintext. Im lazy and this is a test server.
                    console.log("unauthorized")
                    res.status(401).send("Error - Invalid Credentials");
                }else{
                    activeSessions.set(req.headers['user-agent'], account.user_id); // Psuedo session management system
                    console.log("success")
                    res.send("Success");
                }
            }
        });
    }
});


/*
* Returns the home page to GET requests for the page. Technically this would be the response to any type of 
*   request for the home page but as the server should only be using GET requests this should be fine
**/
app.get("/home", (req, res) => {
    generateWebEnclaveTag(res, __directory + "home.html");
});


/*
* Fetches the user's "bank account" information for GET requests to the "accounts" endpoint.  
**/
app.get("/accounts", (req, res) => {
    var uid = req.uid;
    
    database.query("SELECT account_num, account_type, current_balance, interest_rate, over_draft FROM accounts WHERE user_id=?", [uid], (err, results, fields) => {
        if (err) {
            console.error("Error fetching accounts from the database");
            res.status(500).send("Error - Cannot accesss the database");
        }else{
            res.send(results);
        }   
    });
});


// Ensure the database gets closed nicely when the server is shutdown
process.on("SIGINT", () => {
    app.close(disconnectDB());
});

