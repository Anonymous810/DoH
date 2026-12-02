/*
* A simple extension to record the page load time of WebEnclave enabled websites. The extension
*   listens for a message from the WebEnclave itself rather than its own content script using the 
*   onMessageExternal function. This is to enure the enlcaves have actually finished loading before
*   taking measuments and reloadind the page.
*
*   This extension is a modified version of our other page timing extension. As such, it also contains
*   DoH functionality though the extension does not perform any of these actions itself
**/

var key_map = new Map();
var loops = 0;
var script_times = [];
var load_times = [];

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Process and save the key recieved by the server
chrome.webRequest.onResponseStarted.addListener((details) => {
    for (var i=0; i<details.responseHeaders.length; i++){
        if (details.responseHeaders[i].name == "ExtKeys"){
	    var whole_header = details.responseHeaders[i].value;
	    var data = whole_header.split("=")[1].split("/");
	    key_map.set(details.tabId, [data[0], data[1]]);
	    break;
	}
    }
},{
    urls: ["<all_urls>"]
},
["responseHeaders"]);

// Listen for decryption requests from content scripts and then decrypts the recived HTML
chrome.runtime.onMessageExternal.addListener((req, sen, res) => {
    console.log(req);
    if (req.cmd == "decrypt"){
        var decrypted_text = [];
        var key_data = key_map.get(sen.tab.id);
        var iv = Uint8Array.fromHex(key_data[1]);
        var decoder = new TextDecoder()
        crypto.subtle.importKey("raw", Uint8Array.fromHex(key_data[0]), "AES-GCM", false, ["decrypt"]).then(async (secret_key) => {;
            for (var i=0; i<req.encrypted.length; i++){
                var encrypted_bytes = Uint8Array.fromBase64(req.encrypted[i].slice(0,-24));
                var tag_bytes = Uint8Array.fromBase64(req.encrypted[i].slice(-24));
                var ciphertext = new Uint8Array(encrypted_bytes.length + tag_bytes.length);
                ciphertext.set(encrypted_bytes);
                ciphertext.set(tag_bytes, encrypted_bytes.length);
                var result = await crypto.subtle.decrypt({name: "AES-GCM", iv}, secret_key, ciphertext);
	            decrypted_text.push(decoder.decode(result));
	        }
            res({decrypted: decrypted_text});
        });
    }else if (req.cmd == "time"){  // Records load times for evaluation
        if (loops <= 10000){
            console.log("START TIME: ", req.startTime);
	        console.log("LOAD TIME: ", req.loadTime);
	        console.log("END TIME: ", req.endTime);
            loops ++;
            chrome.tabs.reload(req.tabId)
	}
    }
    return true;
});
