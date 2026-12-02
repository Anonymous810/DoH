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
        host: '172.22.0.2',
        port: 3306,
        database: 'web_server_three',
        user: 'server_three',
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
*   WebEnclave's cookie management logic is not fully supported in manifest version 3. As such, 
*   this demo site spoofs the session management based on user agent in order to demonstrate the
*   new functionality rather than the issues of a previous works prototype.
**/
function checkExistingSession(req, res, next){
    // Connect to the DB if not already. We cannot connect to the DB until it is initialized.
    //   By having this check attempt to connect, we have greater control to wait for the DB to start
    if (database === undefined){   
        connectDB();
    }
    
    var user_agent = req.headers["user-agent"];
    var activeUser = activeSessions.get(user_agent);
    
    if(req.url == "/favicon.ico"){  // Icons and images don't need to be authenticated to access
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
* Searches the HTML for extension tags, encrypts the marked HTML, and builds the final HTML and headers
**/
function encryptAndHash(res, file){
    fs.readFile(__directory + file, "utf-8", (err, data) => {
        if (err) {
            console.error("Problem reading the landing page from the file");
            res.status(500).send("Error occured fetching the page");
        }else{
            var extension_index = data.indexOf("<ext");
            if (extension_index != -1){  // Initial screening to make sure there even is work to do
                var keys = new Map();
                var response = "";
                var response_header = "";
                var web_enclave_hash = "";
                var prior = 0;
                var tail = -1;
                
                while (extension_index != -1){ // loop over all extension tags
                    tail = data.indexOf("</ext>");
                    response = response + data.slice(prior, extension_index);
                    var extension = data.slice(extension_index+12, data.indexOf(">", extension_index));
                    
                    // Encrypt the the HTML
                    response += "<ext-" + extension + ">";  // build custom tag based on extension ID for ease of access on the browser
                    var IV;
                    var key;
                    if (keys.has(extension)){  // Get key for the extension or generate new key if previously unseen extension
                        IV = keys[extension][0];
                        key = keys[extension][1];
                    }else{
                        IV = crypto.randomBytes(16);
                        key = crypto.randomBytes(32);
                        keys.set(extension, [IV, key]);
                        response_header += extension + "=" + key.toString("hex") + "/" + IV.toString("hex") + ";";
                    }
                    
                    var temp = data.slice(data.indexOf(">", extension_index)+1, tail);
                    var cipher = crypto.createCipheriv('aes-256-gcm', key, IV);
                    var encrypted = cipher.update(temp, "utf8", "base64");
                    encrypted += cipher.final("base64"); 
                    encrypted += cipher.getAuthTag().toString("base64");
                    
                    response += encrypted + "</ext-" + extension + ">";
                    
                    // Build text to hash for WebEnclave
                    temp = "<ext-" + extension + ">" + temp + "</ext-" + extension + ">"; 
            
                    web_enclave_hash += temp.replace(/\r\n/g, "").replace(/\n/g, "").replace(/\s+/g, "").replace(/\/>/g, ">").replace(/=""/g, "") + "|";
                    //console.log("prehash: ", web_enclave_hash);
                    
                    prior = tail;
                    extension_index = data.indexOf("<ext", prior);
                }
                
                // Generate the Web Enclave hash
                web_enclave_hash = web_enclave_hash.slice(0, web_enclave_hash.length-1);
                const hash = crypto.createHash("sha256");
                hash.update(web_enclave_hash);
                let test  = hash.digest("hex");
                res.setHeader('X-Enclave', test);
                
                // Attach the key header
                response += data.slice(prior, data.length);
                res.header("ExtKeys", response_header);
                res.send(response);
            }else{
                res.send(data);
            }
        }
    });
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
    encryptAndHash(res, "index.html");
});


/*
* Returns the registration page to GET requests for the page
**/
app.get("/registration", (req, res) => {
    res.sendFile(__directory + "registration.html");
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
    encryptAndHash(res, "login.html");
});


/*
* Performs authentication of the user included in the POST request to the login page
**/
app.post("/login", (req, res) => {
    var username = req.body.username;
    var password = req.body.password;
    
    //console.log(username, password);
    // Another sanity check to make sure the users are (likely) using the login form
    if (username !== undefined && password !== undefined){
        database.query("SELECT password, user_id FROM users WHERE username=?", [username], (err, results, fields) => {
            if (err) {
                console.error("Error selecting from the users table: " + err.stack);
                res.status(500).send("Error -  Unable to access the database");
            }else if (results.length != 1){ 
                // There are two possible options. If there are no results, then the account doesnt exist
                //   If there are more than 1 results, there are multiple accounts with the same username. 
                //   This should not be possible, but if it does occur something is very wrong.
                res.status(401).send("Error - Invalid Credentials");
            }else{
                var account = results[0];
                if (!(password === account.password)){  // Do the passwords match. Yes its plaintext. Im lazy and this is a test server.
                    res.status(401).send("Error - Invalid Credentials");
                }else{
                    activeSessions.set(req.headers['user-agent'], account.user_id); // A psuedo session management system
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
    encryptAndHash(res, "home.html");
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

