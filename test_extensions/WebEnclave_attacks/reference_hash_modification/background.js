/*
Rules to modify the X-Enclave header to allow for certain Enclaves to be disabled. These rules are implmented as session rules. As such, to change rules simply uncomment the desired attack scenarion and close then reopen the browser. This will flush the prior rule from the browser's memory and add the new scenario. The rules are as follows:
    disables the 1st enclave
    disables the 2nd enclave
    disables the 3rd enclave
    disables the 4th enclave
    disables the 5th enclave
**/

//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "X-Enclave", operation: "set", value: "de48139c955761de3fa7073cf8aa3458d19a27e8119f4db2dc0a83fe6b34efbc"}]}, condition: {"urlFilter": "https://172.20.0.6/", "resourceTypes": ["main_frame"]}, id: 1}]}); 
//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "X-Enclave", operation: "set", value: "9ace09269156a0b993c6a59230ac527e87cb8c99344f5cecf4d78b45a8d4b1f7"}]}, condition: {"urlFilter": "https://172.20.0.6/", "resourceTypes": ["main_frame"]}, id: 1}]}); 
//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "X-Enclave", operation: "set", value: "becc925d6ff846aac660cacd71acf4a1926e83ded4deec5b068d9eb043df23ea"}]}, condition: {"urlFilter": "https://172.20.0.6/", "resourceTypes": ["main_frame"]}, id: 1}]}); 
chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "X-Enclave", operation: "set", value: "e25cbaee2058f1017140f619da25c303ece0f0af93cc45ba440228b9ee44275f"}]}, condition: {"urlFilter": "https://172.20.0.6/", "resourceTypes": ["main_frame"]}, id: 1}]}); 
//chrome.declarativeNetRequest.updateSessionRules({addRules: [{action: {type: "modifyHeaders", responseHeaders: [{header: "X-Enclave", operation: "set", value: "26682d84a5d1a5d78321ed80e9cf9a0648220b1ea76c96f2cdbaa2dc85e7dc56"}]}, condition: {"urlFilter": "https://172.20.0.6/", "resourceTypes": ["main_frame"]}, id: 1}]}); 

chrome.declarativeNetRequest.getSessionRules((results) => {console.log(results)})

chrome.declarativeNetRequest.onRuleMatchedDebug.addListener((event) => {
    console.log(event);
})

chrome.declarativeNetRequest.testMatchOutcome({type: "main_frame", url:'https://172.20.0.6/' }, (result) => {console.log(result)})
chrome.declarativeNetRequest.testMatchOutcome({type: "main_frame", url:'https://www.google.com/' }, (result) => {console.log(result)})
