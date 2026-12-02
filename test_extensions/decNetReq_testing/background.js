/*
* This extension demonstrates that the DeclarativeNetRequest API cannot be used to modify the ExtKeys header. 
*   To demonstrate this you simply need to uncomment one of these lines or enable the static ruleset within the 
    extensions manifest and install/update the extension in the browser. 

    Note that session rules can be cleared from the browser by simply closing and restarting the browser.
    However dynamic rules must be cleared using the updateDynamicRules fucntion. We provide detailed instructions
    on how to remove these rules within our repository
**/

//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "ExtKeys", operation: "set", value: "aciadpofdackcccamimmbhpebgcdcjgd=fuffer"}]}, condition: {"urlFilter": "https://172.21.0.7/", "resourceTypes": ["main_frame"]}, id: 1}]}); 

//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "ExtKeys", operation: "remove"}]}, condition: {"urlFilter": "https://172.21.0.7/", "resourceTypes": ["main_frame"]}, id: 1}]}); 

//chrome.declarativeNetRequest.updateDynamicRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "ExtKeys", operation: "set", value: "aciadpofdackcccamimmbhpebgcdcjgd=fuffer"}]}, condition: {"urlFilter": "https://172.21.0.7/", "resourceTypes": ["main_frame"]}, id: 1}]}); 

//chrome.declarativeNetRequest.updateDynamicRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "ExtKeys", operation: "remove"}]}, condition: {"urlFilter": "https://172.21.0.7/", "resourceTypes": ["main_frame"]}, id: 1}]}); 
chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((event) => {
    console.log(event);
})

