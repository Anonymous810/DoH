var encrypted_elements;
var encrypted_text = [];
var timings = [];
loops = 0;

document.addEventListener("DOMContentLoaded", () => {
    chrome.runtime.sendMessage({cmd: "time"});
});
