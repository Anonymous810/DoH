/*
* An auxilary extension to ease demonstration that keys are only sent to the correct extensions 
**/

chrome.webRequest.onHeadersReceived.addListener((details) => {
    console.log("onHeadersReceived");
    console.log(details.responseHeaders);
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);

chrome.webRequest.onResponseStarted.addListener((details) => {
    console.log("onResponseStarted");
    console.log(details.responseHeaders);
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);

chrome.webRequest.onCompleted.addListener((details) => {
    console.log("onCompleted");
    console.log(details.responseHeaders);
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);
