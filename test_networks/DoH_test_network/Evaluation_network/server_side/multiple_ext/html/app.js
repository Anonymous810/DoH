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
                    
var times = [];
var exp = 0;


/*
* A very simple website to test how the number of unique extensions affects server performance
**/


// Times the entire request handling by the server
app.get("/", (req, res) => {

    //var start = process.hrtime.bigint();
    fs.readFile("1000_elements.html", "utf-8", (err, data) => {  // update filename to change test being conducted
       /*var extension_index = data.indexOf("<ext-");  // For baseline start commenting out here
        if (extension_index != -1){  // Initial screening to make sure there even is work to do
                var keys = new Map();
                var response = "";
                var response_header = "";
                var web_enclave_hash = "";
                var prior = 0;
                var tail = -1;
                
                while (extension_index != -1){ // loop over all extension tags
                    tail = data.indexOf("</ext-", prior+1);
                    response = response + data.slice(prior, extension_index);
                    var extension = data.slice(extension_index+5, data.indexOf(">", extension_index));

                    // Encrypt the the HTML
                    response += "<ext-" + extension + ">";  // build custom tag based on extension ID for ease of access on the browser
                    var IV;
                    var key;
                    if (keys.has(extension)){  // Get key for the extension or generate new key if previously unseen extension
                        IV = keys.get(extension)[0];
                        key = keys.get(extension)[1];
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
		    encrypted  += cipher.getAuthTag().toString("base64")
                    
                    response += encrypted + "</ext-" + extension + ">";
                    prior = tail;
                    extension_index = data.indexOf("<ext", prior);
                }
            
            response += data.slice(prior, data.length);
            res.header("ExtKeys", response_header);
            res.send(response); // For baseline end commenting out code here*/
	    res.send(data);  // Replace previous line with this when evaluating basline performance 

            // server-side timing code
            //var end = process.hrtime.bigint();
            //if (exp == 10000){
            //    fs.writeFile("./data/results.txt", times.toString(), (err) => {});
            //}else{
            //    exp++;
	        //    times.push(end-start);
            //}
        }
    });
});
