/*
* A simple extension that receives a key from the server and decrypted any HTML encrypted
*   by the key on the page. This encryption ensures that the key data is only accessible
*   to this extension first
*
* This extension receives all encrypted HTML in one message from the content script and
*   then decrpyts it all at once. This design ensures that the keys and cipher only need
*   to be loaded once, however, it means that elements are handled more synchronosouly 
*
* The extension was also used to time page load time and how long it took to fetch, decrypt, and update 
*   encrypted elements on the web page   
**/

var key_map = new Map();
var loops = 0;
var script_times = [];
var load_times = [];

// Process and save the key recieved by the server
chrome.webRequest.onResponseStarted.addListener((details) => {
    for (var i=0; i<details.responseHeaders.length; i++){
        if (details.responseHeaders[i].name == "ExtKeys"){
	    var whole_header = details.responseHeaders[i].value;
	    var data = whole_header.split("=")[1].split("/");
	    //console.log(data)
	    key_map.set(details.tabId, [data[0], data[1]]);
	    break;
	}
    }
},{
    urls: ["<all_urls>"]
},
["responseHeaders"]);

// Listen for decryption requests from content scripts and then decrypts the recived HTML
chrome.runtime.onMessage.addListener((req, sen, res) => {
    //console.log(req);
    if (req.cmd == "decrypt"){
        var decrypted_text = [];
        var key_data = key_map.get(sen.tab.id);
        var iv = Uint8Array.fromHex(key_data[1]);
        var decoder = new TextDecoder()
        crypto.subtle.importKey("raw", Uint8Array.fromHex(key_data[0]), "AES-GCM", false, ["decrypt"]).then(async (secret_key) => {;
            //console.log(secret_key, iv)
            //console.log(req.encrypted)
            for (var i=0; i<req.encrypted.length; i++){
                //console.log(Uint8Array.fromBase64(req.encrypted[i]))
                var encrypted_bytes = Uint8Array.fromBase64(req.encrypted[i].slice(0,-24));
                var tag_bytes = Uint8Array.fromBase64(req.encrypted[i].slice(-24));
                var ciphertext = new Uint8Array(encrypted_bytes.length + tag_bytes.length);
                ciphertext.set(encrypted_bytes);
                ciphertext.set(tag_bytes, encrypted_bytes.length);
                //console.log(ciphertext)
                
                var result = await crypto.subtle.decrypt({name: "AES-GCM", iv}, secret_key, ciphertext);
	        decrypted_text.push(decoder.decode(result));
	    }
            res({decrypted: decrypted_text});
        });
    }else if (req.cmd == "time"){  // Records load times for evaluation
        if (loops <= 1000){
            console.log("START TIME: ", req.startTime);
	        console.log("LOAD TIME: ", req.loadTime);
	        console.log("DOM TIME: ", req.domTime);
	        console.log("UNLOAD TIME: ", req.unloadTime);
	        console.log("END TIME: ", req.endTime);
            loops ++;
            chrome.tabs.reload(req.tabId)
	}
    }
    return true;
});
