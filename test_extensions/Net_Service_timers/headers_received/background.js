/*
* A test extension to aid timing the prototype onHeadersReceived functionality
*   Aads a listener to ensure functionality executes
**/
var count = 0
chrome.webRequest.onHeadersReceived.addListener((details) => {
    console.log(details); // Debug message
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);


