document.addEventListener("DOMContentLoaded", () => {
    var temp = document.getElementsByTagName("web-enclave");  // Search for enclaves on a page
    var divdiv = document.createElement("div");  // Disable the desired one
    divdiv.innerHTML = temp[3].innerHTML;
    divdiv.style.color = "red"
    temp[3].replaceWith(divdiv);
})
