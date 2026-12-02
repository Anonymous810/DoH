var encrypted_elements;
var encrypted_text = [];

document.addEventListener("DOMContentLoaded", () => {
    var start = window.performance.now() // Timing for evaluation
    encrypted_elements = document.getElementsByTagName("ext-" + chrome.runtime.id);  // Fetch encrypted elements

    // Grab HTML
    for (var i=0; i<encrypted_elements.length; i++){
        encrypted_text.push(encrypted_elements[i].innerHTML);
    }

    // Decrypt
    if (encrypted_text.length > 0){
        chrome.runtime.sendMessage({cmd: "decrypt", encrypted: encrypted_text}, (resp) => {
	    for (var i=0; i<resp.decrypted.length; i++){
	        encrypted_elements[i].innerHTML = resp.decrypted[i];
		
	    }
	    
	    // Record times for evaluation
            var end = window.performance.now();
            chrome.runtime.sendMessage({cmd: "time", startTime: start, loadTime: window.performance.getEntries()[0].duration, endTime: end, domTime: window.performance.getEntries()[0].domComplete, unloadTime: window.performance.getEntries()[0].unloadEventEnd});
	});
    }
});

