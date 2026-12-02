document.addEventListener("DOMContentLoaded", () => {
    var temp = document.getElementsByTagName("web-enclave");  // Search for enclaves on a page
    for (var i=0; i<temp.length; i++) {
        var divdiv = document.createElement("div");  // Switch them to a div instead
        divdiv.innerHTML = temp[i].innerHTML;
        temp[i].replaceWith(divdiv);
   }
})
