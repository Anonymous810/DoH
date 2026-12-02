/*
* A test extension to help time the protorypes onResponseStarted functionality.
*   adds a listener to ensure the code is reached
**/

chrome.webRequest.onResponseStarted.addListener((details) => {
    console.log("onResponseStarted"); // Debug messages
    console.log(details.responseHeaders);
},{
    urls: ["<all_urls>"]
},
["responseHeaders", "extraHeaders"]);

