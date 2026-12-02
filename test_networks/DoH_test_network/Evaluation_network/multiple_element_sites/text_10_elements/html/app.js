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
                    

/*
* A simple test site to test how the number of encrypted elements in a page affects load times and extension performance
**/
app.get("/", (req, res) => {

    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body>';
    var secret_message = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"; // 100 Bytes
    var IV = crypto.randomBytes(16);
    var secretKey = crypto.randomBytes(32);
    var cipher = crypto.createCipheriv('aes-256-gcm', secretKey,  IV);
    var encrypted = cipher.update(secret_message, "utf8", "base64");
    encrypted += cipher.final("base64");
    encrypted += cipher.getAuthTag().toString("base64");
    
    for (var i=0; i<10; i++){
        website_html += '<ext-eaikdohnalpnahhjihfcmmbfpggiodgd>' + encrypted + '</ext-eaikdohnalpnahhjihfcmmbfpggiodgd>';
        
    }
    website_html += "</body></html>";
    
    res.header("ExtKeys", "eaikdohnalpnahhjihfcmmbfpggiodgd=" + secretKey.toString("hex") + "/" + IV.toString("hex")); 
    res.send(website_html)

});

