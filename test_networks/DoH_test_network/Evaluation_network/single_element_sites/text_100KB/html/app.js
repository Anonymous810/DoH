const __directory = "/home/node/app";
const https = require("https");
const fs = require("fs");
const express = require("express");
const crypto = require("crypto");
const favicon = require("serve-favicon")

const app = express();

https.createServer({key: fs.readFileSync("asym.key"),
                    cert: fs.readFileSync("asym.crt"),},
                    app).listen(443, () => {console.log("Server started")});
                    
var times = [];  // Encryption timing code

/*
* A very simple website to test how the size of the encrypted element affects system performance. Originally built
*   to time extension performance, these tests were also used to determine the effect of data size on server side 
*   encryption performance
**/
app.get("/", (req, res) => {

    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body>';
    var secret_message = "A".repeat(100000); // 100000 Bytes (using base 10 for ease)
    
    // To evaluate encryption time, uncomment the remainder of this for loop and the fs.writeFile command
    //for (var i=0; i<100000; i++){  // Encryption timing code
        //var start = process.hrtime.bigint();
    
    // For baseline, comment out crypto stuff
    var IV = crypto.randomBytes(16);
    var secretKey = crypto.randomBytes(32);
    var cipher = crypto.createCipheriv('aes-256-gcm', secretKey,  IV);
    var encrypted = cipher.update(secret_message, "utf8", "base64");
    encrypted += cipher.final("base64");
    encrypted += cipher.getAuthTag().toString("base64")
        //var stop = process.hrtime.bigint();  // Encryption timing code
        //times.push(stop-start);
    //}
    //fs.writeFile("./data/results.txt", times.toString(), (err) => {});
    
    //website_html += '<div>' + secret_message + '</div></body></html>';  // For baseline, uncomment this line
    website_html += '<ext-eaikdohnalpnahhjihfcmmbfpggiodgd>' + encrypted + '</ext-eaikdohnalpnahhjihfcmmbfpggiodgd></body></html>';  // For baseline, comment out this line
    
    res.header("ExtKeys", "eaikdohnalpnahhjihfcmmbfpggiodgd=" + secretKey.toString("hex") + "/" + IV.toString("hex"));  // For baseline, comment out this line
    res.send(website_html)

});

