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
                    
                    

//var times = [];  // Encryption timing code

/*
* A very simple website to test how the size of the encrypted element affects system performance. Originally built
*   to time extension performance, these tests were also used to determine the effect of data size on server side 
*   encryption performance
**/
app.get("/", (req, res) => {

    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body>';
    var secret_message = "A".repeat(1000); // 1000 bytes (use the base 10 version rather than 1024 for simplicity)
    
    // To evaluate encryption time, uncomment the remainder of this for loop and the fs.writeFile command
    //for (var i=0; i<100000; i++){  
        //var start = process.hrtime.bigint();

    // for baseline, comment out the crypto code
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
    
    //website_html += '<div>' + secret_message + '</div></body></html>'; // For baseline latency test, uncomment
    website_html += '<ext-eaikdohnalpnahhjihfcmmbfpggiodgd>' + encrypted + '</ext-eaikdohnalpnahhjihfcmmbfpggiodgd></body></html>'; // For baseline, comment out
        
    res.header("ExtKeys", "eaikdohnalpnahhjihfcmmbfpggiodgd=" + secretKey.toString("hex") + "/" + IV.toString("hex"));  // For basline, comment out
    res.send(website_html)

});

