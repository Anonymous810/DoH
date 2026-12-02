/*
* A test extension for timing the prototype onCompleted functionality. Creates a listener to ensure the functionality executes  
**/
chrome.webRequest.onCompleted.addListener((details) => {
    console.log("onCompleted");  //Debug messages... also unsure if it would be fine if empty
    console.log(details.responseHeaders);
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);
