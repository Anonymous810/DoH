const __directory = "/home/node/app/";  // The directory everything is located in in the container
const https = require("https");
const fs = require("fs");
const express = require("express");
const crypto = require('crypto');

const app = express();

// Create the https server
https.createServer({key: fs.readFileSync("asym.key"), 
                    cert: fs.readFileSync("asym.crt"),
                    },
                    app).listen(443, () => {console.log("server started")});


app.all("/", (req, res) => {
    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body><web-enclave><div>';
    website_html += "A".repeat(1000000);  // Controls how large the enclave is
     website_html += "</div></web-enclave></body>";
    data = website_html.slice(0);
    
    // Borrowed from the webenclave proxy 
    data = data.replace(/\r\n/g, "").replace(/\n/g, "").replace(/\s+/g, "");
    let resArr = data.match(/<web-enclave.*?<\/web-enclave>/gi);
    if (resArr && resArr.length !== 0) {
        let enclaveHtml = resArr.join('|').replace(/\/>/g, ">").replace(/=""/g, "");
        const hash = crypto.createHash('sha256');
        hash.update(enclaveHtml);
        let root = hash.digest('hex');
        res.setHeader('X-Enclave', root);
    }
    
    res.send(website_html);
});
