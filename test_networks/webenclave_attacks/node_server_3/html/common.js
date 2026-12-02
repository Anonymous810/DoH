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


// Multiple enclaves to test the Reference Hash Modifciation attack
app.all("/", (req, res) => {
    var website_html = '<!DOCTYPE HTML><html><head><title>Simple Server</title></head><body>';
    website_html += '<web-enclave><div>This is a benign website</div></web-enclave>';
    website_html += '<web-enclave><div>Foreshadowing is a literary device</div></web-enclave>';
    website_html += '<web-enclave><div>I need another few enclaves for this demo</div></web-enclave>';
    website_html += '<web-enclave><div>So hows your day going?</div></web-enclave>';
    website_html += '<web-enclave><div>Good I hope</div></web-enclave>';
    website_html += '</body></html>'
    
    data = website_html.slice(0);
    
    // Borrowed from the web enclave proxy 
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
