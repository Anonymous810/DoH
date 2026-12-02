/*
* An auxiliary extension to support DoH server-side and in-browser evaluation. The extension
*   automatically reloads the webpage a fixed number of times to generate X timing datapoints
**/


var loops = 0;
var start;

// Listen for a message from the content script indicating the pages has loaded
chrome.runtime.onMessage.addListener((req, sen, res) => {
    if (req.cmd == "time"){
        if (loops < 10000){
            loops ++;
            chrome.tabs.reload(req.tabId) // reload the page
         }
    }
    return true;
});
