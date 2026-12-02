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
*
* This file also contains the code to spoof extensions for the extension header to test performance of the network service
**/
app.get("/", (req, res) => {

    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body>';
    var secret_message = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"; // 100 Bytes
    
    // To evaluate encryption time, uncomment the remainder of this for loop and the fs.writeFile command
    //for (var i=0; i<100000; i++){  // Encryption Timing code
    //    var start = process.hrtime.bigint();
    
    // For latency baseline, comment out crypto code
    var IV = crypto.randomBytes(16);
    var secretKey = crypto.randomBytes(32);
    var cipher = crypto.createCipheriv('aes-256-gcm', secretKey,  IV);
    var encrypted = cipher.update(secret_message, "utf8", "base64");
    encrypted += cipher.final("base64");
    encrypted += cipher.getAuthTag().toString("base64")
        //var stop = process.hrtime.bigint();  //  Encryption Timing code
        //times.push(stop-start);
    //}
    //fs.writeFile("./data/results.txt", times.toString(), (err) => {});
    
    //website_html += '<div>' + secret_message + '</div></body></html>'; // For latency baseline uncomment

    website_html += '<ext-eaikdohnalpnahhjihfcmmbfpggiodgd>' + encrypted + '</ext-eaikdohnalpnahhjihfcmmbfpggiodgd></body></html>'; // For network service tests, comment out
    
    // Extensions to test the browsers internals
    //website_html += '<ext-omaaaafbffcjgcafkenlimjhadnbfggj>' + encrypted + '</ext-omaaaafbffcjgcafkenlimjhadnbfggj></body></html>'; // OnHeadersReceived a.k.a Donald
    //website_html += '<ext-halgmmdmgofamipobnagogbdbokeoblp>' + encrypted + '</ext-halgmmdmgofamipobnagogbdbokeoblp></body></html>'; // OnResponseStarted a.k.a Goofy
    //website_html += '<ext-glemboaloljnjigjdkongaifbemijokg>' + encrypted + '</ext-glemboaloljnjigjdkongaifbemijokg></body></html>'; // OnCompleted a.k.a Sora
    
    // Code to create arbitrary fake extensions for the extension header and add the actual header to the end of it
    //header = ""
    //value = secretKey.toString("hex") + "/" + IV.toString("hex");
    //for (var i=0; i<0; i++){
    //    header += i.toString(16).padStart(32, '0') + "=" + value + ";";
    //}
    //header += "omaaaafbffcjgcafkenlimjhadnbfggj=" + value;
    //res.header("ExtKeys", header);
    
    res.header("ExtKeys", "eaikdohnalpnahhjihfcmmbfpggiodgd=" + secretKey.toString("hex") + "/" + IV.toString("hex"));  // For latency baseline and network service timing, comment out 
    res.send(website_html)

});

